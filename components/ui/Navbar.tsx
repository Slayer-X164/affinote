"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getVisitorId } from "@/lib/visitor";
import Brand from "./Brand";

type SavedLink = { id: string; template_id: string };

export default function Navbar() {
  const [menu, setMenu] = useState<"contact" | "links" | null>(null);
  const nav = useRef<HTMLDivElement>(null);
  const [links, setLinks] = useState<SavedLink[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [visitor, setVisitor] = useState<string | null>(null);

  useEffect(() => {
    function outside(event: PointerEvent) {
      if (!nav.current?.contains(event.target as Node)) setMenu(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") setMenu(null);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  async function toggleLinks() {
    if (menu === "links") return setMenu(null);
    setMenu("links");
    if (links.length || status === "loading") return;
    setStatus("loading");
    try {
      const id = getVisitorId();
      setVisitor(id);
      const res = await fetch(`/api/history?visitor_id=${id}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error();
      setLinks(data);
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }

  return (
    <header className="relative z-5 border-b border-[#f5ccd7] px-[3%] font-(family-name:--font-geist-sans) max-[701px]:px-[4%]">
      <div
        ref={nav}
        className="relative mx-auto flex h-[67px] max-w-[1200px] items-center justify-between max-[701px]:h-[60px]"
      >
        <Brand />
        <div className="flex items-center gap-3 max-[701px]:gap-[7px]">
          <button
            className="h-[38px] cursor-pointer rounded-[10px] border px-4 text-[14px] hover:border-[#b8446b] max-[701px]:h-[34px] max-[701px]:px-3 max-[701px]:text-[13px] max-[381px]:px-[9px] max-[381px]:text-[12px] border-[#f5ccd7] bg-[#ffffff45] font-medium"
            aria-expanded={menu === "links"}
            onClick={toggleLinks}
          >
            My Links
          </button>
          <button
            className="h-[38px] cursor-pointer rounded-[10px] border px-4 text-[14px] hover:border-[#b8446b] max-[701px]:h-[34px] max-[701px]:px-3 max-[701px]:text-[13px] max-[381px]:px-[9px] max-[381px]:text-[12px] bg-[linear-gradient(112deg,#b74970,#be3e67_50%,#b34c71)] text-white border-transparent font-[650]"
            aria-expanded={menu === "contact"}
            onClick={() => setMenu(menu === "contact" ? null : "contact")}
          >
            Contact
          </button>
        </div>
        {menu === "links" && (
          <div
            className="absolute top-[calc(100%-4px)] right-0 max-h-[55dvh] max-w-[min(340px,100%)] overflow-auto rounded-2xl border border-[#f5ccd7] bg-white p-2.5 text-[14px] wrap-anywhere shadow-[0_10px_35px_#7625421a] [&_small]:block [&_small]:text-[#684f5b] [&_small]:normal-case [&>*]:p-2.5 [&_a]:flex [&_a]:items-center [&_a]:gap-3 [&_a]:rounded-[9px] [&_a]:font-[550] [&_a]:capitalize [&_a:hover]:bg-[#fff7f8]"
            aria-live="polite"
          >
            {visitor && <small>Visitor ID · {visitor}</small>}
            {status === "loading" && <p>Loading links…</p>}
            {status === "error" && (
              <p>Couldn’t load your links. Please try again.</p>
            )}
            {status === "idle" && !links.length && (
              <p>No purchases on this device yet.</p>
            )}
            {links.map((item) => (
              <a
                key={item.id}
                href={`/v/${item.id}`}
                target="_blank"
                rel="noopener"
              >
                <span>
                  {item.template_id.replaceAll("-", " ")}
                  <small>https://affinote.site/v/{item.id}</small>
                </span>
              </a>
            ))}
          </div>
        )}
        {menu === "contact" && (
          <div className="absolute top-[calc(100%-4px)] right-0 max-h-[55dvh] max-w-[min(340px,100%)] overflow-auto rounded-2xl border border-[#f5ccd7] bg-white p-2.5 text-[14px] wrap-anywhere shadow-[0_10px_35px_#7625421a] [&_small]:block [&_small]:text-[#684f5b] [&_small]:normal-case [&>*]:p-2.5 [&_a]:flex [&_a]:items-center [&_a]:gap-3 [&_a]:rounded-[9px] [&_a]:font-[550] [&_a]:capitalize [&_a:hover]:bg-[#fff7f8]">
            <a
              href="https://www.instagram.com/getaffinote?igsh=N2JvZ3Ewdjdlenph"
              target="_blank"
              rel="noopener"
            >
              <Image
                src="/insta.png"
                alt=""
                width={24}
                height={24}
                unoptimized
              />
              Chat with Us
            </a>
            <Link href="/#contact" onClick={() => setMenu(null)}>
              <Image
                src="/gmail.png"
                alt=""
                width={24}
                height={24}
                unoptimized
              />
              Mail Us
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
