"use client";

export default function ScrollButton({label,target}:{label:string;target:string}) {
  return (
    <button
      className="bg-[linear-gradient(112deg,#b74970,#be3e67_50%,#b34c71)] text-white motion-safe:transition motion-safe:duration-180 motion-safe:hover:-translate-y-[3px] motion-safe:hover:shadow-[0_10px_26px_#94244d16] relative mt-[68px] min-h-[52px] w-[268px] wrap-anywhere px-3 py-2 max-w-full cursor-pointer rounded-[15px] text-[21px] font-bold tracking-[-.014em] hover:brightness-93 max-[701px]:mt-[58px] max-[701px]:min-h-[46px] max-[701px]:w-[220px] max-[701px]:text-[18px]"
      onClick={() =>
        document.getElementById(target.slice(1))?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "instant"
            : "smooth",
        })
      }
    >
      <svg
        className="absolute bottom-[calc(100%-7px)] left-1/2 w-[110px] -translate-x-1/2 max-[701px]:bottom-[calc(100%-6px)] max-[701px]:w-[92px]"
        viewBox="0 0 110 70"
        aria-hidden
      >
        <g
          strokeWidth="1.9"
          strokeLinejoin="round"
          strokeLinecap="round"
          stroke="#88434a"
          fill="#fff7ea"
        >
          <g transform="rotate(-8 51 44)">
            <rect x="15" y="24" width="67" height="40" rx="5" />
            <path d="m17 28 27 18q5 4 10 0l26-18" stroke="#f4a78b" />
            <path d="m18 61 20-17m41 17L59 44" stroke="#fdd5bc" />
            <ellipse
              cx="32"
              cy="49"
              rx="5"
              ry="3.4"
              fill="#ffb6af"
              stroke="none"
            />
            <ellipse
              cx="65"
              cy="49"
              rx="5"
              ry="3.4"
              fill="#ffb6af"
              stroke="none"
            />
            <g fill="#32191d" stroke="none">
              <ellipse cx="36" cy="42" rx="2.8" ry="3.4" />
              <ellipse cx="61" cy="42" rx="2.8" ry="3.4" />
            </g>
            <path stroke="#32191d" d="M44 47q2 3 4-1 2 4 5 1m-6-2h2l-1 1Z" />
          </g>
          {[6, 74].map((x) => (
            <g key={x} transform={`translate(${x} 51)`}>
              <path d="M0 10C0 1 14-2 18 8Q21 16 12 14Q9 17 6 14Q0 16 0 10Z" />
              <path d="M6 14v-3m6 3v-3" />
            </g>
          ))}
          <path stroke="#b04b62" d="M74 10 73 3m17 13 4-7m2 12 7-4m-4 11 8 1" />
        </g>
      </svg>
      {label}
    </button>
  );
}
