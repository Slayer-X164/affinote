import Image from "next/image";
import Link from "next/link";
import type { Templates } from "@/data/template";

export default function TemplateCard({
  id,
  title,
  description,
  previewImg,
  price,
  st_price,
}: (typeof Templates)[number]) {
  return (
    <article className="relative overflow-hidden border border-[#f5ccd7] bg-white motion-safe:transition motion-safe:duration-180 motion-safe:hover:-translate-y-[3px] motion-safe:hover:shadow-[0_10px_26px_#94244d16] flex flex-col rounded-[13px] focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-[#981638]">
      <div className="relative aspect-[1.035] overflow-hidden border-b border-[#f9dbe3] bg-[#ffe8ef]">
        <Image
          className="object-cover"
          src={previewImg}
          alt=""
          fill
          unoptimized
        />
      </div>
      <div className="flex flex-1 mt-2 flex-col px-3.5 pt-[9px] pb-3.5 max-[701px]:px-2.5 max-[701px]:pb-2.5">
        <h3 className="text-[clamp(16px,1.65vw,19px)] leading-[23px] font-bold tracking-[-.035em] max-[701px]:text-[15px] max-[701px]:leading-[19px]">
          {title}
        </h3>
         <p className="mb-3.5 text-[14px] leading-[1.32] text-pretty opacity-70 text-[#342730] max-[701px]:text-[13px]">
          {description}
        </p>
        <div className="my-1 flex items-center gap-[8px] text-[21px] leading-[27px] font-[720] text-[#b8446b] max-[701px]:gap-1 max-[701px]:text-[18px] max-[701px]:leading-[23px]">
          ₹{price}
          {st_price > price && (
            <s className="text-[14px] font-[450] text-[#76616c] max-[701px]:text-[12px]">
              ₹{st_price}
            </s>
          )}
        </div>
       
        <Link
          className="bg-[linear-gradient(112deg,#b74970,#be3e67_50%,#b34c71)] text-white mt-auto rounded-[11px] text-center leading-10 font-[650] after:absolute after:inset-0 max-[701px]:rounded-[9px] max-[701px]:text-[14px] max-[701px]:leading-9"
          href={`/edit/${id}`}
          aria-label={`Use template · ${title}`}
        >
          Use template
        </Link>
      </div>
    </article>
  );
}
