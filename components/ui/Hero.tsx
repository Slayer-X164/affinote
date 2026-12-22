import PaidCustomer from "./PaidCustomer";
import ScrollButton from "./ScrollButton";

export default function Hero({content}:{content:import("@/lib/admin/model").Content}) {
 const title=content.headline.split(" ");
  return (
    <section className="relative isolate mx-auto max-w-[1250px] px-3 pt-8 text-center max-[701px]:pt-6 my-14">
      <div
        aria-hidden
        className="absolute -z-1 h-[150px] opacity-[.78] bg-[radial-gradient(circle,#f4afc7_.85px,transparent_1.2px)] bg-size-[17.5px_17.5px] max-[701px]:h-20 max-[701px]:w-1/4 max-[701px]:bg-size-[12px_12px] top-[26px] left-[2.2%] w-[18%] [mask-image:linear-gradient(143deg,black_48%,transparent_49%)] max-[701px]:top-3"
      />
      <div
        aria-hidden
        className="absolute -z-1 h-[150px] opacity-[.78] bg-[radial-gradient(circle,#f4afc7_.85px,transparent_1.2px)] bg-size-[17.5px_17.5px] max-[701px]:h-20 max-[701px]:w-1/4 max-[701px]:bg-size-[12px_12px] bottom-[62px] right-[2.5%] w-[21%] rotate-180 [mask-image:linear-gradient(154deg,black_46%,transparent_47%)] max-[951px]:h-[110px] max-[701px]:bottom-[30px]"
      />
      <PaidCustomer />
      <h1 className="mt-3 mb-1 text-[clamp(44px,6.28vw,78px)] leading-[1.095] font-[530] tracking-[-.052em] max-[701px]:mt-4 max-[701px]:mb-2.5 max-[701px]:text-[7.9vw] max-[701px]:leading-[1.18]">
        <em className="font-(family-name:--font-playfair-display) text-[1.2em] leading-[1.04] font-semibold tracking-[-.068em] text-[#b8446b] [word-spacing:.07em] max-[701px]:block max-[701px]:text-[1.55em] max-[701px]:leading-[1.18] max-[701px]:tracking-[-.06em]">
          {title.slice(0,2).join(" ")}
        </em>{" "}{title[2]} <br className="max-[701px]:hidden" />{title.slice(3).join(" ")}
      </h1>
      <p className="text-[clamp(16px,1.85vw,21px)] leading-7 text-[#1f1b25] max-[951px]:text-[1.9vw] max-[701px]:mx-auto max-[701px]:max-w-[82%] max-[701px]:text-[15px] max-[701px]:leading-[1.45] max-[701px]:text-balance max-[381px]:text-[14px]">
        {content.subtitle}
      </p>
      <svg
        className="absolute -z-1 w-[min(7.7vw,90px)] fill-none stroke-[#c74758] stroke-[1.65] [stroke-linecap:round] [stroke-linejoin:round] max-[701px]:w-[10vw] max-[701px]:bottom-[117px] top-[173px] left-[7.8%] max-[951px]:left-[5%] max-[951px]:top-[148px] max-[701px]:top-auto max-[701px]:left-[4%]"
        viewBox="0 0 80 80"
        aria-hidden
      >
        <g transform="rotate(-16 37 45)">
          <rect x="13" y="31" width="49" height="10" rx="1.5" />
          <path d="M18 41v24q0 2 2 2h35q2 0 2-2V41M34 31v36m6-36v36M37 31C9 25 24 8 32 21l5 10c1-13 12-19 14-12 2 6-7 10-14 12Z" />
        </g>
        <path d="m58 14 3-10m3 15 9-6m-6 13h9" />
      </svg>
      <svg
        className="absolute -z-1 w-[min(7.7vw,90px)] fill-none stroke-[#c74758] stroke-[1.65] [stroke-linecap:round] [stroke-linejoin:round] max-[701px]:w-[10vw] max-[701px]:bottom-[117px] top-[190px] right-[6.5%] max-[951px]:right-[4.5%] max-[951px]:top-[160px] max-[701px]:top-auto max-[701px]:right-[4%]"
        viewBox="0 0 80 66"
        aria-hidden
      >
        <path d="M2 46q-2-1 0-4l15-24q1-2 3-2l13-4q3-1 4 2l4 14q1 2-1 4L25 56q-1 2-3 1ZM30 19c5-17 12-18 20-13 7 6-8 17-16 9M53 9q11 7 16-2 3-5 8-4" />
        <circle cx="30" cy="20" r="2.2" />
        <path d="M17 42c-1-6-4-14 1-13q4 0 4 6c7-5 11 2 6 4Z" />
      </svg>
      <ScrollButton label={content.button} target={content.link}/>
      <div className="flex items-center justify-center [&>span+span]:before:content-['•'] [&>span+span]:before:mx-[.72em] [&>span+span]:before:text-[.75em] [&>span+span]:before:align-[.12em] mt-[17px] text-[#684f5b] leading-6 max-[701px]:text-[min(3.52vw,14px)] max-[701px]:mt-3 max-[701px]:[&>span+span]:before:mx-[.55em]">
        <span>No Login Required</span>
        <span>Pay Once</span>
        <span>Link Stays Forever</span>
      </div>
    </section>
  );
}
