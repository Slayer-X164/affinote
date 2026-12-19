export function HeadingAccent({ children }: { children: string }) {
  return (
    <em className="relative  inline-block text-[#bd3062]">
      {children}
      <svg
        aria-hidden
        viewBox="0 0 42 38"
        className="absolute -top-[.27em] -right-[.57em] w-[.7em] fill-none stroke-current stroke-3 [stroke-linecap:round]"
      >
        <path d="m4 19 3-15m10 20 10-12m-1 22 13-5" />
      </svg>
    </em>
  );
}

export default function LandingHeading({
  title,
  accent,
}: {
  title: string;
  accent: string;
}) {
  return (
    <h2 className="font-(family-name:--font-playfair-display) text-[clamp(32px,5.9vw,68px)] leading-[1.12] font-[550] tracking-[-.028em] text-[#100d10] max-[701px]:text-[min(8.25vw,46px)]">
      {title} <HeadingAccent>{accent}</HeadingAccent>
    </h2>
  );
}
