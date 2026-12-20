interface GiftOfferProps {
  price: number;
  originalPrice: number;
}

export default function GiftOffer({ price, originalPrice }: GiftOfferProps) {
  return (
    <div className="mt-4 mb-[11px] flex items-center gap-[5px] @max-[285px]:gap-1 @max-[165px]:gap-0.5">
      <strong
        className="text-[2.1em] leading-[1.35] font-bold text-[#39296e] max-[381px]:text-[27px]
          @max-[285px]:text-[clamp(18px,11.3cqw,26px)] @max-[285px]:leading-[1.3]"
      >
        ₹{price}
      </strong>
      {originalPrice > price && (
        <>
          <del className="mb-[7px] self-end text-[1.12em] text-[#888] @max-[285px]:mb-0.5 @max-[285px]:text-[clamp(11px,6cqw,14px)]">
            ₹{originalPrice}
          </del>
          <span
            className="relative ml-auto rounded-[9px] border border-dashed border-[#539764] bg-[#e0f8e4] px-[13px] text-[1.05em]
              leading-[1.7] font-medium text-[#107330] after:absolute after:-top-3.5 after:-right-3.5 after:size-[17px]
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
  );
}
