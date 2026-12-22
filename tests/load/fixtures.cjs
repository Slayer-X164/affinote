/* eslint-disable @typescript-eslint/no-require-imports -- inject local adapters before loading the route handlers */
const { readFileSync } = require("node:fs");
const { AsyncLocalStorage } = require("node:async_hooks");
const { randomUUID } = require("node:crypto");
const { setTimeout: wait } = require("node:timers/promises");
const { drizzle } = require("drizzle-orm/node-postgres");
const assert = require("node:assert/strict");

async function initialise(pool, visits, legacyBuyers) {
  await pool.query(`
    CREATE ROLE anon; CREATE ROLE authenticated;
    CREATE TABLE users (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),email text UNIQUE,name text,avatar text,created_at timestamptz DEFAULT now(),role text,updated_at timestamptz,deleted_at timestamptz);
    CREATE TABLE auth_identities(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid REFERENCES users,provider text,provider_user_id text,created_at timestamptz,last_login_at timestamptz,UNIQUE(provider,provider_user_id));
    CREATE INDEX auth_user ON auth_identities(user_id);
    CREATE TABLE sessions(id text PRIMARY KEY,user_id uuid REFERENCES users,created_at timestamptz,expires_at timestamptz);
    CREATE INDEX session_expiry ON sessions(expires_at);
    CREATE TABLE templates (template_id text PRIMARY KEY,price numeric,st_price integer,is_free boolean);
    INSERT INTO templates VALUES('christmas-together',129);
    CREATE TABLE template_instance(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),template_id text NOT NULL,data jsonb,paid boolean NOT NULL DEFAULT false,
      created_at timestamp DEFAULT now(),visitor_id text,payment_id text,razorpay_order_id text,email text);
  `);
  if (legacyBuyers) {
    await pool.query(
      `INSERT INTO template_instance(template_id,paid,payment_id,razorpay_order_id,email)
      SELECT 'christmas-together',true,'pay_old'||n,'order_old'||n,'buyer'||n||'@example.invalid'
      FROM generate_series(1,$1::int) n`,
      [legacyBuyers],
    );
  }
  for (const name of ["template-instance-owner", "checkout", "finalize-checkout", "admin"]) {
    await pool.query(readFileSync("db/sql/" + name + ".sql", "utf8"));
  }
  if (visits) {
    await pool.query(`INSERT INTO template_instance(template_id,paid,payment_id)
      SELECT 'christmas-together',true,'pay_'||n FROM generate_series(1,10000) n`);
    await pool.query("ANALYZE template_instance");
  }
}

// These overrides exist only in the load test process. There is no staging
// URL option and all external fetches are intercepted, including unexpected ones.
function install(pool, origin) {
  const context = new AsyncLocalStorage();
  const db = drizzle(pool, { schema: require("../../db/schema") });
  const metrics = {
    queries: 0,
    transactionCommands: 0,
    databaseCalls: 0,
    maxBusy: 0,
    maxQueue: 0,
    emails: 0,
    grants: 0,
    staged: 0,
    promoted: 0,
    orders: 0,
    paymentReads: 0,
    storageCalls: 0,
  };
  const objects = new Map();
  const payments = new Map();
  const image = readFileSync("public/landing/gifts/envolope-letter.webp");
  const thumb = Buffer.from(
    "UklGRmIAAABXRUJQVlA4IFYAAACwBQCdASp+AFEAPm02mUmkIqKhIKgAgA2JaQoWtsAAAnvcReWAa6m9xF5YBrqb3EXlgGuptgAA/vYZ//1tJmhTIf//tLP/qWf/Us/xhJUPAccAAAAAAA==",
    "base64",
  );
  Object.assign(process.env, {
    DATABASE_URL: "postgresql://disabled:disabled@127.0.0.1:1/disabled",
    NEXT_PUBLIC_BASE_URL: origin,
    CHECKOUT_DELIVERY_EMAILS: "true",
    CHECKOUT_PAUSED: "false",
    CHECKOUT_CRON_SECRET: "load-only",
    RAZORPAY_KEY_ID: "test",
    RAZORPAY_KEY_SECRET: "test",
    RAZORPAY_WEBHOOK_SECRET: "webhook",
    R2_ACCOUNT_ID: "a".repeat(32),
    R2_BUCKET: "photos-test",
    R2_ACCESS_KEY_ID: "test",
    R2_SECRET_ACCESS_KEY: "test",
  });
  function mock(module, exports) {
    const filename = require.resolve(module);
    require.cache[filename] = { filename, id: filename, loaded: true, exports };
  }
  pool.on("connect", (client) => {
    const query = client.query.bind(client);
    client.query = (...args) => {
      metrics.queries++;
      if (/^\s*(begin|commit|rollback|savepoint|release)\b/i.test(args[0].text || args[0]))
        metrics.transactionCommands++;
      return query(...args);
    };
  });
  pool.on("acquire", () => {
    metrics.maxBusy = Math.max(metrics.maxBusy, pool.totalCount - pool.idleCount);
    metrics.maxQueue = Math.max(metrics.maxQueue, pool.waitingCount);
  });
  mock("../../db/index.ts", {
    withDb: async (run) => {
      metrics.databaseCalls++;
      return run(db);
    },
  });
  mock("next/headers", { cookies: async () => context.getStore().cookies });
  // The isolated server only exercises page data for an authenticated buyer.
  mock("next/navigation", {
    notFound: () => assert.fail("Unexpected page 404"),
    redirect: () => assert.fail("Unexpected page redirect"),
  });
  const cache = new Map();
  mock("../../lib/ratelimit.ts", {
    redis: {
      async get(key) {
        const entry = cache.get(key);
        return entry && entry.until > Date.now() ? entry.value : null;
      },
      async set(key, value, { ex, nx }) {
        if (nx && cache.get(key)?.until > Date.now()) return null;
        cache.set(key, { value, until: Date.now() + ex * 1000 });
        return "OK";
      },
    },
    clientIp: () => "127.0.0.1",
    allowCheckout: async () => true,
    publicLimiter: { limit: async () => ({ success: true }) },
  });
  mock("../../lib/sendLinkViaEmail.ts", {
    sendTemplateEmail: async () => {
      metrics.emails++;
    },
  });

  global.fetch = async (req, options) => {
    const url = new URL(req.url || req);
    if (url.hostname === "api.razorpay.com") {
      await wait(35);
      if (url.pathname === "/v1/orders" && options.method === "POST") {
        const data = JSON.parse(options.body);
        const id = "order_" + ++metrics.orders;
        payments.set("pay_" + metrics.orders, {
          id: "pay_" + metrics.orders,
          order_id: id,
          amount: data.amount,
          currency: data.currency,
          captured: true,
          status: "captured",
        });
        return Response.json({ ...data, id, status: "created" });
      }
      const id = url.pathname.split("/")[3];
      metrics.paymentReads++;
      if (url.pathname.endsWith("/payments"))
        return Response.json({ items: [payments.get(id.replace("order_", "pay_"))] });
      if (payments.has(id)) return Response.json(payments.get(id));
    }
    assert.equal(url.hostname, "a".repeat(32) + ".r2.cloudflarestorage.com");
    metrics.storageCalls++;
    await wait(5);
    const object = objects.get(url.pathname);
    const payload = url.pathname.endsWith(".thumb.webp") ? thumb : image;
    if (req.method === "PUT") {
      assert.match(url.pathname, /^\/photos-test\/photos\//);
      if (object) return new Response(null, { status: 412 });
      const bytes = Buffer.from(await req.arrayBuffer());
      assert.deepEqual(bytes, payload);
      objects.set(url.pathname, {
        "x-amz-meta-owner": req.headers.get("x-amz-meta-owner"),
        "x-amz-meta-template": req.headers.get("x-amz-meta-template"),
      });
      metrics.promoted++;
      return new Response(null);
    }
    if (!object) return new Response(null, { status: 404 });
    return new Response(req.method === "HEAD" ? null : payload, {
      headers: {
        ...object,
        "content-type": "image/webp",
        "content-length": String(payload.length),
      },
    });
  };
  const { createLoginSession, sessionId } = require("../../lib/auth/session.ts");
  const { defaults } = require("../../components/templates/christmas-together/schema.ts");
  async function login(email = randomUUID() + "@example.invalid", hostedDomain) {
    return (
      await createLoginSession({ provider: "google", providerUserId: email, email, hostedDomain })
    ).token;
  }
  async function setup(recovery) {
    const stranger = await login();
    const expired = await login();
    await pool.query("UPDATE sessions SET expires_at = now() - interval '1 minute' WHERE id=$1", [
      sessionId(expired),
    ]);
    const legacy = recovery
      ? (await pool.query("SELECT id,email FROM template_instance WHERE legacy_guest")).rows
      : [];
    metrics.queries = metrics.transactionCommands = metrics.databaseCalls = 0;
    return async () => {
      const previous = legacy.pop();
      return Response.json({
        token: await login(previous?.email, previous && "example.invalid"),
        legacyId: previous?.id,
        stranger,
        expired,
        template: defaults,
        checkoutKey: randomUUID(),
        bytes: image.length,
        thumbBytes: thumb.length,
      });
    };
  }
  function upload(grant) {
    for (const target of [grant.upload, grant.thumbnail]) {
      const url = new URL(target);
      assert.match(url.pathname, /^\/photos-test\/staging\//);
      assert.ok(url.searchParams.has("X-Amz-Signature"));
      objects.set(url.pathname, {});
      metrics.staged++;
    }
    metrics.grants++;
  }
  return { context, metrics, setup, upload };
}
module.exports = { initialise, install };
