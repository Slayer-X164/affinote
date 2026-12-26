import { motion, useTransform } from "motion/react";
import { Move, around, clamp, out, wave, useClock } from "./timeline";
import { heart } from "./Bunnies";

export const colors = [
  "#ffabc9",
  "#ca1434",
  "#ffe692",
  "#c9dcf6",
  "#fff4d5",
  "#a5092c",
  "#ffb8d1",
];
const pick = (i: number) => ((i * 137 + 53) % 233) / 233;
const indices = (count: number) => Array.from({ length: count }, (_, i) => i);

export function Flake() {
  return (
    <g fill="none" stroke="#fffdfa" strokeWidth="3" strokeLinecap="round">
      {indices(6).map((i) => (
        <path
          key={i}
          transform={`rotate(${60 * i})`}
          d="M0 0V-20M-5-15 0-10 5-15"
        />
      ))}
    </g>
  );
}
export function Ground({ y = 700 }: { y?: number }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <path
        fill="#fffafa"
        d="M-10 20V-53Q10-62 27-35Q37-43 60-19Q130 0 180-5Q249 2 303-24Q315-45 332-38Q342-58 370-54V20Z"
      />
      <path
        fill="#a6c9ed"
        d="M0 0v-36q12-8 27 19q8-12 64 17M360 0v-41q-18 9-24 27q-22-9-56 14"
      />
      {[0, 1].map((i) => (
        <g
          key={i}
          transform={i ? "translate(335 -20) scale(-1 1)" : "translate(24 -20)"}
        >
          <path
            stroke="#91b6dc"
            strokeWidth="4"
            d="M0 0L-6-48M-2-16L-17-32M-3-26L8-38"
          />
          <path
            stroke="white"
            strokeWidth="3"
            d="M-2 0L-8-50M-4-15L-20-33M-4-30L7-41"
          />
        </g>
      ))}
    </g>
  );
}
export function Hearts({
  x,
  y,
  at,
  burst = false,
}: {
  x: number;
  y: number;
  at: number;
  burst?: boolean;
}) {
  return indices(burst ? 10 : 4).map((i) => {
    const a = i * 0.628,
      phase = (t: number) =>
        burst ? clamp((t - at) / 0.95) : ((t - at + i * 0.93) % 3.7) / 3.7;
    return (
      <Move
        key={i}
        alpha={(t) => (t < at ? 0 : Math.sin(phase(t) * Math.PI))}
        pose={(t) => {
          const p = phase(t);
          return `translate(${x + (burst ? Math.sin(a) * out(p) * 160 : wave(p + i) * 22 + (i % 2 ? 18 : -18))}px,${y - (burst ? Math.cos(a) * out(p) * 120 : p * 100)}px) rotate(${wave(i + p) * 26}deg) scale(${0.42 + pick(i) * 0.4})`;
        }}
      >
        <path
          d={heart}
          fill={i % 2 ? "#ff4868" : "#fff1ce"}
          stroke="#910725"
          strokeWidth="3"
        />
      </Move>
    );
  });
}
function Fireworks() {
  return [
    [38, 68],
    [314, 68],
    [46, 490],
    [318, 461],
  ].map(([x, y], i) => {
    const progress = (t: number) => ((t - 2.38 - i * 0.44) % 2.7) / 2.7;
    return (
      <Move
        key={x}
        alpha={(t) => (t < 2.38 + i * 0.44 ? 0 : clamp(2 - progress(t) * 2.5))}
        pose={(t) => around(x, y, progress(t) * 20, out(progress(t) * 2))}
      >
        <g
          transform={`translate(${x} ${y})`}
          stroke="#ffe17b"
          opacity=".83"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        >
          {indices(14).map((j) => (
            <path
              key={j}
              d={j % 2 ? "M0-8Q-3-46 8-58" : "M0-9Q-2-26 4-38"}
              transform={`rotate(${(j * 360) / 14})`}
            />
          ))}
        </g>
      </Move>
    );
  });
}
export function Backdrop({ index }: { index: number }) {
  const { still } = useClock();
  const red = index === 1 || index === 5;
  return (
    <svg
      viewBox="0 0 360 700"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 size-full"
      aria-hidden
    >
      <rect width="360" height="700" fill={colors[index]} />
      {index === 4 ? (
        <Move pose={(t) => `translate(${(t * 5) % 40}px,${(t * 5) % 40}px)`}>
          <rect
            x="-40"
            y="-40"
            width="420"
            height="760"
            fill="url(#yellowCheck)"
          />
        </Move>
      ) : (
        <Move pose={(t) => around(180, 310, t * 2.2)}>
          <g
            opacity={red ? 0.045 : index === 2 ? 0.08 : 0.19}
            transform="translate(180 310)"
            fill="#fffaf0"
          >
            {indices(18).map((i) => (
              <path
                d="M0 0L-45-520H45Z"
                transform={`rotate(${20 * i})`}
                key={i}
              />
            ))}
          </g>
        </Move>
      )}
      {index === 5 && <Fireworks />}
      {indices(still ? 10 : 26).map((i) => {
        const x = pick(i) * 360,
          y = pick(i * 19) * 780;
        const party = index === 5 && i % 2 === 0;
        return (
          <Move
            key={i}
            alpha={party ? (t) => clamp((t - 2.34) * 4) : undefined}
            pose={(t) => {
              const p = (y / 780 + t * (0.05 + pick(i * 9) * 0.12)) % 1;
              const drop = party ? ((t - 2.34) * 0.36 + pick(i)) % 1 : p;
              return `translate(${x + wave(i * 0.37 + t * 0.21) * (6 + pick(i) * 14)}px,${780 * (party ? Math.max(0, drop) ** 1.65 : p) - 40}px) rotate(${t * (40 + pick(i) * 110)}deg)`;
            }}
          >
            <rect
              opacity={0.4 + pick(i * 6) * 0.6}
              width={2 + pick(i) * 4}
              height={party ? 10 : 2 + pick(i) * 4}
              rx="1"
              fill={party ? "#ffe777" : "#fff"}
            />
          </Move>
        );
      })}
      {(index === 0 || index === 3 || index === 1) &&
        [
          [40, 92],
          [319, 76],
          [31, 380],
          [332, 351],
          [19, 534],
        ].map(([x, y], i) => (
          <Move
            key={x}
            pose={(t) =>
              `translate(${x + wave(t / 5 + i * 0.31) * 8}px,${y + wave(i * 0.43 + t / 6) * 8}px) rotate(${t * 13}deg) scale(${0.55 + pick(i) * 0.55})`
            }
          >
            <Flake />
          </Move>
        ))}
      {[
        [25, 202],
        [332, 223],
        [38, 323],
        [322, 539],
        [14, 554],
      ].map(([x, y], i) => (
        <Move
          key={x}
          pose={(t) =>
            `translate(${x}px,${y}px) scale(${0.7 + wave(i * 0.37 + t / 2.5) * 0.3})`
          }
        >
          <path
            d="M0-16Q2-2 13 0Q2 2 0 16Q-2 2-13 0Q-2-2 0-16Z"
            stroke={red ? "#fff6dc" : "#9d1429"}
            strokeWidth="3"
            fill={red ? "#ffce6e" : "#fff7de"}
          />
        </Move>
      ))}
      {index !== 2 && <Ground />}
    </svg>
  );
}

export function ForegroundSnow() {
  return indices(8).map((i) => (
    <Move
      key={i}
      pose={(t) => {
        const y = (pick(i) * 760 + t * (66 + pick(i * 7) * 64)) % 760;
        return `translate(${pick(i * 17) * 360 + wave(t / 4 + i * 0.21) * 19}px,${y - 30}px)`;
      }}
    >
      <circle
        r={1.2 + pick(i * 9) * 2.1}
        fill="#fff"
        opacity={0.38 + 0.48 * pick(i)}
      />
    </Move>
  ));
}

function Burst({ i }: { i: number }) {
  const { wipe } = useClock();
  const transform = useTransform(wipe, (t) => {
    const a = (i * 2 * Math.PI) / 9,
      p = out(t * 1.9);
    return `translate(${180 + Math.sin(a) * 165 * p}px,${462 + Math.cos(a) * 175 * p - 55 * p}px) rotate(${i * 53 * p}deg) scale(${Math.sin(p * Math.PI * 0.75)})`;
  });
  return (
    <motion.path
      className="origin-top-left! [transform-box:view-box]!"
      style={{ transform }}
      d={heart}
      fill={i % 2 ? "#fc3759" : "#fff0d6"}
      stroke="#990828"
      strokeWidth="2"
    />
  );
}

export function Wipe({ to }: { to: number }) {
  const { wipe } = useClock();
  const transform = useTransform(wipe, (t) => {
    const p = clamp((t - (to === 1 ? 0.22 : 0)) / (to === 1 ? 0.78 : 1));
    if (to === 1 || to === 0 || to === 6)
      return around(180, to === 1 ? 475 : 350, 0, p ** 2);
    if (to === 2) return `translateX(${(1 - p) * -900}px)`;
    if (to === 3) return `translateY(${(1 - p) * 850}px)`;
    if (to === 4)
      return `translate(${(1 - p) * 550}px,${(1 - p) * 150}px) rotate(${(1 - p) * 14}deg)`;
    return "none";
  });
  const opacity = useTransform(wipe, (t) => (to === 5 ? clamp(t * 2.5) : 1));
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full"
      viewBox="0 0 360 700"
      preserveAspectRatio="none"
    >
      {to === 1 && indices(9).map((i) => <Burst key={i} i={i} />)}
      <motion.g
        className="origin-top-left! [transform-box:view-box]!"
        style={{ transform, opacity }}
        fill={colors[to]}
      >
        {to === 1 ? (
          <path transform="translate(180 475) scale(125)" d={heart} />
        ) : to === 0 || to === 6 ? (
          <circle cx="180" cy="350" r="430" />
        ) : to === 2 ? (
          <circle cx="60" cy="350" r="525" />
        ) : to === 3 ? (
          <>
            <path d="M-10-10Q100-110 210-35T380-50V750H-10Z" />
            {indices(8).map((i) => (
              <g key={i} transform={`translate(${i * 53} -35) scale(2)`}>
                <Flake />
              </g>
            ))}
          </>
        ) : (
          <rect
            x="-20"
            y="-20"
            width="420"
            height="800"
            fill={to === 5 ? "white" : "url(#yellowCheck)"}
          />
        )}
      </motion.g>
    </svg>
  );
}
