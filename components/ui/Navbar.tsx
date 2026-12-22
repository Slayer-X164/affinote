"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import Brand from "./Brand";
import AccountButton from "./AccountButton";

export default function Navbar({
  showAccount = false,brand,logo,
  children,
}: {
  showAccount?: boolean;brand?:string;logo?:string;
  children?: ReactNode;
}) {
  const [menu, setMenu] = useState<"contact" | null>(null);
  const nav = useRef<HTMLDivElement>(null);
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

  return (
    <header className="relative z-5 border-b border-[#f5ccd7] px-[3%] font-(family-name:--font-geist-sans) max-[701px]:px-[4%]">
      <div
        ref={nav}
        className="relative mx-auto flex max-w-[1200px] flex-wrap items-center justify-between"
      >
        <div className="flex h-[67px] items-center max-[701px]:h-[60px]">
          <Brand brand={brand} logo={logo}/>
        </div>
        {children}
        <div className="flex items-center gap-3 max-[701px]:gap-[7px]">
          {showAccount && <AccountButton />}
          <button
            className="h-[38px] cursor-pointer rounded-[10px] border px-4 text-[14px] hover:border-[#b8446b] max-[701px]:h-[34px] max-[701px]:px-3 max-[701px]:text-[13px] max-[381px]:px-[9px] max-[381px]:text-[12px] bg-[linear-gradient(112deg,#b74970,#be3e67_50%,#b34c71)] text-white border-transparent font-[650]"
            aria-expanded={menu === "contact"}
            onClick={() => setMenu(menu === "contact" ? null : "contact")}
          >
            Contact
          </button>
        </div>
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
