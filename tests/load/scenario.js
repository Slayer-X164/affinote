/* global __ENV */
import http from "k6/http";
import crypto from "k6/crypto";
import exec from "k6/execution";
import { sleep } from "k6";
import { Counter, Trend } from "k6/metrics";

const base = "http://127.0.0.1:" + Number(__ENV.PORT);
const total = Number(__ENV.COUNT);
const seconds = Number(__ENV.SECONDS_LOAD);
const vus = Number(__ENV.VUS);
const visitors = __ENV.VISITS === "1";
const recovery = __ENV.RECOVERY === "1";
const complete = new Counter("completed");
const journey = new Trend("journey", true);
const errors = new Counter("unexpected");
const duration = seconds + "s";
export const options = {
  scenarios: {
    test: seconds
      ? {
          executor: "constant-arrival-rate",
          rate: total,
          timeUnit: duration,
          duration,
          preAllocatedVUs: vus,
          gracefulStop: "30s",
        }
      : { executor: "per-vu-iterations", vus, iterations: 1, maxDuration: "1m" },
  },
  thresholds: {
    http_req_duration: ["p(95)<1000"],
    http_req_failed: [{ threshold: "rate<0.01", abortOnFail: true, delayAbortEval: "3s" }],
    completed: ["count==" + total],
    unexpected: ["count==0"],
    ...(seconds ? { dropped_iterations: ["count==0"] } : {}),
  },
  // Dynamic media and order IDs must not create per-customer metric series.
  systemTags: ["name", "method", "status", "scenario", "expected_response"],
  summaryTrendStats: ["med", "p(95)", "p(99)", "max"],
};

function ensure(condition, label) {
  if (!condition) {
    errors.add(1);
    exec.test.abort("Failed invariant: " + label);
  }
}
function request(path, body, token, expected = 200, extra = {}) {
  const data = body === undefined ? null : JSON.stringify(body);
  const headers = { "Content-Type": "application/json", ...extra };
  if (token) headers.Cookie = "session_id=" + token;
  const binary = path.startsWith("/api/media/");
  const response = http.request(data === null ? "GET" : "POST", base + path, data, {
    headers,
    redirects: 0,
    timeout: "10s",
    responseCallback: http.expectedStatuses(expected),
    responseType: path === "/" ? "none" : binary ? "binary" : "text",
    tags: { name: binary ? "media" : path.split("?")[0] },
  });
  ensure(response.status === expected, path.split("?")[0] + " HTTP " + response.status);
  if (binary) return response.body.byteLength;
  if (path !== "/") return response.json();
}

export default function visit() {
  const index = exec.scenario.iterationInTest;
  if (index >= total) return;
  const start = Date.now();
  errors.add(0);
  request("/");
  ensure(request("/api/auth/session").user === null, "anonymous");
  ensure(request("/api/paid-users").count >= (visitors ? 10000 : 0), "published count");
  const template = "christmas-together";
  if (visitors) sleep(0.05 + Math.random() * 0.1);
  const price = request("/api/get-price", { template_id: template }).price;
  ensure(price === 129, "catalog price");
  if (!visitors) {
    const {
      token,
      stranger,
      expired,
      legacyId,
      template: data,
      checkoutKey,
      bytes,
      thumbBytes,
    } = request("/fixture/login", {});
    ensure(request("/api/auth/session", undefined, token).user.id, "session");
    if (recovery) {
      const gifts = request("/fixture/gifts", undefined, token);
      ensure(gifts.length === 1 && gifts[0].id === legacyId && gifts[0].paid, "legacy recovery");
    }
    const refs = [];
    for (let i = 0; i < 2; i++) {
      const photo = { field: "memory-" + i, template, size: bytes, thumbSize: thumbBytes };
      if (recovery && i === 0) request("/api/photos", photo, token);
      const grant = request("/api/photos", photo, token);
      refs.push(grant.ref);
      data.memories[i].photo = grant.ref;
    }
    const input = { template_id: template, data, checkoutKey };
    if (index % 4 === 0) {
      input.draftId = request("/api/drafts", input, token).id;
      const draft = request("/api/drafts?id=" + input.draftId, undefined, token);
      ensure(draft.data.memories[0].photo === refs[0], "draft resume");
    }
    const id = request("/api/create-instance", input, token).id;
    const state = "/api/payment-status?instance=" + id;
    if (index % 10 === 0) {
      ensure(request("/api/create-instance", input, token).id === id, "checkout retry");
      request(state, undefined, stranger, 404);
      request(state, undefined, expired, 401);
      request(refs[0] + "?gift=" + id, undefined, null, 404);
    }
    const amount = price * 100;
    if (recovery) {
      const page = request("/payment?instance=" + id, undefined, token);
      ensure(page.price === amount && !page.paid, "payment page");
    }
    const order = request("/api/razorpay/create-order", { instanceID: id, amount }, token);
    ensure(order.amount === amount && order.currency === "INR", "order amount");
    const payId = order.id.replace("order_", "pay_");
    const verify = () =>
      request(
        "/api/razorpay/verify-order",
        {
          instanceID: id,
          razorpay_order_id: order.id,
          razorpay_payment_id: payId,
          razorpay_signature: crypto.hmac("sha256", "test", order.id + "|" + payId, "hex"),
        },
        token,
      );
    const event = {
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: payId,
            order_id: order.id,
            status: "captured",
            captured: true,
            amount,
            currency: "INR",
          },
        },
      },
    };
    const hook = () =>
      request("/api/razorpay-webhook", event, null, 200, {
        "x-razorpay-signature": crypto.hmac("sha256", "webhook", JSON.stringify(event), "hex"),
        "x-razorpay-event-id": "evt-" + order.id,
      });
    if (recovery && index % 10 === 0) {
      // No client or webhook confirmation. Only scheduled reconciliation can grant the gift.
      const pending = request(state, undefined, token);
      ensure(pending.pending && !pending.paid, "pending until reconciliation");
      journey.add(Date.now() - start);
      complete.add(1);
      return;
    } else if (index % 10 === 1) {
      // Closed tab. Only the webhook completes this purchase.
      ensure(hook().paid, "closed tab");
    } else if (index % 10 === 2) {
      // Both callbacks missed. The buyer manually refreshes status.
      ensure(request(state, {}, token).paid, "manual recovery");
    } else {
      if (index % 2) ensure(hook().paid, "webhook first");
      ensure(verify().paid && hook().paid, "verified capture");
    }
    ensure(request(state, undefined, token).paid, "paid status");
    const history = request("/api/history", undefined, token);
    ensure(history.length === (recovery ? 2 : 1) && history[0].id === id, "history isolation");
    if (recovery) {
      ensure(history[1].id === legacyId, "correct older gift");
      ensure(request("/success?instance=" + id, undefined, token).paid, "success page");
    }
    for (const ref of refs) {
      for (const suffix of ["", "&thumb=1"]) {
        ensure(
          request(ref + "?gift=" + id + suffix) === (suffix ? thumbBytes : bytes),
          "recipient image",
        );
      }
    }
  }
  journey.add(Date.now() - start);
  complete.add(1);
}

export function handleSummary(data) {
  const metrics = {};
  for (const key of [
    "completed",
    "unexpected",
    "dropped_iterations",
    "http_reqs",
    "http_req_failed",
    "http_req_duration",
    "journey",
  ]) {
    metrics[key] = data.metrics[key]?.values;
  }
  return { stdout: JSON.stringify(metrics) + "\n" };
}
