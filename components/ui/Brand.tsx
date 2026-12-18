import Image from "next/image";
import Link from "next/link";
import { lobster } from "@/app/font";

export default function Brand() {
  return (
    <Link
      href="/"
      className={`flex items-center gap-[5px] text-[30px] leading-none text-[#b8446b] max-[701px]:gap-[3px] max-[701px]:text-[25px] max-[381px]:text-[21px] ${lobster.className}`}
    >
      <Image
        className="size-[1.5em]"
        src="/updated-logos/affinote-logo-transparent.svg"
        width={44}
        height={44}
        alt=""
      />
      Affinote
    </Link>
  );
}
