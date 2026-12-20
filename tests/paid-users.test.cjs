/* eslint-disable @typescript-eslint/no-require-imports -- Install isolated test doubles before loading the route. */
// node --conditions=react-server --require tsx/cjs tests/paid-users.test.cjs
const { test } = require("node:test");
const assert = require("node:assert/strict");

function mock(path, exports) {
  const filename = require.resolve(path);
  require.cache[filename] = { filename, id: filename, loaded: true, exports };
}

test("paid total is shared across visitors, expires and respects the rate limit", async () => {
  let allowed = true;
  let available = true;
  let now = 0;
  let databaseTotal = 0;
  let reads = 0;
  const cache = new Map();
  mock("../lib/ratelimit.ts", {
    clientIp: () => "127.0.0.1",
    publicLimiter: { limit: async () => ({ success: allowed }) },
    redis: {
      async get(key) {
        if (!available) throw Error("Cache read unavailable");
        const entry = cache.get(key);
        return entry?.until > now ? entry.value : null;
      },
      async set(key, value, { ex, nx }) {
        if (!available) throw Error("Cache write unavailable");
        if (nx && cache.get(key)?.until > now) return null;
        cache.set(key, { value, until: now + ex });
        return "OK";
      },
    },
  });
  mock("../db/index.ts", {
    withDb: (run) =>
      run({
        async execute() {
          reads++;
          return { rows: [{ count: databaseTotal }] };
        },
      }),
  });

  const { GET } = require("../app/api/paid-users/route.ts");
  const request = () =>
    GET(new Request("https://example.invalid/api/paid-users"));
  const count = async () => {
    const response = await request();
    assert.equal(response.status, 200);
    return (await response.json()).count;
  };

  assert.equal(await count(), 0);
  databaseTotal = 42;
  now = 299;
  assert.equal(await count(), 0);
  assert.equal(reads, 1);

  now = 301;
  const burst = await Promise.all(Array.from({ length: 12 }, count));
  assert.deepEqual(burst, Array(12).fill(42));
  assert.equal(reads, 2);

  allowed = false;
  assert.equal((await request()).status, 429);
  assert.equal(reads, 2);

  allowed = true;
  available = false;
  databaseTotal = 43;
  assert.equal(await count(), 43);
  assert.equal(reads, 3);
});
