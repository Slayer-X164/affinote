"use client";

import Link from "next/link";
import Brand from "./Brand";
import LoveLetter from "./LoveLetter";

export default function Footer({
  message,
  support,
  brand,
  logo,
}: {
  message?: string;
  support?: string;
  brand?: string;
  logo?: string;
}) {
  return (
    <footer className="bg-[#fde9f1] text-[clamp(15px,1.7vw,19px)] tracking-[-.012em] text-[#24131f]">
      <div className="mx-auto w-[87%] max-w-[1120px] pt-[clamp(36px,5.8vw,76px)] pb-[clamp(26px,3.6vw,48px)]">
        <div className="grid grid-cols-[46%_1fr_1fr_13%] gap-[5.5%] pb-[min(4.1vw,52px)] max-[701px]:grid-cols-[1fr_1fr_25%] max-[701px]:gap-y-7 max-[701px]:pb-7">
          <div className="flex flex-col items-start gap-[1.25em] border-r border-[#f7b8cf] pr-6 max-[701px]:col-span-full max-[701px]:gap-4 max-[701px]:border-r-0 max-[701px]:pr-0">
            <Brand footer brand={brand} logo={logo} />
            <p className="whitespace-pre-line">
              {message ??
                "Create a personal page for someone you love.\nPay once and share forever."}
            </p>
            {support && <a href={"mailto:" + support}>{support}</a>}
          </div>
          <nav
            aria-label="Explore"
            className="flex flex-col items-start gap-2.5 [&_a:hover]:underline"
          >
            <h2 className="mb-1 text-[1.12em] font-bold">Explore</h2>
            <Link href="/#explore">Templates</Link>
          </nav>
          <nav
            aria-label="Support"
            className="flex flex-col items-start gap-2.5"
          >
            <h2 className="mb-1 text-[1.12em] font-bold">Support</h2>
            <Link href="/#contact" className="hover:underline">
              Contact
            </Link>
            <Link href="/privacy" className="hover:underline">
              Privacy
            </Link>
            <Link href="/terms" className="hover:underline">
              Terms
            </Link>
          </nav>
          <div className="self-center">
            <LoveLetter compact />
          </div>
        </div>
        <div className="flex justify-between gap-2 border-t border-[#e983ac] pt-[min(2.2vw,28px)] text-[.95em] max-[701px]:flex-col max-[701px]:pt-5 max-[701px]:text-center">
          <p>
            © {new Date().getFullYear()} {brand ?? "Affinote"}. All rights
            reserved.
          </p>
          <em className="font-(family-name:--font-playfair-display) font-medium">
            Made for someone special.
          </em>
        </div>
      </div>
    </footer>
  );
}
