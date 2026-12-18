import assert from "node:assert/strict";
import { test } from "node:test";
import { configSchema, defaults, personalize } from "./schema.ts";
import { readProgress } from "./game/bridge.ts";

test("sample gift and ImageKit photos round-trip through the stored configuration", () => {
  const payload = structuredClone(defaults);
  payload.memories[0].photo = "https://ik.imagekit.io/example/photo.webp";
  payload.gifts[1].photo = payload.memories[0].photo;
  const config = configSchema.parse({
    ...JSON.parse(JSON.stringify(payload)),
    instanceId: "other",
    paid: true,
  });
  assert.deepEqual(config, payload);
  assert.equal(
    personalize("To [recipientName], from [senderName]", config),
    "To Alex, from Sam",
  );
});
test("only supported photo sources and reachable board and gift counts are accepted", () => {
  for (const field of ["gifts", "memories"]) {
    const max = field === "gifts" ? 8 : 16;
    const valid = Array(max).fill(defaults[field][0]);
    for (const entries of [
      [],
      valid.concat(valid[0]),
      [{ ...valid[0], photo: "https://example.org/private" }],
    ]) {
      assert.equal(
        configSchema.safeParse({ ...defaults, [field]: entries }).success,
        false,
      );
    }
    assert.equal(
      configSchema.safeParse({ ...defaults, [field]: valid }).success,
      true,
    );
  }
});
test("saves are isolated and invalid progress cannot inflate the discovery count", () => {
  const saved = {
    visited: ["Lantern Lane", "Unknown"],
    gifts: [1, 1, 9],
    memories: [0, -1, 100],
    wish: "Snow",
    completed: false,
  };
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem(key) {
        if (key === "blocked") throw Error("Storage blocked");
        return key === "first" ? JSON.stringify(saved) : "bad json";
      },
    },
  });
  try {
    const first = readProgress("first", defaults);
    assert.deepEqual(first, {
      ...saved,
      visited: ["Lantern Lane"],
      memories: [0],
      gifts: [1],
    });
    for (const key of ["second", "blocked", null]) {
      const fresh = readProgress(key, defaults);
      assert.equal(fresh.wish, "");
      assert.deepEqual(fresh.visited, []);
    }
  } finally {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else delete globalThis.localStorage;
  }
});
