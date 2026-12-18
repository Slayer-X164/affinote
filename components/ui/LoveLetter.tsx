export default function LoveLetter({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox={compact ? "20 -20 170 186" : "0 0 345 151"}
      className="w-full fill-none stroke-[#bf1452] stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
    >
      {compact ? (
        <path strokeWidth="3" d="m137 6 5-21m10 26 16-19m-7 32 19-7" />
      ) : (
        <>
          <path strokeWidth="3" d="m6 37 13 3m-4-22 10 10m9-19 4 14" />
          <path
            strokeDasharray="5 6"
            strokeWidth="1.6"
            d="M178 95c42 2 74-31 69-43-4-9-16-5-17 4-10-11-22 0-11 11 19 21 52 12 81-17"
          />
          <g transform="translate(280 8)">
            <path fill="#fffafb" d="M2 18 58 4 38 42 23 32 14 43 13 27Z" />
            <path fill="#ffd1dd" d="M13 27 58 4 19 31l-5 12Z" />
            <path d="m19 31 4 1" />
          </g>
        </>
      )}
      <g transform="rotate(-8 103 92)">
        <path
          fill="#ffe5e5"
          d="M33 64 63 42h83l30 22v67q0 9-9 9H42q-9 0-9-9Z"
        />
        <rect x="55" y="22" width="100" height="96" rx="8" fill="#fff9f6" />
        {compact ? (
          <path
            fill="#ffabc3"
            d="M104 80C69 58 91 39 104 54c13-15 35 4 0 26Z"
          />
        ) : (
          <path
            stroke="#f5abb3"
            strokeWidth="2.5"
            d="M71 42h68M71 56h68M71 70h28"
          />
        )}
        <path
          fill="#ffebe7"
          d="M33 64 92 98h25l59-34v67q0 9-9 9H42q-9 0-9-9Z"
        />
        <path stroke="#f6afba" d="m36 137 56-39m25 0 56 39" />
        {!compact && (
          <path
            fill="#ffadc1"
            d="M104 114C72 95 92 73 104 90c13-17 34 5 0 24Z"
          />
        )}
      </g>
    </svg>
  );
}
