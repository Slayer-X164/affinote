/* eslint-disable @typescript-eslint/no-require-imports -- isolate the server imports with CommonJS test doubles */
// Run in an isolated Node test process. No live credentials, sockets or outbound requests.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { createHash, createHmac, randomUUID } = require("node:crypto");
const { PGlite } = require("@electric-sql/pglite");
const { Client } = require("pg");
const { NextRequest } = require("next/server");

const base = "https://checkout.example.org";
Object.assign(process.env, {
  DATABASE_URL: "postgres://localhost:1/disabled",
  NEXT_PUBLIC_BASE_URL: base,
  RAZORPAY_KEY_ID: "test",
  RAZORPAY_KEY_SECRET: "test",
  RAZORPAY_WEBHOOK_SECRET: "webhook",
  CHECKOUT_CRON_SECRET: "cron",
  CHECKOUT_PAUSED: "false",
  CHECKOUT_DELIVERY_EMAILS: "true",
});
let deliveryError = true,
  rejected = false,
  lostOrder,
  dropResponse = false;
let token,
  guest,
  orderCount = 0,
  providerPayment,
  legacyReceipt,
  unavailable = false;
const db = new PGlite();
const deliveries = [];
function mock(path, exports) {
  const filename = require.resolve(path);
  require.cache[filename] = { filename, id: filename, loaded: true, exports };
}
mock("next/navigation", {
  redirect: (path) => {
    throw new Error("redirect " + path);
  },
  notFound: () => {
    throw new Error("not found");
  },
});
mock("next/headers", {
  cookies: async () => ({
    get: (key) => ({ value: key === "gift_upload" ? guest : token }),
    set: (key, value) => {
      assert.equal(key, "gift_upload");
      guest = value;
    },
  }),
});
mock("../lib/ratelimit.ts", {
  allowCheckout: async () => true,
  redis: { get: async () => null, set: async () => "OK" },
  publicLimiter: { limit: async () => ({ success: true }) },
  reviewLimiter: { limit: async () => ({ success: true }) },
  clientIp: () => "127.0.0.1",
});
mock("../lib/sendLinkViaEmail.ts", {
  sendTemplateEmail: async (email, id) => {
    if (deliveryError) throw new Error("offline");
    deliveries.push({ email, id });
  },
});
Client.prototype.connect = async () => {};
Client.prototype.end = async () => {};
Client.prototype.query = async function (q, params) {
  if (unavailable && q.text.includes("confirm_capture"))
    throw new Error("temporary failure");
  return db.query(q.text, params, { rowMode: q.rowMode || "object" });
};
global.fetch = async (url, options) => {
  const path = new URL(url).pathname;
  if (path === "/v1/orders") {
    if (!options.body) return Response.json({ items: [lostOrder] });
    if (rejected) return new Response(null, { status: 400 });
    const order = JSON.parse(options.body);
    if (dropResponse) {
      lostOrder = { ...order, status: "created", id: "order_missing" };
      throw new Error("network");
    }
    return Response.json({
      ...order,
      status: "created",
      id: "order_" + ++orderCount,
    });
  }
  if (path === "/v1/orders/order_legacy")
    return Response.json({
      amount: 12900,
      currency: "INR",
      status: "paid",
      receipt: legacyReceipt,
      id: "order_legacy",
    });
  if (path.endsWith("/payments"))
    return Response.json({ items: providerPayment ? [providerPayment] : [] });
  if (path.startsWith("/v1/payments/")) return Response.json(providerPayment);
  throw new Error("Unexpected external request");
};
const {
  createLoginSession,
  getSessionUser,
  revokeSession,
} = require("../lib/auth/session.ts");
const { getAccountGifts, getAccountOrders } = require("../lib/account-gifts.ts");
const {
  getDashboardOrders,
  getDashboardRecords,
} = require("../app/(customer)/dashboard/records.ts");
const { returnPath, failedPath } = require("../lib/auth/return-path.ts");
const {
  defaults,
  slug,
} = require("../components/templates/christmas-together/schema.ts");
const create = require("../app/api/create-instance/route.ts").POST;
const save = require("../app/api/drafts/route.ts");
const order = require("../app/api/razorpay/create-order/route.ts").POST;
const verify = require("../app/api/razorpay/verify-order/route.ts").POST;
const status = require("../app/api/payment-status/route.ts").GET;
const hook = require("../app/api/razorpay-webhook/route.ts").POST;
const maintain =
  require("../app/api/internal/checkout-maintenance/route.ts").POST;
const image = require("../app/api/photos/route.ts").POST;
const media = require("../app/api/media/[id]/route.ts").GET;
const history = require("../app/api/history/route.ts").GET;
const invoicePayment = require("../app/api/orders/payment/route.ts").GET;
const submitReview = require("../app/api/reviews/route.ts").POST;
const call = (
  handler,
  body,
  path = "/",
  headers = {},
  method = body ? "POST" : "GET",
) =>
  handler(
    new NextRequest(base + path, {
      method,
      body: body ? JSON.stringify(body) : undefined,
      headers: { origin: base, ...headers },
    }),
  );
const sign = (value, key = "test") =>
  createHmac("sha256", key).update(value).digest("hex");
const captured = (id, n) => ({
  order_id: id,
  id: "pay_" + n,
  captured: true,
  status: "captured",
  amount: 12900,
  currency: "INR",
});
function webhook(payment, event = "evt1", invalid = false) {
  const body = {
    event: "payment.captured",
    payload: { payment: { entity: payment } },
  };
  return call(hook, body, "/", {
    "x-razorpay-signature": invalid
      ? "bad"
      : sign(JSON.stringify(body), "webhook"),
    "x-razorpay-event-id": event,
  });
}
const seed = () => ({
  template_id: slug,
  data: defaults,
  checkoutKey: randomUUID(),
});
const login = async (email, hostedDomain) =>
  (
    await createLoginSession({
      provider: "google",
      providerUserId: email,
      hostedDomain,
      email,
    })
  ).token;

test("checkout, recovery and payment isolation", async (t) => {
  t.after(() => db.close());
  const run = async (sql) => (await db.query(sql)).rows;
  await db.exec(`
 CREATE ROLE anon; CREATE ROLE authenticated;
 CREATE TABLE users (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),email text unique,name text,avatar text,created_at timestamptz default now(),role text not null default 'CUSTOMER',updated_at timestamptz,deleted_at timestamptz);
 CREATE TABLE auth_identities(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid,provider text,provider_user_id text,created_at timestamptz,last_login_at timestamptz,unique(provider,provider_user_id));
 CREATE TABLE sessions(id text PRIMARY KEY,user_id uuid,created_at timestamptz,expires_at timestamptz);
 CREATE TABLE templates (template_id text PRIMARY KEY,price numeric,st_price integer,is_free boolean);
 INSERT INTO templates VALUES('christmas-together',129),('other',69);
 CREATE TABLE template_instance(id uuid primary key default gen_random_uuid(),template_id text not null,data jsonb,paid boolean not null default false,
 created_at timestamp default now(),visitor_id text,payment_id text,razorpay_order_id text,email text);
 ALTER TABLE template_instance ENABLE ROW LEVEL SECURITY;
 GRANT ALL ON template_instance TO anon, authenticated;
 CREATE POLICY "Anyone can read templates" ON template_instance FOR SELECT TO anon USING (true);
 INSERT INTO template_instance(template_id,email,paid,payment_id,razorpay_order_id) VALUES
 ('christmas-together','test@example.org',true,'pay_workspace','order_workspace'),
 ('christmas-together',' Buyer@Gmail.com ',true,'pay_prior','order_prior'),
 ('christmas-together','buyer+test@gmail.com',true,'pay_other','order_other'),
 ('christmas-together','buyer@gmail.com',true,null,null),
 ('christmas-together','buyer@gmail.com',false,null,'order_legacy');
 `);
  for (const file of ["template-instance-owner", "checkout", "admin"])
    await db.exec(readFileSync("db/sql/" + file + ".sql", "utf8"));
  await db.exec("set role anon");
  const published = await run(
    "select template_id,paid,data from template_instance where id is not null",
  );
  assert.equal(published.length, 4);
  assert.ok(published.every((gift) => gift.paid));
  await assert.rejects(
    run("select email from template_instance"),
    /permission denied/,
  );
  await db.exec("reset role");
  await db.exec(`
    INSERT INTO template_instance(template_id,email,paid,razorpay_order_id)
    VALUES ('other','late@example.org',false,'order_during');
  `);
  const finalize = readFileSync("db/sql/finalize-checkout.sql", "utf8");
  await db.exec(finalize);
  await db.exec(`
    UPDATE template_instance SET paid=true, payment_id='pay_during' WHERE razorpay_order_id='order_during';
  `);
  await db.exec(finalize);
  await db.exec(
    readFileSync("db/migrations/0001_icy_deathstrike.sql", "utf8"),
  );
  assert.deepEqual(
    await run(
      "select a.state,g.legacy_guest from payment_attempts a join template_instance g on g.id=a.instance_id where a.order_id='order_during'",
    ),
    [{ state: "captured", legacy_guest: true }],
  );
  await db.exec("set role anon");
  await assert.rejects(
    run(
      "select template_id,paid,data from template_instance where id is not null",
    ),
    /permission denied/,
  );
  await assert.rejects(
    run("select * from template_instance"),
    /permission denied/,
  );
  await assert.rejects(
    run("select * from payment_attempts"),
    /permission denied/,
  );
  await assert.rejects(
    run("select public.confirm_capture('a','b',1,'INR','e',null)"),
    /permission denied/,
  );
  await db.exec("reset role");
  await t.test(
    "Google callback uses the database role and preserves checkout",
    async () => {
      const email = "sign-in@example.org";
      mock("openid-client", {
        authorizationCodeGrant: async () => ({
          claims: () => ({ sub: email, email, email_verified: true }),
        }),
      });
      mock("../lib/auth/oidc.ts", {
        googleCallbackUrl: () => new URL("/api/auth/google/callback", base),
        getOidcConfig: async () => ({}),
      });
      const { GET } = require("../app/api/auth/google/callback/route.ts");
      const { requireAdmin } = require("../lib/admin/access.ts");
      const callback = async (target, destination) => {
        const request = new NextRequest(base + "/api/auth/google/callback");
        for (const key of ["oidc_state", "oidc_nonce", "oidc_code_verifier"])
          request.cookies.set(key, "test");
        if (target) request.cookies.set("oidc_return", target);
        if (token) request.cookies.set("session_id", token);
        const response = await GET(request);
        assert.equal(response.status, 303);
        assert.equal(response.headers.get("location"), base + destination);
        token = response.cookies.get("session_id").value;
      };
      await assert.rejects(requireAdmin(), /redirect \/login/);
      await callback(undefined, "/dashboard");
      await callback("/admin", "/dashboard");
      await assert.rejects(requireAdmin(), /not found/);
      await db.exec(
        "update users set role='ADMIN' where email='sign-in@example.org'",
      );
      await callback("/dashboard", "/admin");
      assert.equal((await requireAdmin()).email, email);
      await callback("https://example.org/", "/admin");
      for (const path of [
        "/edit/birthday?resume=",
        "/payment?instance=",
        "/success?instance=",
      ]) {
        const target = path + randomUUID();
        await callback(target, target);
      }
      await db.exec(
        "update users set role='CUSTOMER' where email='sign-in@example.org'",
      );
      await callback("/dashboard", "/dashboard");
      token = undefined;
    },
  );
  await t.test("admin API, store visibility and role revocation", async (t) => {
    const admin = require("../app/(admin)/api/admin/[section]/route.ts");
    const { defaults, initial, sections } = require("../lib/admin/model.ts");
    const { storefront } = require("../lib/admin/store.ts");
    const query = (section, body, origin = base) =>
      (body ? admin.POST : admin.GET)(
        new NextRequest(base + "/api/admin/" + section, {
          method: body ? "POST" : "GET",
          headers: { origin, "content-type": "application/json" },
          body: body ? JSON.stringify(body) : undefined,
        }),
        { params: Promise.resolve({ section: section.split("?")[0] }) },
      );
    const get = async (path) => {
      const response = await query(path);
      assert.equal(response.status, 200, path);
      return response.json();
    };
    token = undefined;
    assert.equal((await query("orders")).status, 401);
    token = await login("admin@example.org");
    for (const page of sections) {
      assert.equal((await query(page)).status, 403);
      assert.equal((await query(page, {})).status, 403);
    }
    await db.exec(
      "update users set role='ADMIN' where email='admin@example.org'",
    );
    const [reviewFixture] = (
      await db.query(
        `insert into reviews(user_id,template_id,review,stars,show_profile)
         select id,'flower-surprise','A thoughtful gift.',5,true
         from users where email='sign-in@example.org' returning id`,
      )
    ).rows;
    const pendingReviews = await get("reviews?filter=pending");
    assert.equal(pendingReviews.total, 1);
    assert.equal(pendingReviews.rows[0].id, reviewFixture.id);
    assert.equal(
      (await query("reviews", { id: reviewFixture.id, status: "pending" }))
        .status,
      400,
    );
    assert.equal(
      (
        await query("reviews", {
          id: reviewFixture.id,
          status: "approved",
        })
      ).status,
      200,
    );
    assert.equal((await get("reviews?filter=approved")).total, 1);
    assert.equal(
      (
        await query("reviews", {
          id: reviewFixture.id,
          status: "rejected",
        })
      ).status,
      200,
    );
    assert.equal((await get("reviews?filter=rejected")).total, 1);
    assert.equal((await get("logs?q=" + reviewFixture.id)).total, 2);
    const matches = await get("orders?q=order_during&filter=Paid");
    assert.deepEqual(
      matches.rows.map((r) => r.ref),
      ["order_during"],
    );
    assert.equal((await get("logs?q=order_during")).total, 1);
    assert.equal((await get("orders?q=%25")).total, 0);
    // The attempt was imported today. Report the guest sale on its original IST date.
    await db.exec(
      "update template_instance set created_at='2020-01-01 20:00:00' where razorpay_order_id='order_during'",
    );
    const legacy = await get("analytics?day=2020-01-02&days=1");
    assert.equal(legacy.series.at(-1).revenue, 69);
    assert.equal(legacy.series.at(-1).converted, 0);
    const initialReport = await get("dashboard");
    assert.equal(initialReport.totals.revenue, 3 * 129 + 69);
    assert.equal(initialReport.estimates, 4);
    assert.equal(initialReport.series.at(-1).paid, 3);
    await db.exec(`update template_instance set user_id=(select id from users where email='sign-in@example.org')
       where razorpay_order_id='order_during'`);
    const buyers = await get("customers?q=sign-in&filter=buyers");
    assert.equal(buyers.total, 1);
    assert.equal(buyers.rows[0].recent[0].ref, "order_during");
    const customerOrders = await get("orders?customer=" + buyers.rows[0].id);
    assert.deepEqual(
      customerOrders.rows.map((r) => r.ref),
      ["order_during"],
    );
    assert.equal(
      (await query("settings", defaults, "https://wrong.test")).status,
      403,
    );
    assert.equal(
      (await query("settings", { ...defaults, role: "ADMIN" })).status,
      400,
    );
    for (const patch of [{ orders: false }, { maintenance: true }]) {
      assert.equal(
        (await query("settings", { ...defaults, ...patch })).status,
        200,
      );
      assert.equal((await call(create, seed())).status, 409);
    }
    assert.equal(
      (
        await query("settings", {
          ...defaults,
          delivery: false,
          name: "Gift shop",
        })
      ).status,
      200,
    );
    const item = {
      base: "flower-surprise",
      published: false,
      price: 89,
      description: "A new gift",
      title: "Celebration",
      category: ["general"],
    };
    const newItem = await query("templates", item);
    assert.equal(newItem.status, 200);
    const { id } = await newItem.json();
    const price = require("../app/api/get-price/route.ts").POST;
    const gift = {
      template_id: id,
      visit: randomUUID(),
      data: { start_message: "Hello", end_message: "Surprise!" },
      checkoutKey: randomUUID(),
    };
    assert.ok(!(await storefront()).items.some((t) => t.id === id));
    assert.equal((await call(price, gift)).status, 404);
    assert.equal((await call(create, gift)).status, 409);
    assert.equal(
      (await query("templates", { ...item, id, published: true })).status,
      200,
    );
    assert.equal((await storefront()).items.find((t) => t.id === id).price, 89);
    assert.deepEqual(await (await call(price, gift)).json(), { price: 89 });
    const snapshot = await (await call(create, gift)).json();
    assert.equal(snapshot.template_id, id);
    const {
      rows: [created],
    } = await db.query("select email from template_instance where id=$1", [
      snapshot.id,
    ]);
    assert.equal(created.email, null);
    const visit = require("../app/api/store-visit/route.ts").POST;
    const tracking = { visit: gift.visit, source: "Direct", template: id };
    for (const template of ["", id, id])
      assert.equal((await call(visit, { ...tracking, template })).status, 200);
    const report = await get("analytics?days=7&template=" + id);
    assert.equal(report.series.length, 14);
    assert.equal(report.series.at(-1).viewed, 1);
    assert.equal(report.series.at(-1).started, 1);
    assert.equal(report.series.at(-1).converted, 0);
    assert.deepEqual(report.sources, [{ source: "Direct", count: 1 }]);
    const content = { ...initial, featured: [id], headline: "New headline" };
    assert.equal(
      (
        await query("content-editor", {
          publish: true,
          content: { ...content, featured: [id, id] },
        })
      ).status,
      400,
    );
    assert.equal(
      (await query("content-editor", { publish: false, content })).status,
      200,
    );
    assert.equal((await storefront()).content.headline, initial.headline);
    assert.equal(
      (await query("content-editor", { publish: true, content })).status,
      200,
    );
    assert.equal((await storefront()).content.headline, content.headline);
    const editor = await get("content-editor");
    assert.equal((await storefront()).prefs.name, "Gift shop");
    assert.ok(!("brand" in editor));
    assert.equal(editor.history[0].action, "Homepage published");
    assert.equal(editor.history[1].action, "Homepage draft saved");
    assert.equal((await query("templates", { ...item, id })).status, 200);
    assert.equal(
      (await call(order, { instanceID: snapshot.id, amount: 8900 })).status,
      409,
    );
    await t.test(
      "guest estimates, recorded prices and distinct converting visits",
      async () => {
        // Two captured orders in one visit, plus an untracked guest purchase.
        await db.query(
          `update template_instance set paid=true, payment_id='pay_first',
        razorpay_order_id='order_first' where id=$1`,
          [snapshot.id],
        );
        await db.query(
          `insert into template_instance
        (template_id,paid,visitor_id,checkout_key,payment_id,razorpay_order_id) values
        ($1,true,$2,gen_random_uuid(),'pay_second','order_second'),
        ($1,true,null,null,'pay_guest','order_guest'),
        ($1,true,null,null,'  ','order_incomplete'),
        ($1,true,null,null,'pay_missing_order',null),
        ($1,false,null,null,'pay_pending','order_pending')`,
          [id, gift.visit],
        );
        await db.query(
          `insert into payment_attempts(instance_id,order_id,amount,state,legacy)
        select id,razorpay_order_id,case when checkout_key is not null then 4525 end,
          case when paid then 'captured' else 'pending' end,checkout_key is null
        from template_instance where template_id=$1 and razorpay_order_id is not null
          and razorpay_order_id<>'order_guest'`,
          [id],
        );
        await call(visit, { ...tracking, visit: randomUUID(), template: "" });
        const daily = (await get("analytics?template=" + id)).series.at(-1);
        assert.equal(daily.paid, 4);
        assert.equal(daily.visits, 1);
        assert.equal(daily.converted, 1);
        assert.equal(daily.estimates, 2);
        assert.equal(daily.revenue, 2 * 45.25 + 2 * 89);
        const paymentOnly = (await get("orders?q=pay_missing_order")).rows[0];
        assert.equal(paymentOnly.amount, 89);
        assert.equal(paymentOnly.estimated, true);
        const dashboard = await get("dashboard");
        assert.equal(dashboard.unknown, 0);
        const hero = require("../app/api/paid-users/route.ts").GET;
        const { count } = await (await call(hero)).json();
        // Include the payment without an order ID, excluding blank IDs and pending attempts.
        assert.equal(count, 8);
        assert.equal(dashboard.totals.orders, count);
        assert.equal((await get("orders?filter=Paid")).total, count);
        assert.equal(dashboard.series.at(-1).visits, 2);
        assert.equal(dashboard.series.at(-1).converted, 1);
        assert.equal(
          dashboard.totals.revenue,
          initialReport.totals.revenue + daily.revenue,
        );
        assert.equal(
          (await query("templates", { ...item, id, price: 99 })).status,
          200,
        );
        assert.equal(
          (await get("dashboard")).totals.revenue,
          dashboard.totals.revenue,
        );
        assert.equal(
          (await get("orders?q=order_guest")).rows[0].estimated,
          true,
        );
        assert.equal(
          (await get("orders?q=order_incomplete")).rows[0].status,
          "In review",
        );
      },
    );
    assert.equal((await query("settings", defaults)).status, 200);
    for (const page of sections) {
      const response = await query(page);
      assert.equal(response.status, 200, page);
      assert.match(response.headers.get("cache-control"), /no-store/);
    }
    await db.exec(
      "update users set role='CUSTOMER' where email='admin@example.org'",
    );
    assert.equal((await query("orders")).status, 403);
    await db.exec("update sessions set expires_at=now()-interval '1 minute'");
    assert.equal((await query("orders")).status, 401);
    token = undefined;
  });
  const thirdParty = await getSessionUser(await login("test@example.org"));
  assert.equal((await getAccountGifts(thirdParty)).length, 0);
  await db.exec(`create function reject_link() returns trigger language plpgsql as $$ begin raise exception 'offline'; end $$;
    create trigger reject_link before update on template_instance for each row execute function reject_link()`);
  const workspace = await getSessionUser(
    await login("test@example.org", "example.org"),
  );
  await db.exec("drop trigger reject_link on template_instance");
  assert.equal((await getAccountGifts(workspace)).length, 1);
  legacyReceipt = (
    await run(
      "select id from template_instance where razorpay_order_id='order_legacy'",
    )
  )[0].id;
  const resume = "/edit/christmas-together?resume=" + randomUUID();
  assert.equal(returnPath(resume), resume);
  assert.equal(failedPath(resume), resume + "&cancelled=1");
  for (const unsafe of [
    "//example.org",
    "/payment?instance=bad",
    "/edit/test?resume=" + randomUUID() + "&redirect=/",
    "https://example.org",
  ])
    assert.equal(returnPath(unsafe), "/dashboard");
  assert.equal((await call(create, seed())).status, 401);
  assert.equal((await call(order, {})).status, 401);
  assert.equal((await call(verify, {})).status, 401);
  assert.equal(
    (
      await call(image, {
        template: slug,
        field: "memory-0",
        size: 100,
        thumbSize: 100,
      })
    ).status,
    401,
  );
  // There are no free templates in the current catalog. Simulate one
  // in this isolated process to verify that guest claims still work.
  const template = require("../data/template.ts").Templates.find(
    (t) => t.id === "flower-surprise",
  );
  const claim = {
    ...seed(),
    template_id: template.id,
    data: { start_message: "Hello", end_message: "Surprise!" },
    isFree: true,
  };
  assert.equal((await call(create, claim)).status, 401);
  template.isFree = true;
  try {
    const free = await (await call(create, claim)).json();
    const [row] = await run(
      "select id,user_id,email from template_instance where template_id='flower-surprise' and paid",
    );
    assert.deepEqual(row, { id: free.id, user_id: null, email: null });
  } finally {
    template.isFree = false;
  }
  const alice = (token = await login("buyer@gmail.com"));
  const owner = await getSessionUser(alice);
  assert.equal((await getAccountGifts(owner)).length, 1);
  assert.equal(
    (await call(create, seed(), "/", { origin: "https://wrong.invalid" }))
      .status,
    403,
  );
  assert.equal((await call(create, { ...seed(), data: {} })).status, 400);
  const { id: draftId } = await (await call(save.POST, seed())).json();
  assert.ok(draftId);
  const bob = (token = await login("other@gmail.com"));
  assert.equal((await call(save.GET, null, "/?id=" + draftId)).status, 404);
  assert.equal(
    (await call(save.DELETE, null, "/?id=" + draftId, {}, "DELETE")).status,
    404,
  );
  assert.equal((await call(create, { ...seed(), draftId })).status, 404);
  token = alice;
  process.env.CHECKOUT_PAUSED = "true";
  assert.equal((await call(create, seed())).status, 503);
  process.env.CHECKOUT_PAUSED = "false";
  const input = {
    ...seed(),
    user_id: randomUUID(),
    paid: true,
    email: "wrong@example.org",
    draftId,
  };
  const { id: instanceID } = await (await call(create, input)).json();
  assert.ok(instanceID);
  assert.equal((await (await call(create, input)).json()).id, instanceID);
  assert.equal((await call(save.GET, null, "/?id=" + draftId)).status, 404);
  const amount = 12900,
    request = { instanceID, amount };
  const check = () => call(status, null, "/?instance=" + instanceID);
  token = bob;
  assert.equal((await check()).status, 404);
  assert.equal((await call(order, request)).status, 404);
  token = alice;
  assert.equal(
    (await (await call(order, { instanceID, amount: 1 })).json()).priceChanged,
    true,
  );
  assert.equal(orderCount, 0);
  const first = await (await call(order, request)).json();
  assert.equal(first.id, "order_1");
  assert.deepEqual(await (await call(order, request)).json(), first);
  assert.equal(orderCount, 1);
  const p = captured(first.id, 1);
  const callback = {
    instanceID,
    razorpay_payment_id: p.id,
    razorpay_order_id: p.order_id,
    razorpay_signature: sign(p.order_id + "|" + p.id),
  };
  token = bob;
  assert.equal((await call(verify, callback)).status, 404);
  token = alice;
  assert.equal(
    (await call(verify, { ...callback, razorpay_order_id: "order_wrong" }))
      .status,
    400,
  );
  assert.equal(
    (await call(verify, { ...callback, razorpay_signature: "bad" })).status,
    400,
  );
  providerPayment = { ...p, order_id: "order_unrelated" };
  assert.equal((await call(verify, callback)).status, 409);
  providerPayment = { ...p, status: "authorized", captured: false };
  assert.equal((await (await call(verify, callback)).json()).paid, false);
  assert.equal((await (await call(order, request)).json()).pending, true);
  assert.equal((await webhook(p, "bad", true)).status, 400);
  assert.equal((await webhook({ ...p, amount: 10 }, "amount")).status, 409);
  assert.equal(
    (await webhook({ ...p, currency: "USD" }, "currency")).status,
    409,
  );
  assert.equal((await (await check()).json()).paid, false);
  unavailable = true;
  assert.equal((await webhook(p)).status, 503);
  unavailable = false;
  providerPayment = p;
  const raced = await Promise.all([call(verify, callback), webhook(p)]);
  assert.deepEqual(
    raced.map((r) => r.status),
    [200, 200],
  );
  assert.equal((await webhook({ ...p, amount: 1 })).status, 409);
  assert.equal((await webhook(p)).status, 200);
  assert.equal((await webhook(p)).status, 200);
  assert.equal((await webhook(captured(first.id, 2), "conflict")).status, 409);
  assert.equal((await (await check()).json()).paid, true);
  assert.equal((await run("select * from delivery_jobs")).length, 1);
  const review = {
    templateId: slug,
    stars: 5,
    review: "A lovely gift and a smooth experience.",
    showProfile: true,
  };
  token = undefined;
  assert.equal((await call(submitReview, review)).status, 401);
  token = bob;
  assert.equal((await call(submitReview, review)).status, 403);
  token = alice;
  assert.equal(
    (await call(submitReview, { ...review, templateId: "other" })).status,
    403,
  );
  assert.equal(
    (await call(submitReview, { ...review, review: "   " })).status,
    400,
  );
  assert.deepEqual(
    await (await call(submitReview, review)).json(),
    { success: true },
  );
  assert.equal((await call(submitReview, review)).status, 409);
  assert.deepEqual(
    (
      await db.query(
        "select stars,review,status,show_profile from reviews where user_id=$1",
        [owner.id],
      )
    ).rows,
    [
      {
        stars: 5,
        review: review.review,
        status: "pending",
        show_profile: true,
      },
    ],
  );
  const dashboardRecords = await getDashboardRecords();
  assert.deepEqual(
    dashboardRecords.review.options.map(({ templateId, reviewed }) => ({
      templateId,
      reviewed,
    })),
    [{ templateId: slug, reviewed: true }],
  );
  await t.test(
    "invoices use owned captured payments and verified legacy charges",
    async () => {
      const details = (id) => call(invoicePayment, null, "/?instance=" + id);
      const { orders, buyer } = await getDashboardOrders();
      assert.equal(buyer.email, owner.email);
      assert.equal(orders.length, 2);
      const current = orders.find((row) => row.id === instanceID);
      const legacy = orders.find((row) => row.paymentId === "pay_prior");
      assert.equal(current.amount, amount);
      assert.equal(current.reference, first.id);
      assert.equal(current.href, "/v/" + instanceID);
      assert.equal(current.title, "A Christmas Together for Sarah");
      assert.equal(legacy.reference, "order_prior");
      assert.equal(legacy.amount, null);
      assert.equal((await details(legacyReceipt)).status, 404);
      token = undefined;
      assert.equal((await details(instanceID)).status, 401);
      token = bob;
      assert.equal((await details(instanceID)).status, 404);
      token = alice;
      providerPayment = { ...p, method: "upi", email: "private@example.org" };
      const response = await details(instanceID);
      assert.match(response.headers.get("cache-control"), /no-store/);
      assert.deepEqual(await response.json(), { amount, method: "UPI" });
      for (const change of [
        { amount: amount + 1 },
        { currency: "USD" },
        { order_id: "order_wrong" },
        { id: "pay_wrong" },
        { captured: false },
        { status: "authorized" },
      ]) {
        providerPayment = { ...p, ...change };
        assert.equal((await details(instanceID)).status, 409);
      }
      providerPayment = {
        ...captured("order_prior", "prior"),
        amount: 4525,
        method: "card",
      };
      assert.deepEqual(await (await details(legacy.id)).json(), {
        amount: 4525,
        method: "Card",
      });
      assert.equal((await getAccountOrders(owner, legacy.id))[0].amount, null);
      providerPayment = p;
    },
  );
  assert.equal(
    (
      await run(
        "select count(*)::int as n from capture_events where result='paid'",
      )
    )[0].n,
    2,
  );
  process.env.CHECKOUT_DELIVERY_EMAILS = "false";
  const next = await (await call(create, seed())).json();
  const nextOrder = await (
    await call(order, { ...request, instanceID: next.id })
  ).json();
  assert.equal(
    (await webhook({ ...p, order_id: nextOrder.id }, "reused")).status,
    409,
  );
  await revokeSession(token);
  assert.equal((await check()).status, 401);
  assert.equal(
    (await webhook(captured(nextOrder.id, 3), "closed")).status,
    200,
  );
  assert.equal(
    (await webhook(captured("order_legacy", "legacy"), "legacy")).status,
    200,
  );
  assert.equal((await run("select * from delivery_jobs")).length, 2);
  token = await login("buyer@gmail.com");
  assert.equal(
    (
      await (
        await call(history, null, "/?page=1", { cookie: "session_id=" + token })
      ).json()
    ).length,
    4,
  );
  const last = await (await call(create, seed())).json();
  const missed = await (
    await call(order, { instanceID: last.id, amount })
  ).json();
  providerPayment = captured(missed.id, 4);
  await db.exec("update payment_attempts set check_after=now()");
  assert.equal((await call(maintain, {})).status, 403);
  const result = await call(maintain, {}, "/", {
    authorization: "Bearer cron",
  });
  assert.equal((await result.json()).recovered, 1);
  assert.deepEqual(deliveries, []);
  assert.equal(
    (await run("select * from delivery_jobs where last_error is not null"))
      .length,
    2,
  );
  deliveryError = false;
  const tick = () => call(maintain, {}, "/", { authorization: "Bearer cron" });
  await db.exec("update delivery_jobs set next_try=now()");
  await tick();
  await tick();
  assert.deepEqual(
    deliveries.map((row) => row.id).sort(),
    [legacyReceipt, instanceID].sort(),
  );
  assert.ok(deliveries.every((d) => d.email === "buyer@gmail.com"));
  assert.equal((await getAccountGifts(owner)).filter((g) => g.paid).length, 5);
  const manualGift = await (await call(create, seed())).json();
  const manualOrder = await (
    await call(order, { instanceID: manualGift.id, amount })
  ).json();
  providerPayment = captured(manualOrder.id, "manual");
  const refresh = () =>
    call(
      require("../app/api/payment-status/route.ts").POST,
      {},
      "/?instance=" + manualGift.id,
    );
  token = bob;
  assert.equal((await refresh()).status, 404);
  token = await login("buyer@gmail.com");
  assert.equal((await (await refresh()).json()).paid, true);
  const interrupted = await (await call(create, seed())).json();
  const retry = () => call(order, { instanceID: interrupted.id, amount });
  rejected = true;
  assert.equal((await retry()).status, 503);
  rejected = false;
  dropResponse = true;
  assert.equal((await retry()).status, 503);
  dropResponse = false;
  assert.equal((await retry()).status, 409);
  assert.ok(
    (await getAccountGifts(owner)).find((g) => g.id === interrupted.id)
      .hasOrder,
  );
  providerPayment = captured(lostOrder.id, "lost");
  await db.exec("update payment_attempts set check_after=now()");
  assert.equal((await (await tick()).json()).recovered, 1);
  assert.equal((await (await retry()).json()).paid, true);
  await t.test(
    "private photo staging, ownership, drafts and recipient access",
    async (t) => {
      const alice = await login("buyer@gmail.com");
      const originalFetch = global.fetch;
      const objects = new Map();
      const photo = Buffer.from(
        "UklGRmIAAABXRUJQVlA4IFYAAACwBQCdASp+AFEAPm02mUmkIqKhIKgAgA2JaQoWtsAAAnvcReWAa6m9xF5YBrqb3EXlgGuptgAA/vYZ//1tJmhTIf//tLP/qWf/Us/xhJUPAccAAAAAAA==",
        "base64",
      );
      Object.assign(process.env, {
        R2_ACCOUNT_ID: "a".repeat(32),
        R2_BUCKET: "photos-test",
        R2_ACCESS_KEY_ID: "test-key",
        R2_SECRET_ACCESS_KEY: "test-secret",
        NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT: "https://ik.imagekit.io/test",
      });
      t.after(() => {
        global.fetch = originalFetch;
      });
      global.fetch = async (req) => {
        const url = new URL(req.url);
        assert.equal(req.redirect, "manual");
        assert.equal(
          url.hostname,
          "a".repeat(32) + ".r2.cloudflarestorage.com",
        );
        assert.ok(
          req.headers.get("authorization")?.startsWith("AWS4-HMAC-SHA256 "),
        );
        const obj = objects.get(url.pathname);
        if (req.method === "PUT") {
          assert.equal(req.headers.get("if-none-match"), "*");
          assert.match(url.pathname, /^\/photos-test\/photos\//);
          if (obj) return new Response(null, { status: 412 });
          const body = await req.arrayBuffer();
          const headers = new Headers(req.headers);
          headers.set("content-length", String(body.byteLength));
          objects.set(url.pathname, { body, headers });
          return new Response(null);
        }
        if (!obj) return new Response(null, { status: 404 });
        return new Response(req.method === "HEAD" ? null : obj.body, {
          status: obj.status,
          headers: obj.headers,
        });
      };
      const requestPhoto = (overrides = {}) =>
        call(image, {
          template: slug,
          field: "memory-0",
          size: photo.length,
          thumbSize: photo.length,
          ...overrides,
        });
      const serve = (ref, query = "") =>
        media(new Request(base + ref + query), {
          params: Promise.resolve({ id: ref.split("/").pop() }),
        });
      const stage = (address, body = photo) => {
        const url = new URL(address);
        assert.match(url.pathname, /^\/photos-test\/staging\//);
        assert.equal(url.searchParams.get("X-Amz-Expires"), "300");
        assert.equal(
          url.searchParams.get("X-Amz-SignedHeaders"),
          "content-length;content-type;host;if-none-match",
        );
        assert.ok(url.searchParams.has("X-Amz-Signature"));
        objects.set(url.pathname, {
          body,
          headers: {
            "content-type": "image/webp",
            "content-length": String(body.length),
          },
        });
      };
      token = alice;
      assert.equal((await requestPhoto({ field: "memory-2" })).status, 400);
      assert.equal((await requestPhoto({ size: 524289 })).status, 400);
      const grant = await (await requestPhoto()).json();
      stage(grant.upload, Buffer.alloc(32));
      stage(grant.thumbnail);
      const input = structuredClone(seed());
      input.data.memories[0].photo = grant.ref;
      assert.equal((await call(save.POST, input)).status, 400);
      objects.set(new URL(grant.upload).pathname, {
        status: 307,
        headers: { location: "https://other.example.org/" },
      });
      for (const submit of [save.POST, create]) {
        const redirected = await call(submit, input);
        assert.equal(redirected.status, 503);
        assert.match((await redirected.json()).error, /photo storage/);
      }
      stage(grant.upload);
      token = bob;
      assert.equal((await call(save.POST, input)).status, 422);
      token = alice;
      const prefix = createHash("sha256")
        .update(owner.id)
        .digest("hex")
        .slice(0, 32);
      const oldPhoto =
        "https://ik.imagekit.io/test/template-images/" +
        prefix +
        "/" +
        slug +
        "/old.webp";
      input.data.memories[1].photo = oldPhoto;
      const draft = await (await call(save.POST, input)).json();
      assert.ok(draft.id);
      const reopened = await (
        await call(save.GET, null, "/?id=" + draft.id)
      ).json();
      assert.equal(reopened.data.memories[0].photo, grant.ref);
      assert.equal(reopened.data.memories[1].photo, oldPhoto);
      assert.equal((await serve(grant.ref)).status, 200);
      token = bob;
      assert.equal((await serve(grant.ref)).status, 404);
      assert.equal((await call(create, input)).status, 400);
      // A paid checkout may reuse the draft data, but its permanent photo is
      // only created after capture. Keep the staged bytes for that flow.
      for (const key of [...objects.keys()])
        if (key.includes("/photos/")) objects.delete(key);
      token = alice;
      const snapshot = await (
        await call(create, { ...input, draftId: draft.id })
      ).json();
      assert.ok(snapshot.id);
      assert.equal(
        [...objects.keys()].some((key) => key.includes("/photos/")),
        false,
      );
      token = null;
      const query = "?gift=" + snapshot.id;
      assert.equal((await serve(grant.ref, query)).status, 404);
      assert.equal((await serve(grant.ref)).status, 404);
      await db.query("update template_instance set paid=true where id=$1", [
        snapshot.id,
      ]);
      await require("../lib/media/promote.ts").promoteGiftPhotos(snapshot.id);
      assert.equal(
        (await serve(grant.ref, "?gift=" + legacyReceipt)).status,
        404,
      );
      for (const suffix of [query, query + "&thumb=1"]) {
        const res = await serve(grant.ref, suffix);
        assert.equal(res.status, 200);
        assert.equal(res.headers.get("x-amz-meta-owner"), null);
        assert.deepEqual(Buffer.from(await res.arrayBuffer()), photo);
      }
      const {
        recipientPhotos,
        includesPhoto,
      } = require("../lib/media/references.ts");
      assert.equal(
        recipientPhotos(slug, input.data, snapshot.id).memories[0].photo,
        grant.ref + query,
      );
      assert.equal(
        recipientPhotos(slug, reopened.data, snapshot.id).memories[1].photo,
        oldPhoto,
      );
      const legacy =
        "https://ik.imagekit.io/test/photos/legacy.png?updatedAt=123";
      const standard = {
        photo_1: grant.ref,
        photo_2: legacy,
        title_1: grant.ref,
      };
      assert.deepEqual(
        recipientPhotos("memory-timeline", standard, snapshot.id),
        { ...standard, photo_1: grant.ref + query },
      );
      assert.equal(
        includesPhoto("memory-timeline", { title_1: grant.ref }, grant.ref),
        false,
      );
      token = alice;
      const standardGrant = await (
        await requestPhoto({
          template: "memory-timeline",
          field: "photo_1",
          thumbSize: undefined,
        })
      ).json();
      assert.equal(standardGrant.thumbnail, undefined);
      stage(standardGrant.upload);
      assert.equal(
        (
          await call(save.POST, {
            template_id: "memory-timeline",
            data: { photo_1: standardGrant.ref },
          })
        ).status,
        200,
      );
      assert.equal(
        (
          await call(save.POST, {
            template_id: "memory-timeline",
            data: { photo_1: grant.ref },
          })
        ).status,
        400,
      );
      const christmas = require("../data/template.ts").Templates.find(
        (t) => t.id === slug,
      );
      token = null;
      christmas.isFree = true;
      try {
        const freeGrant = await (await requestPhoto()).json();
        stage(freeGrant.upload);
        stage(freeGrant.thumbnail);
        const freeInput = structuredClone(seed());
        freeInput.data.memories[0].photo = freeGrant.ref;
        const browser = guest;
        guest = randomUUID();
        assert.equal((await call(create, freeInput)).status, 422);
        guest = browser;
        const free = await (await call(create, freeInput)).json();
        assert.ok(free.id);
        guest = undefined;
        assert.equal(
          (await serve(freeGrant.ref, "?gift=" + free.id)).status,
          200,
        );
      } finally {
        christmas.isFree = false;
      }
      assert.equal(
        (await call(require("../app/api/imagekit/upload/route.ts").POST, {}))
          .status,
        410,
      );
    },
  );
});

test("maintenance worker signs the internal request and reports job failures", async () => {
  const { default: worker } =
    await import("../workers/checkout-maintenance/index.mjs");
  let failed = 0;
  const env = {
    CHECKOUT_CRON_SECRET: "test",
    APP: {
      fetch: async (request) => {
        assert.equal(request.headers.get("authorization"), "Bearer test");
        assert.equal(request.method, "POST");
        assert.equal(
          new URL(request.url).pathname,
          "/api/internal/checkout-maintenance",
        );
        return Response.json({ failed });
      },
    },
  };
  await worker.scheduled({}, env);
  failed = 1;
  await assert.rejects(worker.scheduled({}, env), /review/);
});
