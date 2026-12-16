import { Star } from "lucide-react";

interface GiftOfferProps {
  rating: number;
  loves: number;
  price: number;
  originalPrice: number;
}

export default function GiftOffer({
  rating,
  loves,
  price,
  originalPrice,
}: GiftOfferProps) {
  return (
    <>
      <div
        className="mt-[17px] mb-[15px] flex flex-wrap items-center gap-1.5 text-[18px] leading-[22px] max-[381px]:gap-1 @max-[340px]:gap-1
        @max-[285px]:mt-3 @max-[285px]:mb-[18px] @max-[285px]:gap-y-0 @max-[285px]:text-xs @max-[285px]:leading-[18px] @max-[215px]:my-2.5"
      >
        <span
          aria-hidden
          className="flex items-center text-[#ffab19] max-[381px]:[&_svg]:w-[15px] @max-[340px]:[&_svg]:w-[15px] @max-[285px]:[&_svg]:size-[13px]"
        >
          {Array.from({ length: 5 }, (_, index) => (
            <Star key={index} size={20} strokeWidth={1} fill="currentColor" />
          ))}
        </span>
        {rating}{" "}
        <small
          className="ml-[7px] text-[13px] font-normal text-[#666] max-[1251px]:ml-0 max-[381px]:text-[11px] @max-[340px]:ml-0 @max-[340px]:text-[11px]
          @max-[285px]:text-[10px] @max-[215px]:basis-full"
        >
          ({loves} people loved this)
        </small>
      </div>
      <div className="mb-[11px] flex items-center gap-[5px] @max-[285px]:gap-1 @max-[165px]:gap-0.5">
        <strong
          className="text-[32px] leading-[43px] font-bold text-[#39296e] max-[381px]:text-[27px]
          @max-[285px]:text-[clamp(18px,11.3cqw,26px)] @max-[285px]:leading-[1.3]"
        >
          ₹{price}
        </strong>
        {originalPrice > price && (
          <>
            <del className="mb-[7px] self-end text-[17px] text-[#888] @max-[285px]:mb-0.5 @max-[285px]:text-[clamp(11px,6cqw,14px)]">
              ₹{originalPrice}
            </del>
            <span
              className="relative ml-auto rounded-[9px] border border-dashed border-[#539764] bg-[#e0f8e4] px-[13px] text-[16px]
              leading-7 font-medium text-[#107330] after:absolute after:-top-3.5 after:-right-3.5 after:size-[17px]
              after:bg-[#5ae375] after:mask-[url(/landing/bundles/rays.svg)] after:mask-contain after:mask-center
              after:mask-no-repeat @max-[285px]:rounded-[6px] @max-[285px]:px-[clamp(4px,3.8cqw,9px)]
              @max-[285px]:text-[clamp(10px,5.2cqw,12px)] @max-[285px]:leading-5
              @max-[285px]:after:-top-2.5 @max-[285px]:after:-right-2.5 @max-[285px]:after:size-3"
            >
              {Math.round(100 * (1 - price / originalPrice))}% off
            </span>
          </>
        )}
      </div>
    </>
  );
}
