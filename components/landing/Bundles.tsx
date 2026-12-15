import Image from "next/image";
import type { Bundle, LandingContent } from "@/data/landing";
import SectionTag from "./SectionTag";

function BundleCard({ bundle }: { bundle: Bundle }) {
  const frame = bundle.badge
    ? "w-[367px] rounded-[37px] border-2 border-[#242424] p-[5px]"
    : "w-[353px] rounded-[30px]";

  return (
    <article
      className={`relative max-w-full shadow-[0_4px_26.9px_#1d1d1d24] ${frame}`}
    >
      {bundle.badge && (
        <span
          className="absolute -top-[22px] left-1/2 z-1 flex -translate-x-1/2 items-end gap-[9px] rounded-full
            bg-linear-to-b/srgb from-[#626262] to-black px-[18px] py-2.5 font-(family-name:--font-geist-sans)
            text-[18px] leading-4 font-medium whitespace-nowrap text-white
            before:h-[19px] before:w-5 before:bg-[url(/landing/bundles/crown.svg)] before:bg-contain
            before:bg-center before:bg-no-repeat max-[561px]:text-[16px]"
        >
          {bundle.badge}
        </span>
      )}
      <div
        className="relative isolate flex min-h-[523px] flex-col items-center overflow-clip rounded-[30px] border-4
          border-white bg-[#fbedf9] px-[17px] py-4 text-[#4c092b]
          max-[851px]:px-2.5"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-1 *:absolute *:bg-contain *:bg-center *:bg-no-repeat"
        >
          {bundle.badge ? (
            <>
              <span className="-top-[126px] -left-[143px] h-[257px] w-[277px] -rotate-[163deg] bg-[url(/landing/bundles/wave-wide.svg)]" />
              <span className="top-40 -right-[215px] h-[257px] w-[277px] -rotate-[163deg] bg-[url(/landing/bundles/wave-wide.svg)]" />
            </>
          ) : (
            <>
              <span className="-top-[51px] -left-[136px] h-[302px] w-[178px] rotate-[27deg] bg-[url(/landing/bundles/wave-left.svg)]" />
              <span className="top-[81px] -right-[134px] h-[302px] w-[178px] -rotate-[175deg] bg-[url(/landing/bundles/wave-right.svg)]" />
            </>
          )}
        </div>
        <Image
          className={
            bundle.badge ? "mt-[5px] mb-2 h-32 object-contain" : undefined
          }
          src={`/landing/bundles/${bundle.image}.webp`}
          width={bundle.badge ? 257 : 201}
          height={bundle.badge ? 128 : 134}
          alt=""
          unoptimized
        />
        <h3 className="mt-1.5 mb-[13px] text-[30px] font-bold">
          {bundle.name}
        </h3>
        <span className="w-[139px] rounded-[13px] border border-[#24011521] bg-[#fae7f2] leading-[26px] font-medium shadow-[inset_0_4px_4.7px_#bd699d5c]">
          {bundle.quantity} gifts bundle
        </span>
        <strong className="mt-4 text-[30px] leading-[29px] text-[#c3237c]">
          ₹{bundle.price}
        </strong>
        <small className="text-[12.8px] leading-[29px] text-[#0008]">
          One-time purchase
        </small>
        <ul
          className="mx-auto my-3.5 text-left text-[13.2px] leading-[26.85px] font-medium text-black
            max-[561px]:grid max-[561px]:gap-2.5 max-[561px]:leading-[1.4]"
        >
          {bundle.benefits.map((item) => (
            <li
              className="flex items-center gap-3 before:size-[17px] before:flex-none
                before:bg-[url(/landing/bundles/tick.svg),url(/landing/bundles/circle.svg)] before:bg-center
                before:bg-no-repeat"
              key={item}
            >
              {item}
            </li>
          ))}
        </ul>
        <a
          className="inline-flex min-h-[47px] w-full items-center justify-center gap-[11px] rounded-[17px]
            bg-linear-to-b/srgb from-[#f79dcf] to-[#bb116f] px-[18px] font-(family-name:--font-nunito)
            text-[16.36px] leading-[normal] font-bold text-white shadow-[0_4px_6px_#8151d336]
            before:size-[19px] before:bg-[url(/landing/bundles/cart.svg)] before:bg-contain before:bg-center
            before:bg-no-repeat max-[561px]:mt-auto"
          href={bundle.href}
          aria-label={`Get ${bundle.name} – enquire via contact form`}
        >
          Get {bundle.name}
        </a>
      </div>
    </article>
  );
}

export default function Bundles({
  bundles,
  perks,
}: Pick<LandingContent, "bundles" | "perks">) {
  return (
    <section
      id="bundles"
      className="mt-(--section-gap) overflow-clip rounded-[18px] border border-[#ffc0e4] bg-[#fef7fb]
        bg-[url(/landing/bundles/cat.svg),url(/landing/bundles/books.png),url(/landing/bundles/hearts.svg)]
        bg-size-[min(17.5%,239px)_auto,min(17.2%,236px)_auto,min(10%,136px)_auto]
        bg-position-[right_-22px_bottom_-8px,left_bottom,4.8%_6%] bg-no-repeat px-4 pt-[39px] pb-[43px]
        max-[1251px]:bg-size-[14%_auto,14%_auto,10%_auto]
        max-[851px]:bg-position-[right_-8px_bottom_-6px,left_bottom,4%_3%]
        max-[741px]:bg-size-[130px_auto,115px_auto,13%_auto] max-[741px]:px-2.5 max-[741px]:pt-[30px]
        max-[741px]:pb-[166px]"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute top-0 right-0 h-[362px] w-[344px] bg-[url(/landing/bundles/steps.svg)]
          bg-position-[63px_-205px] bg-no-repeat mask-[url(/landing/bundles/fade.png)] mask-size-[486px_363px]
          mask-no-repeat max-[1101px]:w-1/5 max-[1101px]:bg-size-[270px] max-[1101px]:bg-position-[10px_-99px]
          max-[1101px]:mask-size-[270px_auto]"
      />
      <SectionTag tone="bundles">Bundles</SectionTag>
      <h2
        className="relative mx-auto mt-4 mb-[23px] w-fit max-w-[96%] pr-7 text-[clamp(32px,4.17vw,60px)] font-bold
          text-balance text-[#400925] max-[741px]:pr-0 max-[741px]:text-[36px]
          max-[561px]:text-[32px]"
      >
        Save More with Bundles
        <span
          aria-hidden
          className="absolute -bottom-[13px] left-0 h-4 w-[42%] bg-[url(/landing/bundles/underline.svg)] bg-contain bg-left
            bg-no-repeat max-[741px]:left-[23%]"
        />
        <span
          aria-hidden
          className="absolute -top-1 right-0 h-[43px] w-[42px] bg-[url(/landing/bundles/rays.svg)] bg-contain bg-center
            bg-no-repeat max-[741px]:-right-2.5 max-[741px]:size-[23px]"
        />
      </h2>
      <p className="text-[clamp(17px,1.67vw,24px)] leading-[1.21] text-[#230514b5]">
        Buy multiple Gifts at once and get more value for less
      </p>
      <div
        className="mx-auto mt-[60px] mb-10 flex items-end justify-center gap-[55px]
          max-[1101px]:gap-4 max-[851px]:gap-3 max-[741px]:grid max-[741px]:grid-cols-[minmax(0,373px)]
          max-[741px]:justify-items-center max-[741px]:gap-[54px]"
      >
        {bundles.map((bundle) => (
          <BundleCard key={bundle.name} bundle={bundle} />
        ))}
      </div>
      <ul
        className="flex min-h-[87px] items-center justify-center text-left font-(family-name:--font-nunito) text-[14.79px]
          leading-[21px] font-light max-[1251px]:mx-auto max-[1251px]:grid max-[1251px]:max-w-[540px]
          max-[1251px]:grid-cols-2 max-[1251px]:gap-4 max-[561px]:max-w-[250px] max-[561px]:grid-cols-1"
      >
        {perks.map(({ icon, title, text }) => (
          <li
            className="flex items-center gap-2.5 before:mr-3 before:ml-[22px] before:h-7 before:w-px before:bg-[#0004]
              first:before:hidden max-[1251px]:before:hidden"
            key={title}
          >
            <Image
              alt=""
              src={`/landing/bundles/${icon}.svg`}
              width={25}
              height={25}
              className="size-[25px] object-contain"
            />
            <div>
              <strong className="block text-[16.63px] font-bold">
                {title}
              </strong>
              {text}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
