"use client";

import { useState } from "react";
import FieldGroup, {
  inputClasses,
  labelClasses,
} from "@/components/editor/FieldGroup";
import PhotoField from "@/components/editor/PhotoField";
import { useLocalPhotos } from "@/lib/uploadImages";
import toast from "react-hot-toast";
import EditorLayout from "@/components/editor/EditorLayout";
import type { Template } from "@/components/editor/fields";
import GiftArt, { giftNames } from "./GiftArt";
import { colors, defaults, smallGifts, type Config } from "./schema";

const editButton =
  "cursor-pointer rounded-[10px] bg-[#fce6ef] transition-colors hover:bg-[#f9d2e1] px-[13px] py-[9px] text-[14px] font-[550] text-[#981638]";
type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  max?: number;
  rows?: number;
};
function Field({ label, value, onChange, max = 700, rows }: FieldProps) {
  const input = {
    className: inputClasses,
    value,
    maxLength: max,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(e.target.value),
  };
  return (
    <label className={labelClasses}>
      {label}
      {rows ? <textarea {...input} rows={rows} /> : <input {...input} />}
    </label>
  );
}
function Choice<T extends string>({
  label,
  value,
  options,
  change,
}: {
  label: string;
  value: T;
  options: readonly T[];
  change: (v: T) => void;
}) {
  return (
    <label className={labelClasses}>
      {label}
      <select
        className={`${inputClasses} px-1.5! capitalize`}
        value={value}
        onChange={(e) => {
          const option = options.find((v) => v === e.target.value);
          if (option) change(option);
        }}
      >
        {options.map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>
    </label>
  );
}
export default function ChristmasEditor({ template }: { template: Template }) {
  const { prepare } = useLocalPhotos();
  const [draft, setDraft] = useState<Config>(defaults);
  const [uploading, setUploading] = useState("");
  function patch(update: Partial<Config>) {
    setDraft((prev) => ({ ...prev, ...update }));
  }
  async function upload(i: number, file: File) {
    setUploading("memories" + i);
    try {
      const photo = await prepare(file);
      setDraft((prev) => ({
        ...prev,
        memories: prev.memories.map((entry, j) =>
          j === i ? { ...entry, photo } : entry,
        ),
      }));
    } catch {
      toast.error("Couldn’t prepare this photo. Try a smaller image.");
    } finally {
      setUploading("");
    }
  }
  function photoField(i: number) {
    return (
      <PhotoField
        label="Memory photo"
        src={draft.memories[i].photo}
        uploading={uploading === "memories" + i}
        disabled={!!uploading}
        onUpload={(file) => void upload(i, file)}
      />
    );
  }
  const { memories, gifts } = draft;
  function swap(i: number, j: number) {
    const next = memories.slice();
    [next[i], next[j]] = [next[j], next[i]];
    patch({ memories: next });
  }
  return (
    <EditorLayout
      restoreDraft={(data) => setDraft(data as Config)}
      template={template}
      draft={draft}
      uploading={!!uploading}
    >
      <FieldGroup
        open
        fields="sender recipient title welcome"
        title="Welcome screen"
      >
        <div className="mb-4 grid grid-cols-2 gap-3.5">
          <Field
            label="From"
            value={draft.sender}
            max={32}
            onChange={(sender) => patch({ sender })}
          />
          <Field
            label="For"
            value={draft.recipient}
            max={32}
            onChange={(recipient) => patch({ recipient })}
          />
        </div>
        <Field
          label="Game title"
          value={draft.title}
          max={55}
          onChange={(title) => patch({ title })}
        />
        <Field
          label="Welcome message"
          rows={3}
          value={draft.welcome}
          max={450}
          onChange={(welcome) => patch({ welcome })}
        />
        <p className="mt-2.5 text-[13px] leading-[1.55] text-[#795664] first-of-type:group-has-[summary+p]:mt-0">
          Use [recipientName] or [senderName] in any message to include the set
          names automatically, like [recipientName] will become Sarah.
        </p>
      </FieldGroup>
      <FieldGroup fields="first second" title="Your characters">
        {(["first", "second"] as const).map((who, i) => {
          const person = draft[who];
          function update(change: Partial<typeof person>) {
            patch({ [who]: { ...person, ...change } });
          }
          return (
            <div
              className="my-5 border-t border-[#f5ccd7] pt-[18px] [&>h3]:mb-3 [&>h3]:font-semibold [&>label]:mt-4 [&>button]:mt-2.5 [&>button]:mr-1.5"
              key={who}
            >
              <h3>{i ? "Right" : "Left"} character</h3>
              <div className="grid grid-cols-3 gap-2">
                <Choice
                  label="Hair"
                  value={person.hair}
                  options={["waves", "buns", "crop"] as const}
                  change={(hair) => update({ hair })}
                />
                <Choice
                  label="Skin"
                  value={person.tone}
                  options={["peach", "honey", "cocoa"] as const}
                  change={(tone) => update({ tone })}
                />
                <Choice
                  label="Coat"
                  value={person.coat}
                  options={colors}
                  change={(coat) => update({ coat })}
                />
              </div>
            </div>
          );
        })}
      </FieldGroup>
      <FieldGroup fields="memories" title="Memory Lane" count={memories.length}>
        <p className="mt-2.5 text-[13px] leading-[1.55] text-[#795664] first-of-type:group-has-[summary+p]:mt-0">
          Replace the illustrated postcards with your own photos.
        </p>
        {memories.map((item, i) => {
          function update(change: Partial<typeof item>) {
            patch({
              memories: memories.map((m, j) =>
                i === j ? { ...m, ...change } : m,
              ),
            });
          }
          return (
            <div
              key={i}
              className="my-5 border-t border-[#f5ccd7] pt-[18px] [&>h3]:mb-3 [&>h3]:font-semibold [&>label]:mt-4 [&>button]:mt-2.5 [&>button]:mr-1.5"
            >
              <h3>Memory {i + 1}</h3>
              {photoField(i)}
              <Field
                label="Title"
                value={item.title}
                max={70}
                onChange={(title) => update({ title })}
              />
              <Field
                label="Description"
                value={item.description}
                rows={3}
                onChange={(description) => update({ description })}
              />
              <label className={labelClasses}>
                Date (optional)
                <input
                  className={inputClasses}
                  type="date"
                  value={item.date}
                  onChange={(e) => update({ date: e.target.value })}
                />
              </label>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  className={editButton}
                  disabled={!!uploading || !i}
                  onClick={() => swap(i, i - 1)}
                >
                  Move up
                </button>
                <button
                  className={editButton}
                  disabled={!!uploading || i === memories.length - 1}
                  onClick={() => swap(i, i + 1)}
                >
                  Move down
                </button>
                <button
                  className={editButton}
                  disabled={!!uploading || memories.length === 1}
                  onClick={() =>
                    patch({ memories: memories.filter((_, j) => i !== j) })
                  }
                >
                  Remove
                </button>
              </div>
            </div>
          );
        })}
      </FieldGroup>
      <FieldGroup fields="bench" title="Frozen Pond">
        <Field
          label="Message on the bench"
          value={draft.bench}
          rows={4}
          onChange={(bench) => patch({ bench })}
        />
      </FieldGroup>
      <FieldGroup fields="wish gifts" title="Wish Tree" count={gifts.length}>
        <Field
          label="Your Christmas wish"
          value={draft.wish}
          rows={3}
          onChange={(wish) => patch({ wish })}
        />
        {gifts.map((item, i) => {
          function update(change: Partial<typeof item>) {
            patch({
              gifts: gifts.map((g, j) => (i === j ? { ...g, ...change } : g)),
            });
          }
          return (
            <div
              key={i}
              className="my-5 border-t border-[#f5ccd7] pt-[18px] [&>h3]:mb-3 [&>h3]:font-semibold [&>label]:mt-4 [&>button]:mt-2.5 [&>button]:mr-1.5"
            >
              <h3>Present {i + 1}</h3>
              <Field
                label="Gift title"
                value={item.title}
                max={70}
                onChange={(title) => update({ title })}
              />
              <Field
                label="Message, promise or coupon"
                value={item.message}
                rows={3}
                onChange={(message) => update({ message })}
              />
              <fieldset className="mt-4 min-w-0">
                <legend className="w-full">
                  <span className="flex flex-wrap items-center justify-between gap-x-2">
                    <span className={labelClasses}>Small gift (optional)</span>
                    {item.smallGift && (
                      <span className="text-[13px] text-[#981638]">
                        {giftNames[item.smallGift]}
                      </span>
                    )}
                  </span>
                </legend>
                <div className="mt-[7px] grid grid-cols-6 gap-1.5 max-[355px]:grid-cols-3">
                  {[undefined, ...smallGifts].map((choice) => (
                    <label
                      key={choice ?? "none"}
                      title={choice ? giftNames[choice] : "None"}
                      className="grid h-14 cursor-pointer place-items-center rounded-[11px] border border-[#efb8cb] bg-[#fffafb] text-xs font-medium hover:border-[#da8da9] has-checked:border-[#b8446b] has-checked:bg-[#fce6ef] has-checked:ring-1 has-checked:ring-[#b8446b] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#981638]"
                    >
                      <input
                        type="radio"
                        name={`small-gift-${i}`}
                        value={choice ?? ""}
                        className="sr-only"
                        checked={item.smallGift === choice}
                        onChange={() => update({ smallGift: choice })}
                      />
                      {choice ? (
                        <GiftArt item={choice} className="size-9" />
                      ) : (
                        "None"
                      )}
                    </label>
                  ))}
                </div>
              </fieldset>
              <Choice
                label="Wrapping color"
                options={colors}
                value={item.wrap}
                change={(wrap) => update({ wrap })}
              />
              <button
                className={editButton}
                disabled={!!uploading || gifts.length === 1}
                onClick={() =>
                  patch({ gifts: gifts.filter((_, j) => i !== j) })
                }
              >
                Remove gift
              </button>
            </div>
          );
        })}
        <button
          className={editButton}
          disabled={gifts.length >= 8}
          onClick={() =>
            patch({
              gifts: [...gifts, { title: "", message: "", wrap: "red" }],
            })
          }
        >
          + Add present
        </button>
      </FieldGroup>
      <FieldGroup
        fields="letter celebration signature ending"
        title="The letter &amp; finale"
      >
        <Field
          label="Celebration message after the letter"
          value={draft.celebration}
          rows={2}
          max={150}
          onChange={(celebration) => patch({ celebration })}
        />
        <Field
          label="Your letter"
          value={draft.letter}
          rows={10}
          max={5000}
          onChange={(letter) => patch({ letter })}
        />
        <Field
          label="Signature (optional)"
          value={draft.signature}
          max={80}
          onChange={(signature) => patch({ signature })}
        />
        <Field
          label="After the letter"
          value={draft.ending}
          rows={3}
          max={500}
          onChange={(ending) => patch({ ending })}
        />
      </FieldGroup>
    </EditorLayout>
  );
}
