import assert from "node:assert/strict";
import { test } from "node:test";
import { configSchema, defaults, personalize, smallGifts } from "./schema.ts";
import { editedPanel } from "./preview.ts";
import { readProgress } from "./game/bridge.ts";

test("sample configuration and ImageKit memory photos round-trip", () => {
  const payload = structuredClone(defaults);
  payload.sender = "Taylor";
  payload.recipient = "Jamie";
  payload.memories[0].photo = "https://ik.imagekit.io/example/photo.webp";
  const config = configSchema.parse({
    ...JSON.parse(JSON.stringify(payload)),
    instanceId: "other",
    paid: true,
  });
  assert.deepEqual(config, payload);
  assert.equal(
    personalize("To [recipientName], from [senderName]", config),
    `To ${payload.recipient}, from ${payload.sender}`,
  );
});
test("small gifts are optional, validated and previewed on the correct present", () => {
  const draft = structuredClone(defaults);
  for (const gift of draft.gifts) delete gift.smallGift;
  const legacy = configSchema.parse(draft);
  assert.deepEqual(legacy, draft);
  for (const item of smallGifts) {
    draft.gifts[1].smallGift = item;
    const saved = configSchema.parse(JSON.parse(JSON.stringify(draft)));
    assert.deepEqual(saved, draft);
    assert.deepEqual(editedPanel(legacy, saved), { kind: "gift", index: 1 });
    assert.deepEqual(editedPanel(saved, legacy), { kind: "gift", index: 1 });
  }
  draft.gifts[1].smallGift = "unknown";
  assert.equal(configSchema.safeParse(draft).success, false);
});
test("legacy gift photos are discarded when loading saved configurations", () => {
  const legacy = structuredClone(defaults);
  legacy.gifts[1].photo = "https://ik.imagekit.io/example/photo.webp";
  const config = configSchema.parse(legacy);
  assert.equal(Object.hasOwn(config.gifts[1], "photo"), false);
});
test("Memory Lane keeps two photos without changing the gift limit", () => {
  assert.equal(defaults.memories.length, 2);

  for (const field of ["gifts", "memories"]) {
    const max = field === "gifts" ? 8 : 16;
    const valid = Array(max).fill(defaults[field][0]);
    const invalidEntries = [[], valid.concat(valid[0])];
    if (field === "memories") {
      invalidEntries.push([
        { ...valid[0], photo: "https://example.org/private" },
      ]);
    }

    for (const entries of invalidEntries) {
      assert.equal(
        configSchema.safeParse({ ...defaults, [field]: entries }).success,
        false,
      );
    }
    assert.equal(
      configSchema.safeParse({ ...defaults, [field]: valid }).success,
      true,
    );

    if (field === "memories") {
      assert.equal(
        configSchema.parse({ ...defaults, memories: valid }).memories.length,
        2,
      );
    }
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
