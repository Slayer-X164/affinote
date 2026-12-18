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
    <div className="min-h-dvh bg-[#f7f7f9] font-(family-name:--font-geist-sans) text-[#171724]">
      <div
        className="bg-white [&_header]:border-[#e6e5eb] [&_header]:px-[4vw] [&_header>div]:max-w-[1400px] [&_header_button]:border-[#e6e5eb] [&_header_button+button]:border-transparent [&_header_button+button]:bg-[#6843e7] [&_header_button+button]:bg-none"
        inert={expanded}
      >
        <Navbar />
      </div>
      <Toaster />
      <main className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1.25fr)_minmax(395px,1fr)] items-start gap-[4vw] px-[4vw] pb-16 max-[821px]:block max-[821px]:max-w-[600px]">
        <LivePreview
          id={template.id}
          draft={draft}
          expanded={expanded}
          setExpanded={setExpanded}
        />
        <div
          className="min-w-0 pt-10 max-[821px]:pt-7 [&_button:disabled]:cursor-default [&_button:disabled]:opacity-50"
          inert={expanded}
        >
          <div className="flex items-center justify-between text-[14px] font-[550] text-[#6843e7] max-[821px]:sticky max-[821px]:top-0 max-[821px]:z-1 max-[821px]:bg-[#f7f7f9] max-[821px]:py-2.5 [&>span]:flex [&>span]:items-center [&>span]:gap-2">
            <span>
              <PencilLine size={15} /> Customize template
            </span>
            <button
              className="hidden cursor-pointer items-center gap-2 max-[821px]:flex"
              onClick={() => setExpanded(true)}
            >
              <Eye size={16} /> Preview
            </button>
          </div>
          <h1 className="mt-1.5 mb-6 text-[clamp(26px,2.5vw,36px)] leading-[1.2] font-[650] tracking-[-.042em]">
            {template.title}
          </h1>
          <fieldset
            className="grid min-w-0 gap-3.5"
            disabled={busy}
            ref={fields}
          >
            {children}
            <section className="min-w-0 rounded-[19px] border border-[#e6e5eb] bg-white px-[23px] py-[22px] max-[821px]:px-[17px] [&_span]:mb-3.5 [&_span]:flex [&_span]:items-center [&_span]:gap-2 [&_span]:text-[17px] [&_span]:font-[610]">
              <label>
                <span>
                  <Mail size={18} /> Delivery email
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
              <p className="mt-2.5 text-[13px] leading-[1.55] text-[#6e6d80]">
                We’ll send your shareable link to this email
                {!template.isFree && " after payment"}.
              </p>
              <button
                className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#6843e7] p-3.5 font-semibold text-white hover:bg-[#5430cf]"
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
