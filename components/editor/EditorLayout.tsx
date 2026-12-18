"use client";

import { useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, LoaderCircle, Mail, PencilLine } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { z } from "zod";
import {
  configSchema,
  slug,
  type Config,
} from "@/components/templates/christmas-together/schema";
import Navbar from "@/components/ui/Navbar";
import { HeadingAccent } from "@/components/ui/LandingHeading";
import { getVisitorId } from "@/lib/visitor";
import { labelFor, type Template } from "./fields";
import { inputClasses } from "./FieldGroup";
import LivePreview from "./LivePreview";

export type Draft = Record<string, string> | Config;

type Props = {
  template: Template;
  draft: Draft;
  uploading: boolean;
  children: ReactNode;
};

export default function EditorLayout({
  template,
  draft,
  uploading,
  children,
}: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const fields = useRef<HTMLFieldSetElement>(null);
  const email = useRef<HTMLInputElement>(null);
  const accent =
    template.title.match(/(?:Love You|\S+(?: \d+\.\d+)?)$/)?.[0] ??
    template.title;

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

  async function submit() {
    if (busy || uploading) return;
    let data = draft;
    if (template.id === slug) {
      const parsed = configSchema.safeParse(draft);
      if (!parsed.success) {
        const issue = parsed.error.issues[0];
        const path = issue.path
          .map((s) => (typeof s === "number" ? s + 1 : s))
          .join(" · ");
        invalid(String(issue.path[0]), "Check " + path + " — " + issue.message);
        return;
      }
      data = parsed.data;
    } else {
      const missing = template.fields.find(
        ({ name }) => !(draft as Record<string, string>)[name]?.trim(),
      );
      if (missing) {
        invalid(missing.name, labelFor(missing.name) + " is required.");
        return;
      }
    }

    const address = email.current?.value.trim();
    if (!z.email().safeParse(address).success) {
      email.current?.focus();
      toast.error("Enter a valid delivery email.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/create-instance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          template_id: template.id,
          data,
          email: address,
          visitor_id: getVisitorId(),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.id) {
        throw new Error(
          typeof result.error === "string"
            ? result.error
            : "Couldn’t create your gift.",
        );
      }
      router.push(
        template.isFree
          ? `/free-affinote?instance=${result.id}`
          : `/payment?instance=${result.id}&template_id=${template.id}`,
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn’t create your gift.",
      );
      setBusy(false);
    }
  }

  return (
    <div className="min-h-dvh bg-white font-(family-name:--font-geist-sans) text-[#11121b] selection:bg-[#fac7d9] [&_:is(button,a,summary):focus-visible]:outline-[3px] [&_:is(button,a,summary):focus-visible]:outline-offset-3 [&_:is(button,a,summary):focus-visible]:outline-[#981638]">
      <div inert={expanded}>
        <Navbar />
      </div>
      <Toaster />
      <main className="mx-auto grid w-[94%] max-w-[1200px] grid-cols-[minmax(0,1.08fr)_minmax(395px,1fr)] items-start gap-[4%] pb-16 max-[821px]:block max-[821px]:w-[92%] max-[821px]:max-w-[600px]">
        <LivePreview
          id={template.id}
          draft={draft}
          expanded={expanded}
          setExpanded={setExpanded}
        />
        <div
          className="min-w-0 pt-10 max-[821px]:pt-4 [&_button:disabled]:cursor-default [&_button:disabled]:opacity-50"
          inert={expanded}
        >
          <div className="flex items-center justify-between text-sm font-semibold text-[#981638] max-[821px]:sticky max-[821px]:top-0 max-[821px]:z-10 max-[821px]:bg-[#fdf2f5]/95 max-[821px]:py-2.5">
            <span className="flex items-center gap-2 rounded-full border border-[#f3bfd0] bg-[#fbecef] px-3.5 py-1.5 shadow-[inset_0_0_0_2px_#fff6f7] max-[381px]:px-2 max-[381px]:text-xs">
              <PencilLine size={15} aria-hidden /> Customize template
            </span>
            <button
              className="hidden cursor-pointer items-center gap-1.5 rounded-full bg-[#b74069] px-3 py-2 text-white max-[821px]:flex max-[381px]:text-xs"
              onClick={() => setExpanded(true)}
            >
              <Eye size={16} /> Preview
            </button>
          </div>
          <h1 className="mt-3 mb-7 pr-[.65em] font-(family-name:--font-playfair-display) text-[clamp(32px,3.5vw,45px)] leading-[1.15] font-[550] tracking-[-.035em] text-balance max-[821px]:mt-1 max-[821px]:mb-5 max-[821px]:text-[clamp(25px,7.65vw,38px)]">
            {template.title.slice(0, -accent.length)}
            <HeadingAccent>{accent}</HeadingAccent>
          </h1>
          <fieldset
            className="grid min-w-0 gap-3.5"
            disabled={busy}
            ref={fields}
          >
            {children}
            <section className="min-w-0 rounded-[19px] border border-[#f1bbcd] bg-[#fce6ef] px-[23px] py-[22px] max-[821px]:px-[17px]">
              <label>
                <span className="mb-3 flex items-center gap-2.5 text-[17px] font-semibold tracking-tight">
                  <Mail size={19} className="text-[#b63964]" aria-hidden />{" "}
                  Delivery email
                </span>
                <input
                  className={inputClasses}
                  type="email"
                  ref={email}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </label>
              <p className="mt-2.5 text-[13px] leading-[1.55] text-[#684f5b]">
                We’ll send your shareable link to this email
                {!template.isFree && " after payment"}.
              </p>
              <button
                className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[linear-gradient(112deg,#b74970,#be3e67_50%,#b34c71)] px-3 py-3.5 font-semibold text-white shadow-[0_5px_12px_#94244d16] transition hover:brightness-93 max-[381px]:text-sm"
                type="button"
                onClick={submit}
                disabled={uploading || busy}
                aria-busy={busy || uploading}
              >
                {busy || uploading ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    {busy ? "Creating gift…" : "Uploading…"}
                  </>
                ) : (
                  <>
                    {template.isFree
                      ? "Get shareable link"
                      : "Continue to payment · ₹" + template.price}
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </section>
          </fieldset>
        </div>
      </main>
    </div>
  );
}
