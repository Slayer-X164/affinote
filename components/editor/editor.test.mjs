import assert from "node:assert/strict";
import { test } from "node:test";
import { Templates } from "../../data/template.ts";
import { defaults, slug } from "../templates/christmas-together/schema.ts";
import { editedPanel } from "../templates/christmas-together/preview.ts";
import { fieldError, groupFields, labelFor } from "./fields.ts";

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

test("Year Wrap has three standard photo slots and bounded, editable defaults", () => {
  const template = Templates.find((entry) => entry.id === "year-wrap");
  const fields = template.fields;
  assert.deepEqual(
    fields.filter((field) => field.type === "image").map((field) => field.name),
    ["lovePhoto", "portraitPhoto", "memoryPhoto"],
  );
  for (const field of fields.filter((entry) => entry.maxLength)) {
    assert.equal(fieldError(field, field.defaultValue ?? ""), undefined);
    assert.ok(fieldError(field, "x".repeat(field.maxLength + 1)));
  }
  const love = fields.find((entry) => entry.name === "lovePercentage");
  assert.equal(love.defaultValue, "2000");
  for (const input of ["0", "-20", "3.5", "12%", "10000"]) {
    assert.ok(fieldError(love, input));
  }
  assert.equal(fieldError(love, "9999"), undefined);
});

test("Year Wrap relationship is freeform text with a bounded length", () => {
  const field = Templates.find((template) => template.id === "year-wrap").fields.find(
    (item) => item.name === "relationship",
  );
  assert.equal(field.type, "text");
  assert.equal(field.options, undefined);
  for (const title of ["Partner", "Wife", "Husband", "Best friend", "Fiancé"])
    assert.equal(fieldError(field, title), undefined);
  assert.ok(fieldError(field, "x".repeat(field.maxLength + 1)));
});
