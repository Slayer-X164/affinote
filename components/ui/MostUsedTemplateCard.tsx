import Image from "next/image";
import Link from "next/link";
import { Crown } from "lucide-react";

type Props = { id: string; title: string; previewImg: string };

export default function MostUsedTemplateCard({ id, title, previewImg }: Props) {
  return (
    <Link
      href={`/edit/${id}`}
      className="relative overflow-hidden border border-[#f5ccd7] bg-[#fff9fa] motion-safe:transition motion-safe:duration-180 motion-safe:hover:-translate-y-[3px] motion-safe:hover:shadow-[0_10px_26px_#94244d16] rounded-[15px] aspect-[1.54] min-[701px]:nth-2:aspect-auto max-[701px]:flex-[0_0_min(69vw,300px)] max-[701px]:snap-start"
      aria-label={title}
    >
      <Image
        className="object-cover"
        src={previewImg}
        alt={title}
        fill
        unoptimized
        loading="eager"
      />
      {(id === "apology-for-gf" || id === "apology-for-bf-gf") && (
        <span className="bg-linear-to-r from-rose-950 to-[#be3e67] mt-2 text-white absolute top-0 right-1.5 flex h-[26px] items-center gap-[5px] rounded-full px-2.5 text-[13px] font-[650]">
          <Crown className="text-[#ffc761]" size={15} fill="currentColor" />{" "}
          Popular
        </span>
      )}
    </Link>
  );
}
