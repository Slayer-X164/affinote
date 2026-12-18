"use client";

import { useState } from "react";
import LandingHeading from "./LandingHeading";
import LoveLetter from "./LoveLetter";

const field =
  "mt-1 block w-full min-w-0 rounded-[11px] border border-[#ee9bba] bg-[#fffbfc70] px-[.95em] py-[.5em] text-[clamp(16px,1.56vw,18px)] leading-[1.35] font-normal outline-[#b8446b] placeholder:text-[#78465b]";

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
      className="mx-auto mb-[clamp(48px,7.8vw,100px)] grid w-[93%] max-w-[1200px] scroll-mt-8 grid-cols-[44%_1fr] items-center rounded-[clamp(22px,3.2vw,38px)] bg-[#fce6ef] py-[clamp(30px,4.2vw,52px)] pr-[min(3.7vw,48px)] pl-[min(4.4vw,58px)] text-[#100e15] max-[701px]:w-[92%] max-[701px]:grid-cols-1 max-[701px]:gap-5 max-[701px]:px-4"
    >
      <div className="max-[701px]:text-center">
        <LandingHeading title="Get in" accent="touch" />
        <p className="mt-[.95em] pl-[.2em] text-[clamp(17px,2.2vw,26px)] leading-[1.4] tracking-[-.018em]">
          Have a question or an idea?
          <br />
          We’d love to hear from you.
        </p>
        <div className="mt-[min(4.6vw,60px)] w-[93%] max-[701px]:mx-auto max-[701px]:mt-4 max-[701px]:w-[min(65%,220px)]">
          <LoveLetter />
        </div>
      </div>
      <div className="rounded-[20px] border border-[#f6bcd1] bg-[#fff9fbbf] px-[min(3vw,40px)] pt-[min(1.8vw,25px)] pb-[min(2.45vw,32px)] max-[701px]:rounded-2xl max-[701px]:p-4">
        {status === "sent" ? (
          <p
            role="status"
            className="py-12 text-center text-lg font-medium text-[#981638]"
          >
            Thanks for your message! We’ll get back to you soon.
          </p>
        ) : (
          <form
            className="grid gap-[clamp(14px,1.65vw,21px)] text-[clamp(16px,1.72vw,20px)] leading-tight font-semibold"
            onSubmit={handleSubmit}
          >
            <label>
              Name
              <input
                className={field}
                name="name"
                placeholder="Your name"
                autoComplete="name"
              />
            </label>
            <label>
              Email
              <input
                className={field}
                name="email"
                placeholder="Your email"
                autoComplete="email"
                type="email"
                required
              />
            </label>
            <label>
              Message
              <textarea
                className={`${field} min-h-24 resize-y`}
                name="message"
                placeholder="Tell us about an issue or share a suggestion"
                rows={3}
                required
              />
            </label>
            {status === "failed" && (
              <p role="alert" className="text-[#981638]">
                We couldn’t send your message. Please try again.
              </p>
            )}
            <button
              className="mt-1 min-h-11 cursor-pointer rounded-[11px] bg-[#bd416e] px-4 py-[.62em] text-[clamp(16px,1.9vw,22px)] font-semibold text-white transition-colors hover:bg-[#a32d58] disabled:cursor-wait"
              disabled={status === "sending"}
            >
              {status === "sending" ? "Sending…" : "Send message"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
