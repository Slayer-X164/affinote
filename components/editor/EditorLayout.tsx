"use client";

import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ChevronRight,
  Eye,
  LoaderCircle,
  LockKeyhole,
  PencilLine,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import {
  configSchema,
  slug,
  type Config,
} from "@/components/templates/christmas-together/schema";
import Navbar from "@/components/ui/Navbar";
import { currentVisit } from "@/components/ui/StoreVisit";
import { HeadingAccent } from "@/components/ui/LandingHeading";
import { useLocalPhotos } from "@/lib/uploadImages";
import { mapPhotos } from "@/lib/media/references";
import {
  UploadExpired,
  request,
  uploadPhotos,
  preserve,
  restore,
  forget,
  SignInRequired,
  type Intent,
  type Snapshot,
} from "./checkout";
import { fieldError, labelFor, type Template } from "./fields";
import LivePreview from "./LivePreview";
import { FieldsSkeleton, PreviewSkeleton } from "./EditorSkeleton";

export type Draft = Record<string, string> | Config;

type Props = {
  template: Template;
  draft: Draft;
  uploading: boolean;
  restoreDraft: (data: Draft) => void;
  children: ReactNode;
};

export default function EditorLayout({
  template,
  draft,
  uploading,
  restoreDraft,
  children,
}: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const fromDashboard = params.get("from") === "dashboard";
  const resume = params.get("resume");
  const saved = params.get("draft");
  const { preview } = useLocalPhotos();
  const [draftId, setDraftId] = useState<string | undefined>(
    saved ?? undefined,
  );
  const [saving, setSaving] = useState(false);
  const checkoutKey = useRef<string | null>(null);
  const checkoutDraft = useRef<Draft | null>(null);
  const uploads = useRef(new Map<string, string>());
  const owner = useRef<string | undefined>(undefined);
  const [restoring, setRestoring] = useState(!!(resume || saved));
  const breadcrumbs = [
    fromDashboard
      ? { label: "Dashboard", href: "/dashboard" }
      : { label: "Home", href: "/" },
    {
      label: "Explore Gifts",
      href: fromDashboard ? "/dashboard/explore" : "/#explore",
    },
  ];
  const [busy, setBusy] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const fields = useRef<HTMLFieldSetElement>(null);
  const initialDraft = useRef(draft);
  const accent =
    template.title.match(/(?:Love You|\S+(?: \d+\.\d+)?)$/)?.[0] ??
    template.title;

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [template.id]);

  function invalid(name: string, message: string) {
    const input = fields.current?.querySelector<HTMLElement>(
      `[name="${name}"]`,
    );
    const section =
      input?.closest("details") ??
      fields.current?.querySelector<HTMLDetailsElement>(
        `details[data-fields~="${name}"]`,
      );
    if (section) section.open = true;
    const target = input ?? section?.querySelector("summary");
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "center" });
    toast.error(message);
  }

  function editPath(dashboard: boolean, id?: string) {
    const query = new URLSearchParams();
    if (dashboard) query.set("from", "dashboard");
    if (id) query.set("draft", id);
    return "/edit/" + template.id + (query.size ? "?" + query : "");
  }

  function validate(value: Draft) {
    if (template.id === slug) {
      // Validate text and game options before uploading local photos.
      const parsed = configSchema.safeParse(
        mapPhotos(template, value, (src) =>
          src.startsWith("blob:") ? "/christmas-together/postcard1.png" : src,
        ),
      );
      if (!parsed.success) {
        const issue = parsed.error.issues[0];
        const path = issue.path
          .map((s) => (typeof s === "number" ? s + 1 : s))
          .join(" · ");
        invalid(String(issue.path[0]), "Check " + path + " — " + issue.message);
        return false;
      }
    } else {
      for (const field of template.fields) {
        const error = fieldError(field, (value as Record<string, string>)[field.name] ?? "");
        if (error) {
          invalid(field.name, error);
          return false;
        }
      }
      const missing = template.fields.find(
        ({ name }) => !(value as Record<string, string>)[name]?.trim(),
      );
      if (missing) {
        invalid(missing.name, labelFor(missing.name) + " is required.");
        return false;
      }
    }
    return true;
  }

  async function submit(intent: Intent, restored?: Snapshot) {
    if (busy || uploading) return;
    const value = restored?.draft ?? draft;
    if (intent === "checkout" && !validate(value)) return;
    if (checkoutDraft.current !== value) {
      checkoutDraft.current = value;
      checkoutKey.current = restored?.checkoutKey ?? crypto.randomUUID();
    }
    const snapshot: Snapshot = {
      templateId: template.id,
      draft: value,
      intent,
      checkoutKey: checkoutKey.current!,
      draftId: restored?.draftId ?? draftId,
      dashboard: restored?.dashboard ?? fromDashboard,
      owner: restored?.owner ?? owner.current,
    };
    setBusy(true);
    setSaving(intent === "save");
    try {
      if (!template.isFree || intent === "save") {
        const { user } = await request<{ user: { id: string } | null }>(
          "/api/auth/session",
        );
        if (!user) throw new SignInRequired();
        if (snapshot.owner && snapshot.owner !== user.id)
          throw new Error("Sign back into the original account to continue.");
        snapshot.owner = user.id;
        owner.current = user.id;
      }
      const data = await uploadPhotos(template, value, uploads.current);
      const result = await request<{ id: string }>(
        intent === "save" ? "/api/drafts" : "/api/create-instance",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            template_id: template.id,
            data,
            checkoutKey: snapshot.checkoutKey,
            ...(intent === "save"
              ? { id: snapshot.draftId }
              : { draftId: snapshot.draftId, visit: currentVisit() }),
          }),
        },
      );
      if (intent === "save") {
        setDraftId(result.id);
        initialDraft.current = value;
        window.history.replaceState(
          null,
          "",
          editPath(snapshot.dashboard, result.id),
        );
        toast.success("Saved to Drafts.");
      } else {
        router.push(`/payment?instance=${result.id}`);
      }
    } catch (e) {
      if (e instanceof UploadExpired) uploads.current.clear();
      if (e instanceof SignInRequired) {
        if (restored) {
          toast.error("Sign in again to continue. Your edits are still here.");
          return;
        }
        try {
          const key = await preserve(template, snapshot);
          const target = "/edit/" + template.id + "?resume=" + key;
          window.location.assign(
            "/api/auth/google?returnTo=" + encodeURIComponent(target),
          );
        } catch (error) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Couldn’t preserve this draft.",
          );
        }
      } else
        toast.error(
          e instanceof Error ? e.message : "Unable to save your gift.",
        );
    } finally {
      setBusy(false);
      setSaving(false);
    }
  }

  const resumeEditor = useEffectEvent(async (cancelled: () => boolean) => {
    try {
      if (resume) {
        const record = await restore(template, resume, preview);
        if (cancelled()) return;
        owner.current = record.owner;
        restoreDraft(record.draft);
        setDraftId(record.draftId);
        window.history.replaceState(
          null,
          "",
          editPath(record.dashboard, record.draftId),
        );
        if (params.has("cancelled"))
          toast("Sign-in cancelled. Your edits are here.");
        else await submit(record.intent, record);
        await forget(resume);
      } else if (saved) {
        const row = await request<{
          templateId: string;
          data: Draft;
          userId: string;
        }>("/api/drafts?id=" + encodeURIComponent(saved));
        if (cancelled()) return;
        if (row.templateId !== template.id)
          throw new Error("Template does not match this draft.");
        owner.current = row.userId;
        initialDraft.current = row.data;
        restoreDraft(row.data);
      }
    } catch (e) {
      if (cancelled()) return;
      if (e instanceof SignInRequired) {
        router.replace("/login");
        return;
      }
      setDraftId(undefined);
      toast.error(
        e instanceof Error ? e.message : "Unable to reopen the draft.",
      );
    } finally {
      if (!cancelled()) setRestoring(false);
    }
  });
  useEffect(() => {
    if (!restoring) return;
    let cancelled = false;
    void resumeEditor(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, [restoring]);

  return (
    <div className="min-h-dvh bg-rose-50/50 font-(family-name:--font-geist-sans) text-[#11121b] selection:bg-[#fac7d9] [&_:is(button,a,summary):focus-visible]:outline-[3px] [&_:is(button,a,summary):focus-visible]:outline-offset-3 [&_:is(button,a,summary):focus-visible]:outline-[#981638]">
      <div inert={expanded}>
        <Navbar>
          <nav
            aria-label="Breadcrumb"
            className="mx-6 min-w-0 flex-1 border-l border-[#f3bfd0] pl-6 text-sm max-[701px]:order-last max-[701px]:mx-0 max-[701px]:basis-full max-[701px]:border-0 max-[701px]:px-0 max-[701px]:pb-1 max-[701px]:text-[13px] max-[359px]:text-xs"
          >
            <ol className="flex items-center gap-2 max-[480px]:gap-1">
              {breadcrumbs.map(({ label, href }) => (
                <li
                  key={href}
                  className="flex shrink-0 items-center gap-2 max-[480px]:gap-1"
                >
                  <Link
                    href={href}
                    prefetch={fromDashboard ? null : false}
                    onNavigate={(event) => {
                      if (
                        (uploading || draft !== initialDraft.current) &&
                        !window.confirm(
                          "Leave the editor? Your unsaved changes will be lost.",
                        )
                      ) {
                        event.preventDefault();
                      }
                    }}
                    className="rounded py-3 font-medium text-[#9c2950] hover:underline underline-offset-4"
                  >
                    {label}
                  </Link>
                  <ChevronRight
                    size={14}
                    className="text-[#b78999]"
                    aria-hidden
                  />
                </li>
              ))}
              <li
                aria-current="page"
                title={template.title}
                className="truncate font-semibold"
              >
                {template.title}
              </li>
            </ol>
          </nav>
        </Navbar>
      </div>
      <Toaster />
      <main className="mx-auto grid w-[94%] max-w-[1200px] grid-cols-[minmax(0,1.08fr)_minmax(395px,1fr)] items-start gap-[4%]  pb-16 max-[821px]:block max-[821px]:w-[92%] max-[821px]:max-w-[600px]">
        {restoring ? (
          <PreviewSkeleton />
        ) : (
          <LivePreview
            id={template.id}
            draft={draft}
            expanded={expanded}
            setExpanded={setExpanded}
          />
        )}
        <div
          className="min-w-0 pt-10 max-[821px]:pt-4 [&_button:disabled]:cursor-default [&_button:disabled]:opacity-50"
          inert={expanded}
        >
          <div className="flex items-center justify-between text-sm font-medium text-[#981638] max-[821px]:sticky max-[821px]:top-0 max-[821px]:z-1 max-[821px]:bg-[#FEF7F8] max-[821px]:py-2.5">
            <span className="flex items-center gap-2 rounded-full  py-1.5 max-[381px]:px-2 max-[381px]:text-xs">
              <PencilLine size={15} aria-hidden /> Customize
              <span className="hidden sm:inline">template</span>
            </span>
            <button
              type="button"
              disabled={busy || uploading || restoring}
              onClick={() => void submit("save")}
              className="ml-auto cursor-pointer px-2 py-2 text-[13px] font-semibold hover:underline max-[381px]:text-xs"
            >
              Save draft
            </button>
            <button
              className="hidden cursor-pointer  items-center gap-1.5 rounded-full bg-[#b74069] px-3 py-2 text-white max-[821px]:flex max-[381px]:text-xs"
              onClick={() => setExpanded(true)}
              disabled={restoring}
            >
              <Eye size={16} /> Preview
            </button>
          </div>
          <h1 className="mt-2 mb-3  pr-[.65em] font-sans text-[clamp(32px,3.5vw,45px)] leading-[1.15] font-[650] tracking-[-.035em] text-balance max-[821px]:mt-4 max-[821px]:mb-3 max-[821px]:text-[clamp(25px,7.65vw,38px)]">
            {template.title.slice(0, -accent.length)}
            <HeadingAccent>{accent}</HeadingAccent>
          </h1>
          <fieldset
            className="grid min-w-0 gap-3.5 [&_:focus]:scroll-mb-24"
            disabled={busy || restoring}
            ref={fields}
          >
            {restoring ? <FieldsSkeleton /> : children}
          </fieldset>
          <div className="sticky bottom-0 z-5 bg-linear-to-t from-[#fef7f8]/50  to-transparent flex item-center justify-center pt-6 pb-[max(1rem,env(safe-area-inset-bottom))] [@media(max-height:480px)]:static">
            <button
              className="group flex min-h-[60px] w-[80%] cursor-pointer items-center justify-center gap-3 rounded-2xl border border-[#ad174f] bg-linear-to-br from-[#cf2863] to-[#a80f4b] px-4 py-3 text-[15px] font-semibold tracking-tight text-white shadow-[inset_0_1px_0_#ffffff38,0_7px_18px_#ac124535] transition enabled:hover:brightness-105 enabled:active:scale-[.99] motion-reduce:transition-none max-[420px]:gap-2 max-[420px]:px-3 max-[420px]:text-base max-[359px]:text-sm"
              type="button"
              onClick={() => void submit("checkout")}
              disabled={uploading || busy || restoring}
              aria-busy={busy || uploading || restoring}
            >
              {busy || uploading || restoring ? (
                <>
                  <LoaderCircle
                    size={19}
                    className="motion-safe:animate-spin"
                    aria-hidden
                  />
                  {saving
                    ? "Saving draft…"
                    : busy
                      ? "Creating gift…"
                      : restoring
                        ? "Restoring…"
                        : "Preparing photo…"}
                </>
              ) : (
                <>
                  {template.isFree ? (
                    "Get shareable link"
                  ) : (
                    <>
                      <LockKeyhole size={18} aria-hidden className="shrink-0" />
                      Continue to payment
                      <span className="rounded-lg bg-white/15 px-2.5 py-1 font-bold tabular-nums max-[359px]:px-2">
                        ₹{template.price}
                      </span>
                    </>
                  )}
                  <ArrowRight
                    size={20}
                    aria-hidden
                    className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
