import assert from "node:assert/strict";
import { test } from "node:test";
import { Templates } from "../../data/template.ts";
import { defaults, slug } from "../templates/christmas-together/schema.ts";
import { editedPanel } from "../templates/christmas-together/preview.ts";
import { groupFields, labelFor } from "./fields.ts";

test("editor groups expose each catalog input once in its original order", () => {
  for (const template of Templates.filter((item) => item.id !== slug)) {
    const groups = groupFields(template);
    assert.ok(groups.length, template.id);
    assert.deepEqual(
      groups.flatMap((group) => group.fields),
      template.fields,
    );
    assert.equal(
      new Set(groups.map((group) => group.title)).size,
      groups.length,
    );
    for (const field of template.fields) {
      assert.doesNotMatch(labelFor(field.name), /_/);
    }
  }
});

test("edits bring up the relevant Christmas message without changing the saved gift", () => {
  const draft = structuredClone(defaults);
  assert.equal(editedPanel(defaults, draft), undefined);
  draft.memories[1].title = "Our holiday";
  assert.deepEqual(editedPanel(defaults, draft), { kind: "memory", index: 1 });
  const update = structuredClone(draft);
  update.gifts[0].message = "For you";
  assert.deepEqual(editedPanel(draft, update), { kind: "gift", index: 0 });
  assert.equal(
    editedPanel(draft, { ...draft, signature: "Love" }).kind,
    "letter",
  );
  assert.equal(
    editedPanel(draft, { ...draft, ending: "Happy New Year" }).kind,
    "ending",
  );
  assert.equal(
    editedPanel(draft, { ...draft, gifts: draft.gifts.slice(1) }),
    undefined,
  );
});
