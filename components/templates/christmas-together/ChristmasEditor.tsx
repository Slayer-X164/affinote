"use client";

import { useState } from "react";
import Image from "next/image";
import { uploadImages } from "@/lib/uploadImages";
import { colors, configSchema, defaults, type Config } from "./schema";
import ChristmasGame from "./ChristmasGame";
import styles from "./editor.module.css";

type Props = {
  price: number;
  email: string;
  setEmail: (email: string) => void;
  busy: boolean;
  submit: (gift: Config) => Promise<void>;
};
type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  max?: number;
  rows?: number;
};
function Field({ label, value, onChange, max = 700, rows }: FieldProps) {
  const input = {
    value,
    maxLength: max,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(e.target.value),
  };
  return (
    <label>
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
    <label>
      {label}
      <select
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
export default function ChristmasEditor({
  price,
  email,
  setEmail,
  busy,
  submit,
}: Props) {
  const [draft, setDraft] = useState<Config>(defaults);
  const [preview, setPreview] = useState<Config | null>(null);
  const [uploading, setUploading] = useState("");
  const [error, setError] = useState("");
  function patch(update: Partial<Config>) {
    setDraft((prev) => ({ ...prev, ...update }));
    setError("");
  }
  function check(play: boolean) {
    const result = configSchema.safeParse(draft);
    if (!result.success) {
      const issue = result.error.issues[0];
      const path = issue.path
        .map((s) => (typeof s === "number" ? s + 1 : s))
        .join(" · ");
      setError("Please check " + path + " — " + issue.message);
      return;
    }
    setError("");
    if (play) setPreview(result.data);
    else void submit(result.data);
  }
  async function upload(group: "memories" | "gifts", i: number, file: File) {
    setUploading(group + i);
    setError("");
    try {
      const photo = await uploadImages(file, "temp", "christmas-" + group, i);
      setDraft((prev) => ({
        ...prev,
        [group]: prev[group].map((entry, j) =>
          j === i ? { ...entry, photo } : entry,
        ),
      }));
    } catch {
      setError(
        "Upload failed. Try a smaller image or wait a minute before uploading again.",
      );
    } finally {
      setUploading("");
    }
  }
  function photoField(group: "memories" | "gifts", i: number) {
    const src = draft[group][i].photo;
    return (
      <div className="flex items-center gap-3">
        {src && (
          <Image
            src={src}
            unoptimized
            width={88}
            height={68}
            className="rounded-lg object-cover h-17"
            alt={"Preview " + (i + 1)}
          />
        )}
        <label className="min-w-0 grow">
          {uploading === group + i
            ? "Uploading…"
            : group === "gifts"
              ? "Optional photo"
              : "Memory photo"}
          <input
            type="file"
            accept="image/*"
            disabled={!!uploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(group, i, file);
              e.target.value = "";
            }}
          />
        </label>
      </div>
    );
  }
  const { memories, gifts } = draft;
  function swap(i: number, j: number) {
    const next = memories.slice();
    [next[i], next[j]] = [next[j], next[i]];
    patch({ memories: next });
  }
  return (
    <main className={styles.editor}>
      <div className={styles.intro} inert={!!preview}>
        <Image
          priority
          src="/christmas-together/cover.png"
          width={840}
          height={520}
          alt="A couple in a snowy pixel village"
          className="w-full rounded-2xl"
        />
        <h1>A Christmas Together</h1>
        <p>
          Hide your photos and little surprises around a Christmas village for
          two. Use [recipientName] or [senderName] in a message to include a
          name.
        </p>
        <button
          type="button"
          onClick={() => check(true)}
          disabled={!!uploading || busy}
        >
          Play your preview
        </button>
      </div>
      <div className={styles.form} inert={!!preview}>
        <fieldset disabled={busy}>
          <details open>
            <summary>01 &nbsp; Your Christmas</summary>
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
            {(["first", "second"] as const).map((who, i) => {
              const person = draft[who];
              function update(change: Partial<typeof person>) {
                patch({ [who]: { ...person, ...change } });
              }
              return (
                <div className={styles.card} key={who}>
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
          </details>
          <details>
            <summary>02 &nbsp; Memory Lane · {memories.length}</summary>
            <p>
              Replace the illustrated postcards with your own photos, or keep
              them in your gift.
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
                <div key={i} className={styles.card}>
                  <h3>Memory {i + 1}</h3>
                  {photoField("memories", i)}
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
                  <label>
                    Date (optional)
                    <input
                      type="date"
                      value={item.date}
                      onChange={(e) => update({ date: e.target.value })}
                    />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      disabled={!!uploading || !i}
                      onClick={() => swap(i, i - 1)}
                    >
                      Move up
                    </button>
                    <button
                      disabled={!!uploading || i === memories.length - 1}
                      onClick={() => swap(i, i + 1)}
                    >
                      Move down
                    </button>
                    <button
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
            <button
              disabled={memories.length >= 16}
              onClick={() =>
                patch({
                  memories: [
                    ...memories,
                    { photo: "", title: "", description: "", date: "" },
                  ],
                })
              }
            >
              + Add memory
            </button>
          </details>
          <details>
            <summary>03 &nbsp; Frozen Pond</summary>
            <Field
              label="Message on the bench"
              value={draft.bench}
              rows={4}
              onChange={(bench) => patch({ bench })}
            />
          </details>
          <details>
            <summary>04 &nbsp; Wish Tree · {gifts.length} gifts</summary>
            <Field
              label="Your Christmas wish"
              value={draft.wish}
              rows={3}
              onChange={(wish) => patch({ wish })}
            />
            {gifts.map((item, i) => {
              function update(change: Partial<typeof item>) {
                patch({
                  gifts: gifts.map((g, j) =>
                    i === j ? { ...g, ...change } : g,
                  ),
                });
              }
              return (
                <div key={i} className={styles.card}>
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
                  <Choice
                    label="Wrapping color"
                    options={colors}
                    value={item.wrap}
                    change={(wrap) => update({ wrap })}
                  />
                  {photoField("gifts", i)}
                  {item.photo && (
                    <button
                      disabled={!!uploading}
                      onClick={() => update({ photo: "" })}
                    >
                      Remove photo
                    </button>
                  )}
                  <button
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
              disabled={gifts.length >= 8}
              onClick={() =>
                patch({
                  gifts: [
                    ...gifts,
                    { photo: "", title: "", message: "", wrap: "red" },
                  ],
                })
              }
            >
              + Add present
            </button>
          </details>
          <details>
            <summary>05 &nbsp; Christmas Night</summary>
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
          </details>
          <details>
            <summary>06 &nbsp; Game settings</summary>
            {(["music", "snow", "locked"] as const).map((field, i) => (
              <label className={styles.toggle} key={field}>
                <input
                  type="checkbox"
                  checked={draft[field]}
                  onChange={(e) => patch({ [field]: e.target.checked })}
                />
                {
                  [
                    "Play background music after the first tap",
                    "Snowfall",
                    "Find every memory and gift before the finale",
                  ][i]
                }
              </label>
            ))}
          </details>
          <label>
            Delivery email
            <input
              type="email"
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <div className="flex gap-3 flex-wrap">
            <button disabled={!!uploading} onClick={() => check(true)}>
              Play preview
            </button>
            <button
              disabled={!!uploading}
              className="grow"
              onClick={() => check(false)}
            >
              {busy ? "Creating gift…" : "Get shareable link · ₹" + price}
            </button>
          </div>
        </fieldset>
      </div>
      {error && (
        <button
          className={styles.error}
          role="alert"
          onClick={() => setError("")}
        >
          {error} ×
        </button>
      )}
      {preview && (
        <div className={styles.preview}>
          <button onClick={() => setPreview(null)}>← Back to editor</button>
          <ChristmasGame config={preview} />
        </div>
      )}
    </main>
  );
}
