/* eslint-disable @typescript-eslint/no-require-imports -- install local adapters before importing routes */
const { createServer } = require("node:http");
const { execFileSync, spawn } = require("node:child_process");
const { once } = require("node:events");
const { readFileSync } = require("node:fs");
const { randomUUID } = require("node:crypto");
const { setTimeout: wait } = require("node:timers/promises");
const { Pool } = require("pg");
const { NextRequest } = require("next/server");
const { initialise, install } = require("./fixtures.cjs");
const assert = require("node:assert/strict");

// [journeys, seconds, virtual users, guest traffic]
const profiles = {
  smoke: [10, 5, 5],
  small: [100, 10, 10, true],
  medium: [1000, 15, 25, true],
  reel: [10000, 60, 50, true],
  baseline: [1000, 600, 12],
  buyers: [1000, 60, 50],
  sustained: [10000, 600, 50],
  burst: [100, 0, 100],
  recovery: [100, 10, 20],
};
const profile = process.argv[2] || "smoke";
if (!Object.hasOwn(profiles, profile)) throw Error("Choose " + Object.keys(profiles).join(", "));
const [count, seconds, vus, visitors = false] = profiles[profile];
const recovery = profile === "recovery";
const pgName = "affinote-test-" + randomUUID();
const k6Name = pgName + "-k6";
const docker = (...args) => execFileSync("docker", args, { encoding: "utf8" }).trim();
const host = "127.0.0.1";

async function run() {
  const password = randomUUID();
  const server = createServer();
  let pool,
    dbCreated = false,
    running = false;
  function stop() {
    // Only these uniquely named disposable test containers can be removed.
    if (running) {
      try {
        docker("rm", "-f", k6Name);
      } catch {}
    }
    if (dbCreated) {
      try {
        docker("rm", "-f", pgName);
      } catch {}
    }
  }
  for (const signal of ["SIGTERM", "SIGINT"])
    process.once(signal, () => {
      stop();
      process.exit(1);
    });
  try {
    docker(
      "run",
      "--rm",
      "-d",
      "--name",
      pgName,
      "--cpus=2",
      "--memory=1g",
      "--tmpfs",
      "/var/lib/postgresql/data:size=650m",
      "-p",
      host + "::5432",
      "-e",
      "POSTGRES_PASSWORD=" + password,
      "postgres:16-alpine",
    );
    dbCreated = true;
    const port = Number(docker("port", pgName, "5432/tcp").split(":").pop());
    assert.ok(port > 0 && port <= 65535);
    const options = {
      host,
      port,
      user: "postgres",
      database: "postgres",
      password,
      ssl: false,
      max: 20,
      connectionTimeoutMillis: 5000,
      statement_timeout: 5000,
    };
    // Never accept a caller-provided DB or HTTP target.
    const init = new Pool(options);
    try {
      for (let n = 0; ; n++) {
        try {
          await init.query("SELECT 1");
          break;
        } catch (err) {
          if (n === 60) throw err;
          await wait(250);
        }
      }
      await initialise(init, visitors, recovery ? count : 0);
    } finally {
      await init.end();
    }
    server.listen(0, host);
    await once(server, "listening");
    const origin = "http://" + host + ":" + server.address().port;
    pool = new Pool(options);
    const { context, metrics, setup, upload } = install(pool, origin);
    const login = await setup(recovery);
    const { checkoutPage } = require("../../lib/checkout/page.ts");
    const { getSessionUser } = require("../../lib/auth/session.ts");
    const { getAccountGifts } = require("../../lib/account-gifts.ts");
    const landing = readFileSync(".next/server/app/index.html");
    const routes = {};
    for (const path of [
      "auth/session",
      "paid-users",
      "get-price",
      "photos",
      "drafts",
      "create-instance",
      "razorpay/create-order",
      "razorpay/verify-order",
      "razorpay-webhook",
      "payment-status",
      "history",
    ]) {
      const route = require("../../app/api/" + path + "/route.ts");
      routes["/api/" + path] = route;
    }
    const media = require("../../app/api/media/[id]/route.ts").GET;
    const maintain = require("../../app/api/internal/checkout-maintenance/route.ts").POST;
    const timings = new Map();
    const report = async (path, req) => {
      if (path === "/fixture/login") return login();
      if (recovery && path === "/fixture/gifts") {
        const user = await getSessionUser(req.cookies.get("session_id")?.value);
        if (!user) return new Response(null, { status: 401 });
        return Response.json(await getAccountGifts(user));
      }
      if (recovery && (path === "/payment" || path === "/success")) {
        const searchParams = Promise.resolve(Object.fromEntries(req.nextUrl.searchParams));
        return Response.json(await checkoutPage({ searchParams }, path.slice(1)));
      }
      if (path.startsWith("/api/media/"))
        return media(req, { params: Promise.resolve({ id: path.split("/").pop() }) });
      const handler = routes[path]?.[req.method];
      if (!handler) return new Response(null, { status: 404 });
      const response = await handler(req);
      if (path === "/api/photos" && response.ok) upload(await response.clone().json());
      return response;
    };
    server.on("request", async (incoming, outgoing) => {
      const start = performance.now();
      try {
        if (incoming.url === "/") return outgoing.end(landing);
        const body = [];
        for await (const chunk of incoming) body.push(chunk);
        const req = new NextRequest(origin + incoming.url, {
          method: incoming.method,
          headers: { ...incoming.headers, origin },
          body: body.length ? Buffer.concat(body) : undefined,
        });
        const path = req.nextUrl.pathname;
        const response = await context.run(req, () => report(path, req));
        outgoing.writeHead(response.status, Object.fromEntries(response.headers));
        outgoing.end(Buffer.from(await response.arrayBuffer()));
        const name = req.method + " " + (path.startsWith("/api/media/") ? "/api/media" : path);
        if (!timings.has(name)) timings.set(name, []);
        timings.get(name).push(performance.now() - start);
      } catch (error) {
        console.error(error.message);
        outgoing.writeHead(500).end();
      }
    });
    const tick = () =>
      maintain(
        new NextRequest(origin + "/api/internal/checkout-maintenance", {
          method: "POST",
          headers: { authorization: "Bearer load-only" },
        }),
      ).then(async (res) => {
        const data = await res.json();
        assert.equal(res.status, 200);
        assert.equal(data.failed, 0);
        return data.deliveries;
      });
    console.log({ profile, count, seconds, vus, visitors });
    running = true;
    const child = spawn(
      "docker",
      [
        "run",
        "--rm",
        "-i",
        "--name",
        k6Name,
        "--network=host",
        "--memory=1g",
        "-e",
        "PORT=" + server.address().port,
        "-e",
        "COUNT=" + count,
        "-e",
        "SECONDS_LOAD=" + seconds,
        "-e",
        "VUS=" + vus,
        "-e",
        "VISITS=" + Number(visitors),
        "-e",
        "RECOVERY=" + Number(recovery),
        "grafana/k6:1.3.0",
        "run",
        "--quiet",
        "--no-usage-report",
        "-",
      ],
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    child.stdin.end(readFileSync("tests/load/scenario.js"));
    const ticks = [];
    const progress = setInterval(() => {
      if (!visitors && seconds > 60) ticks.push(tick().catch((error) => ({ error })));
      console.log("Progress", {
        orders: metrics.orders,
        promoted: metrics.promoted,
        queries: metrics.queries,
        waiting: pool.waitingCount,
        megabytes: Math.round(process.memoryUsage().rss / 1048576),
      });
    }, 60000);
    progress.unref();
    const [exit] = await once(child, "exit");
    clearInterval(progress);
    for (const result of await Promise.all(ticks)) {
      if (result.error) throw result.error;
    }
    running = false;
    for (const [route, times] of timings) {
      times.sort((a, b) => a - b);
      console.log(
        route,
        times.length,
        "p95 ms",
        times[Math.ceil(times.length * 0.95) - 1].toFixed(1),
      );
    }
    if (!visitors) {
      if (recovery) {
        // Fast-forward the two-minute reconciliation wait only in this isolated DB.
        const due = await pool.query(
          "UPDATE payment_attempts SET check_after=now() WHERE state='pending'",
        );
        assert.equal(due.rowCount, 10);
        for (let i = 0; i < 2; i++) ticks.push(Promise.resolve(await tick()));
        const restored =
          await pool.query(`SELECT 1 FROM template_instance g JOIN users u ON u.id=g.user_id
          WHERE g.legacy_guest AND g.paid AND g.linked_at IS NOT NULL AND g.email=u.email`);
        assert.equal(restored.rowCount, count);
        console.log("Legacy gifts linked", restored.rowCount, "missed callbacks", due.rowCount);
      }
      const {
        rows: [audit],
      } = await pool.query(`
        SELECT count(*)::int AS gifts, count(DISTINCT g.user_id)::int AS owners,
        count(DISTINCT g.payment_id)::int AS payments,
        count(*) FILTER (WHERE g.paid AND a.state='captured' AND a.order_id=g.razorpay_order_id
          AND u.email=g.email AND a.amount=12900)::int AS valid,
        (SELECT count(*)::int FROM payment_attempts WHERE NOT legacy) AS attempts,
        (SELECT count(*)::int FROM delivery_jobs) AS jobs,
        (SELECT count(*)::int FROM gift_drafts) AS drafts,
        (SELECT count(*)::int FROM capture_events WHERE result <> 'paid') AS conflicts
        FROM template_instance g LEFT JOIN payment_attempts a ON a.instance_id=g.id
        LEFT JOIN users u ON u.id=g.user_id WHERE NOT g.legacy_guest`);
      if (!ticks.length) await tick();
      const {
        rows: [remaining],
      } = await pool.query(
        "SELECT count(*)::int AS jobs FROM delivery_jobs WHERE delivered_at IS NULL",
      );
      assert.equal(remaining.jobs, audit.jobs - metrics.emails);
      console.log(
        "Audit",
        audit,
        "cron runs",
        ticks.length || 1,
        "simulated deliveries",
        metrics.emails,
        "backlog",
        remaining.jobs,
      );
      assert.deepEqual(audit, {
        gifts: count,
        owners: count,
        payments: count,
        valid: count,
        attempts: count,
        jobs: count,
        drafts: 0,
        conflicts: 0,
      });
      assert.equal(metrics.orders, count);
      assert.equal(metrics.promoted, count * 4);
    }
    console.log(metrics);
    assert.equal(exit, 0, "k6 failed or a threshold was missed");
  } finally {
    server.close();
    server.closeAllConnections();
    if (pool) await pool.end();
    stop();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
