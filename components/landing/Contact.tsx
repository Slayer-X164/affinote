"use client";

import { ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Bundle } from "@/data/landing";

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
    <section id="contact">
      <span className="tag">Contact</span>
      <h2>
        Questions, bugs or <mark>ideas ?</mark>
      </h2>
      <p className="subtitle">
        Tell us and we’ll get back to you within 24 hrs
      </p>
      <form
        onSubmit={send}
        onChange={() => {
          if (status !== "sending") setStatus("idle");
        }}
      >
        {topic && <p>{topic}</p>}
        <label htmlFor="gift-message">Your Message</label>
        <textarea
          ref={message}
          id="gift-message"
          name="message"
          readOnly={status === "sending"}
          placeholder="Write your message here"
          required
          onInput={() => setExpanded(true)}
        />
        {expanded && (
          <label>
            Reply email
            <input
              name="email"
              readOnly={status === "sending"}
              type="email"
              autoComplete="email"
              required
            />
          </label>
        )}
        <button className="action" disabled={status === "sending"}>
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
