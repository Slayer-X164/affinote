import Image from "next/image";
import Link from "next/link";
import { lobster } from "@/app/font";

export default function Brand({ footer = false,brand="Affinote",logo }: { footer?: boolean;brand?:string;logo?:string }) {
  const size = footer
    ? "text-[clamp(42px,5.7vw,68px)] text-[#bb1855]"
    : "text-[30px] text-[#b8446b] max-[701px]:gap-[3px] max-[701px]:text-[25px] max-[381px]:text-[21px]";
  return (
    <Link
      href="/"
      className={`flex items-center gap-[5px] leading-none ${size} ${lobster.className}`}
    >
      <Image
        className={footer ? "size-[1.35em] -my-[.15em]" : "size-[1.5em]"}
        src={logo||"/updated-logos/affinote-logo-transparent.svg"}
        width={44}
        height={44}
        alt=""
      />
      {brand}
    </Link>
  );
}
