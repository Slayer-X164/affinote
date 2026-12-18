"use client";

import { useState } from "react";

export default function ContactBox() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">(
    "idle",
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    const body = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      setStatus(response.ok ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <section
      id="contact"
      className="mx-auto mb-[65px] w-[min(540px,92%)] scroll-mt-[30px] rounded-[22px] border border-[#f5ccd7] bg-[#fffafb] p-[clamp(18px,4vw,32px)] text-center [&_p]:text-[#981638]"
    >
      <h2 className="font-[730] tracking-[-.045em] text-[29px] leading-9 max-[701px]:text-2xl max-[701px]:leading-[31px]">
        Get in touch
      </h2>
      {status === "sent" ? (
        <p role="status">
          Thanks for your message! We’ll get back to you soon.
        </p>
      ) : (
        <form className="mt-[22px] grid gap-3" onSubmit={handleSubmit}>
          <input
            className="min-w-0 resize-y rounded-xl border border-[#f5ccd7] bg-white px-4 py-3 outline-[#b8446b]"
            name="name"
            placeholder="Your name"
            aria-label="Your name"
            autoComplete="name"
          />
          <input
            className="min-w-0 resize-y rounded-xl border border-[#f5ccd7] bg-white px-4 py-3 outline-[#b8446b]"
            name="email"
            placeholder="Your email"
            aria-label="Your email"
            autoComplete="email"
            type="email"
            required
          />
          <textarea
            className="min-w-0 resize-y rounded-xl border border-[#f5ccd7] bg-white px-4 py-3 outline-[#b8446b]"
            name="message"
            placeholder="Tell us about an issue or share a suggestion"
            aria-label="Message"
            rows={4}
            required
          />
          {status === "failed" && (
            <p role="alert">We couldn’t send your message. Please try again.</p>
          )}
          <button
            className="bg-[linear-gradient(112deg,#b74970,#be3e67_50%,#b34c71)] text-white min-w-0 cursor-pointer rounded-xl px-4 py-3 font-[650] hover:brightness-93"
            disabled={status === "sending"}
          >
            {status === "sending" ? "Sending…" : "Send message"}
          </button>
        </form>
      )}
    </section>
  );
}
