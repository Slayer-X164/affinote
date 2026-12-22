"use client";
import { useState, type ReactNode } from "react";
import { toast } from "react-hot-toast";
import Image from "next/image";
import Link from "next/link";
import {
  Save,
  Store,
  SlidersHorizontal,
  Upload,
  ArrowUpRight,
  Send,
  Pencil,
  History,
} from "lucide-react";
import { useData, useSave, Tabs, Heading, Modal } from "./common";
import type {
  Preferences,
  EditorData,
  Settings as Config,
  Content,
} from "@/lib/admin/model";

function Toggle({
  value,
  set,
  label,
  help,
  disabled = false,
}: {
  value: boolean;
  set: (b: boolean) => void;
  label: string;
  help?: string;
  disabled?: boolean;
}) {
  return (
    <label className="between toggle">
      <span>
        {label}
        <small>{help}</small>
      </span>
      <input
        className="switch"
        type="checkbox"
        checked={value}
        disabled={disabled}
        onChange={(e) => set(e.target.checked)}
      />
    </label>
  );
}

export function Settings() {
  const { data, fallback } = useData<Preferences>("settings");
  return data ? (
    <PreferencesForm data={data} />
  ) : (
    <>
      <Heading
        title="Settings"
        sub="Manage your store and checkout preferences."
      />
      {fallback}
    </>
  );
}
function PreferencesForm({ data }: { data: Preferences }) {
  const [tab, set] = useState("General"),
    [s, change] = useState(data.settings);
  const { busy, save } = useSave();
  const update = (patch: Partial<Config>) =>
    change((previous) => ({ ...previous, ...patch }));
  const [readingLogo, setReadingLogo] = useState(false);
  const paused = data.paused || !s.orders || s.maintenance;
  const controls = (
    <section className="panel">
      <h2>
        <SlidersHorizontal /> Store controls
      </h2>
      <Toggle
        value={!data.paused && s.orders}
        disabled={data.paused}
        set={(orders) => update({ orders })}
        label="Accept orders"
        help={
          data.paused
            ? "Paused by server configuration."
            : "Allow customers to pay for gifts."
        }
      />
      <Toggle
        value={!data.noMail && s.delivery}
        disabled={data.noMail}
        set={(delivery) => update({ delivery })}
        label="Email gift links"
        help={
          data.noMail
            ? "Disabled by server configuration."
            : "Send a link after payment on new orders."
        }
      />
      <Toggle
        value={s.maintenance}
        set={(maintenance) => update({ maintenance })}
        label="Maintenance mode"
        help="Hide the storefront and pause new orders."
      />
    </section>
  );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save("settings", s, () => {}, "Settings saved");
      }}
    >
      <Heading
        title="Settings"
        sub="Manage your store and checkout preferences."
      >
        <button className="btn primary" disabled={busy || readingLogo}>
          <Save />
          Save changes
        </button>
      </Heading>
      <div className="tabs">
        <Tabs
          labels={["General", "Payments", "Notifications", "Admin access"]}
          active={tab}
          onChange={set}
        />
      </div>
      {tab === "General" ? (
        <div className="split">
          <section className="panel stack">
            <h2>
              <Store /> Store details
            </h2>
            <div className="line logo-change">
              <Image
                unoptimized
                width={124}
                height={124}
                src={s.logo || "/updated-logos/affinote-logo-transparent.svg"}
                alt="Store logo"
              />
              <div>
                <h3>Store logo</h3>
                <label className="btn">
                  <Upload />
                  Change logo
                  <input
                    className="sr-only"
                    type="file"
                    disabled={busy || readingLogo}
                    accept="image/png,image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (
                        file.size > 220000 ||
                        !["image/png", "image/webp"].includes(file.type)
                      )
                        return toast.error(
                          "Choose a PNG or WebP up to 220 KB.",
                        );
                      const reader = new FileReader();
                      setReadingLogo(true);
                      reader.onload = () =>
                        update({ logo: String(reader.result) });
                      reader.onerror = () =>
                        toast.error("Could not read the logo.");
                      reader.onloadend = () => setReadingLogo(false);
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
                <small>PNG or WebP, up to 220 KB</small>
                {s.logo && (
                  <button
                    type="button"
                    disabled={busy || readingLogo}
                    className="accent"
                    onClick={() => update({ logo: "" })}
                  >
                    Reset logo
                  </button>
                )}
              </div>
            </div>
            <label>
              Store name
              <input
                required
                maxLength={45}
                value={s.name}
                onChange={(e) => update({ name: e.target.value })}
              />
            </label>
            <label>
              Support email
              <input
                required
                type="email"
                maxLength={254}
                value={s.support}
                onChange={(e) => update({ support: e.target.value })}
              />
            </label>
            <label>
              Currency
              <input readOnly value="Indian Rupee (₹)" />
            </label>
            <label>
              Time zone
              <input readOnly value="Asia/Kolkata (IST)" />
            </label>
          </section>
          <div className="stack">
            {controls}
            <section className="panel stall">
              <div>
                <h3>
                  <i
                    className="dot"
                    style={{ background: paused ? "orange" : undefined }}
                  />
                  Checkout is {paused ? "paused" : "live"}
                </h3>
                <p>
                  {paused
                    ? "New orders are paused."
                    : "Customers can place orders."}
                </p>
                <Link className="btn" href="/" target="_blank">
                  View store <ArrowUpRight />
                </Link>
              </div>
              <div className="mascot shop" />
            </section>
          </div>
        </div>
      ) : tab === "Payments" ? (
        <div className="split">
          {controls}
          <section className="panel stack">
            <h2>Razorpay</h2>
            <p>
              Payments are processed in INR. Pausing checkout leaves existing
              payments and gift links intact.
            </p>
            <Link className="accent" href="/admin/orders">
              Review orders →
            </Link>
          </section>
        </div>
      ) : tab === "Notifications" ? (
        <section className="panel">
          <h2>Notifications</h2>
          <Toggle
            value={s.alerts}
            set={(alerts) => update({ alerts })}
            label="Admin error indicator"
            help="Show recent errors on the notification bell."
          />
          <Toggle
            value={!data.noMail && s.delivery}
            disabled={data.noMail}
            set={(delivery) => update({ delivery })}
            label="Email gift links"
          />
        </section>
      ) : (
        <section className="panel stack">
          <h2>Admin access</h2>
          <p>
            Only active accounts with the ADMIN database role can open this
            panel. Manage roles directly in Supabase.
          </p>
          {data.admins.map((email) => (
            <strong key={email}>{email}</strong>
          ))}
        </section>
      )}
    </form>
  );
}
export function ContentEditor() {
  const { data, fallback, refresh } = useData<EditorData>("content-editor");
  return data ? (
    <Editor data={data} refresh={refresh} />
  ) : (
    <>
      <Heading
        title="Content Editor"
        sub="Edit your homepage, save a draft or publish changes."
      />
      {fallback}
    </>
  );
}
function Editor({ data, refresh }: { data: EditorData; refresh: () => void }) {
  const [c, change] = useState(() => ({
      ...data.content,
      featured: data.content.featured.filter((id) =>
        data.products.some((t) => t.id === id),
      ),
    })),
    [tab, set] = useState("Hero"),
    [historyOpen, setHistoryOpen] = useState(false);
  const { busy, save } = useSave();
  function update(patch: Partial<Content>) {
    change({ ...c, ...patch });
  }
  const dirty = JSON.stringify(data.content) !== JSON.stringify(c);
  const status = dirty
    ? "Unsaved changes"
    : (data.history[0]?.action ?? "Current homepage");
  function commit(publish: boolean) {
    const missing = [
      ["Headline", c.headline],
      ["Subtitle", c.subtitle],
      ["Button text", c.button],
      ["Review heading", c.reviewTitle],
      ["Footer message", c.footer],
    ].find(([, value]) => !value.trim());
    if (missing) return toast.error(missing[0] + " is required.");
    void save(
      "content-editor",
      { content: c, publish },
      refresh,
      publish ? "Homepage published" : "Draft saved",
    );
  }
  let fields: ReactNode;
  switch (tab) {
    case "Hero":
      fields = (
        <>
          <label>
            Headline
            <textarea
              rows={2}
              maxLength={110}
              value={c.headline}
              onChange={(e) => update({ headline: e.target.value })}
            />
          </label>
          <label>
            Subtitle
            <textarea
              rows={3}
              maxLength={240}
              value={c.subtitle}
              onChange={(e) => update({ subtitle: e.target.value })}
            />
          </label>
          <label>
            Button text
            <input
              maxLength={40}
              value={c.button}
              onChange={(e) => update({ button: e.target.value })}
            />
          </label>
          <label>
            Button link
            <select
              value={c.link}
              onChange={(e) =>
                update({ link: e.target.value as Content["link"] })
              }
            >
              <option>#explore</option>
              <option>#contact</option>
            </select>
          </label>
        </>
      );
      break;
    case "Announcement":
      fields = (
        <label>
          Announcement bar
          <textarea
            rows={4}
            maxLength={180}
            value={c.announcement}
            onChange={(e) => update({ announcement: e.target.value })}
          />
          <small>Leave blank to hide.</small>
        </label>
      );
      break;
    case "Featured gifts":
      fields = (
        <>
          <small>
            Select up to three published templates in display order.
          </small>
          {data.products
            .filter((t) => t.published || c.featured.includes(t.id))
            .map((t) => (
              <Toggle
                key={t.id}
                label={t.title}
                help={
                  !t.published
                    ? "Hidden until this template is published."
                    : undefined
                }
                value={c.featured.includes(t.id)}
                disabled={!c.featured.includes(t.id) && c.featured.length >= 3}
                set={(on) =>
                  update({
                    featured: on
                      ? [...c.featured, t.id]
                      : c.featured.filter((i) => i !== t.id),
                  })
                }
              />
            ))}
        </>
      );
      break;
    case "Reviews":
      fields = (
        <>
          <Toggle
            label="Show reviews"
            value={c.reviews}
            set={(reviews) => update({ reviews })}
          />
          <label>
            Review heading
            <input
              maxLength={60}
              value={c.reviewTitle}
              onChange={(e) => update({ reviewTitle: e.target.value })}
            />
          </label>
        </>
      );
      break;
    default:
      fields = (
        <label>
          Footer message
          <textarea
            rows={5}
            maxLength={220}
            value={c.footer}
            onChange={(e) => update({ footer: e.target.value })}
          />
        </label>
      );
  }
  return (
    <>
      <Heading
        title="Content Editor"
        sub="Edit your homepage, save a draft or publish changes."
      >
        <button disabled={busy} className="btn" onClick={() => commit(false)}>
          Save draft
        </button>
        <button
          className="btn primary"
          disabled={busy}
          onClick={() => commit(true)}
        >
          <Send /> Publish
        </button>
      </Heading>
      <div className="tabs">
        <Tabs
          labels={[
            "Hero",
            "Announcement",
            "Featured gifts",
            "Reviews",
            "Footer",
          ]}
          active={tab}
          onChange={set}
        />
      </div>
      <fieldset disabled={busy} className="panel stack editor">
        <h2>
          <Pencil />
          {tab} content
        </h2>
        {fields}
        <div className="between">
          <small role="status">{status}</small>
          <button
            type="button"
            className="btn"
            onClick={() => setHistoryOpen(true)}
          >
            <History /> Version history
          </button>
        </div>
      </fieldset>
      {historyOpen && (
        <Modal title="Version history" close={() => setHistoryOpen(false)}>
          {data.history.length ? (
            data.history.map((item, i) => (
              <button
                className="btn"
                key={i}
                onClick={() => {
                  change({
                    ...item.revision,
                    featured: item.revision.featured.filter((id) =>
                      data.products.some((t) => t.id === id),
                    ),
                  });
                  setHistoryOpen(false);
                }}
              >
                {item.action} ·{" "}
                {new Date(item.date).toLocaleString("en-IN", {
                  timeZone: "Asia/Kolkata",
                }) + " IST"}{" "}
                · Restore
              </button>
            ))
          ) : (
            <p>No revisions yet.</p>
          )}
        </Modal>
      )}
    </>
  );
}
