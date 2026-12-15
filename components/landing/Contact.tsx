"use client";

import SectionTag from "./SectionTag";
import { ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Bundle } from "@/data/landing";

const field =
  "my-4 block w-full rounded-[20px] border border-[#ccc] bg-white px-[23px] py-5 text-[18px] leading-[26px] font-normal";
const label = "block text-[18px] leading-[26px] font-semibold";

export default function Contact({ bundles }: { bundles: Bundle[] }) {
  const message = useRef<HTMLTextAreaElement>(null);
  const [topic, setTopic] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  useEffect(() => {
    function followLink() {
      const bundle = bundles.find((item) => item.href === location.hash);
      const feedback = location.hash === "#feedback";
      setTopic(
        bundle ? `Bundle enquiry – ${bundle.name}` : feedback ? "Feedback" : "",
      );
      if (bundle || feedback || location.hash === "#contact") {
        message.current?.focus({ preventScroll: true });
        document.getElementById("contact")?.scrollIntoView();
      }
    }
    followLink();
    window.addEventListener("hashchange", followLink);
    return () => window.removeEventListener("hashchange", followLink);
  }, [bundles]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    try {
      const result = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.get("email"),
          message: [topic, data.get("message")].filter(Boolean).join("\n"),
        }),
      });
      if (!result.ok) throw new Error();
      setStatus("sent");
      form.reset();
      setExpanded(false);
    } catch {
      setStatus("error");
    }
  }

  return (
    <section
      id="contact"
      className="mt-(--section-gap) mb-[117px] max-[741px]:mb-[72px]"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute aspect-[240/164] bg-[url(/landing/plane-left.svg)] bg-contain bg-center bg-no-repeat
          top-[258px] -right-[50px] w-[min(17vw,240px)]
          max-[1101px]:top-[186px] max-[1101px]:-right-[3%] max-[1101px]:w-[12vw]
          max-[851px]:top-[5px] max-[741px]:w-[18vw]"
      />
      <SectionTag>Contact</SectionTag>
      <h2 className="my-5 text-[clamp(32px,4.17vw,60px)] leading-[1.034] font-bold tracking-[-.03em] text-balance">
        Questions, bugs or{" "}
        <mark className="rounded-[.3em] px-[.375em] py-[5px]">ideas ?</mark>
      </h2>
      <p className="text-[clamp(17px,1.67vw,24px)] leading-[26px] text-[#666]">
        Tell us and we’ll get back to you within 24 hrs
      </p>
      <form
        className="mx-auto mt-[52px] max-w-[609px] rounded-3xl bg-[#ececec] px-7 py-[25px] text-left
          max-[741px]:mt-8 max-[741px]:p-5 [&_p:not(:empty)]:py-2 [&_p]:font-semibold"
        onSubmit={send}
        onChange={() => {
          if (status !== "sending") setStatus("idle");
        }}
      >
        {topic && <p>{topic}</p>}
        <label className={label} htmlFor="gift-message">
          Your Message
        </label>
        <textarea
          className={`${field} h-[168px] resize-y max-[741px]:p-[15px]`}
          ref={message}
          id="gift-message"
          name="message"
          readOnly={status === "sending"}
          placeholder="Write your message here"
          required
          onInput={() => setExpanded(true)}
        />
        {expanded && (
          <label className={label}>
            Reply email
            <input
              className={field}
              name="email"
              readOnly={status === "sending"}
              type="email"
              autoComplete="email"
              required
            />
          </label>
        )}
        <button
          className="inline-flex min-h-[49px] items-center justify-center gap-[5px] rounded-[14px] bg-[#171617] px-[22px]
            text-[21px] font-medium text-white"
          disabled={status === "sending"}
        >
          {status === "sending" ? "Sending…" : "Send message"}
          <ChevronRight aria-hidden size={20} />
        </button>
        <p role="status">
          {status === "sent"
            ? "Thanks! Your message has been sent."
            : status === "error"
              ? "Couldn’t send your message. Please try again."
              : ""}
        </p>
      </form>
    </section>
  );
}
