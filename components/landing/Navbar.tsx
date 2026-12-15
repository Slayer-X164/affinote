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
      className="relative z-2 flex min-h-[59px] items-center justify-between rounded-[18px] border border-[#c4c4c4]
        bg-white p-1 pl-[22px] max-[1101px]:gap-2.5 max-[1101px]:pl-3.5
        max-[561px]:min-h-[54px] max-[561px]:gap-1 max-[561px]:pl-2.5"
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
      <a
        className="inline-flex items-center gap-[7px] text-[20px] font-medium
          before:size-[29px] before:rounded-[20%] before:bg-[url(/landing/logo.png)] before:bg-contain
          min-[1101px]:-mr-2.5 max-[561px]:gap-1 max-[561px]:text-[17px] max-[561px]:before:size-[23px]"
        href="#home"
        onClick={() => setOpen(false)}
      >
        Affinote
      </a>
      <button
        className="order-3 hidden size-11 place-items-center max-[1101px]:grid"
        ref={toggle}
        aria-controls="gift-links"
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <div
        id="gift-links"
        className={`gap-1.5 font-medium text-[#666] max-[1101px]:absolute max-[1101px]:inset-x-0
          max-[1101px]:top-[calc(100%+6px)] max-[1101px]:flex-col max-[1101px]:gap-0.5 max-[1101px]:rounded-[15px]
          max-[1101px]:bg-white max-[1101px]:p-2.5 max-[1101px]:shadow-[0_10px_20px_#0001]
          ${open ? "flex" : "hidden min-[1101px]:flex"}`}
      >
        {links.map((link) => (
          <a
            className="rounded-lg px-[clamp(9px,1.25vw,18px)] py-2 leading-5 first:bg-[#803000] first:text-white
              hover:bg-[#803000] hover:text-white max-[1101px]:p-3"
            key={link.href}
            href={link.href}
            onClick={() => setOpen(false)}
          >
            {link.label}
          </a>
        ))}
      </div>
      <a
        className="inline-flex min-h-[49px] items-center justify-center gap-[5px] rounded-[14px] bg-[#171617] px-[18px]
          font-medium text-white max-[1101px]:ml-auto max-[561px]:min-h-11 max-[561px]:gap-0.5 max-[561px]:px-2.5
          max-[561px]:text-[14px] max-[381px]:px-[7px] max-[381px]:text-[13px]"
        href={action.href}
        onClick={() => setOpen(false)}
      >
        {action.label}
        <ArrowUpRight aria-hidden className="max-[561px]:w-[18px]" />
      </a>
    </nav>
  );
}
