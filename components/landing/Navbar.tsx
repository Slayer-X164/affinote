"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import type { LandingLink } from "@/data/landing";

export default function Navbar({
  links,
  action,
}: {
  links: LandingLink[];
  action: LandingLink;
}) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);
  return (
    <nav
      ref={nav}
      className="gift-nav"
      aria-label="Main"
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <a className="brand" href="#home" onClick={() => setOpen(false)}>
        Affinote
      </a>
      <button
        className="menu-toggle"
        ref={toggle}
        aria-controls="gift-links"
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <div id="gift-links" className={open ? "is-open" : ""}>
        {links.map((link) => (
          <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
            {link.label}
          </a>
        ))}
      </div>
      <a className="action" href={action.href} onClick={() => setOpen(false)}>
        {action.label}
        <ArrowUpRight aria-hidden />
      </a>
    </nav>
  );
}
