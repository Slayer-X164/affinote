import { createContext, useContext, type ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";

export const Timeline = createContext<{
  time: MotionValue<number>;
  wipe: MotionValue<number>;
  still: boolean;
} | null>(null);
export function useClock() {
  const clock = useContext(Timeline);
  if (!clock) throw new Error("Missing story timeline");
  return clock;
}

export const clamp = (n: number) => Math.max(0, Math.min(1, n));
export const out = (n: number) => 1 - (1 - clamp(n)) ** 3;
export function spring(n: number) {
  const t = clamp(n);
  return t === 1 ? 1 : 1 - Math.exp(-6 * t) * Math.cos(10 * t);
}
export const wave = (t: number) => Math.sin(t * Math.PI * 2);
export const around = (x: number, y: number, angle: number, scale = 1) =>
  `translate(${x}px,${y}px) rotate(${angle}deg) scale(${scale}) translate(${-x}px,${-y}px)`;

// All motion is sampled from one pausable slide clock, including nested SVG parts.
export function Move({
  children,
  pose,
  alpha,
}: {
  children: ReactNode;
  pose?: (t: number) => string;
  alpha?: (t: number) => number;
}) {
  const { time } = useClock();
  const transform = useTransform(time, (t) => pose?.(t) ?? "none");
  const opacity = useTransform(time, (t) => alpha?.(t) ?? 1);
  return (
    <motion.g
      className="origin-top-left! [transform-box:view-box]!"
      style={{ transform, opacity }}
    >
      {children}
    </motion.g>
  );
}
export function Pop({
  children,
  x = 180,
  y = 350,
  at = 0,
  turn = 0,
  dx = 0,
  dy = 0,
  from = 0,
  duration = 0.72,
  float = 0,
}: {
  children: ReactNode;
  x?: number;
  y?: number;
  at?: number;
  turn?: number;
  dx?: number;
  dy?: number;
  from?: number;
  duration?: number;
  float?: number;
}) {
  return (
    <Move
      alpha={(t) => clamp((t - at) * 9)}
      pose={(t) => {
        const k = 1 - spring((t - at) / duration);
        return (
          `translate(${dx * k}px,${dy * k + wave((t - at) / 4) * float}px) ` +
          around(x, y, turn * k, Math.max(0.001, 1 - (1 - from) * k))
        );
      }}
    >
      {children}
    </Move>
  );
}

export function Ink({
  d,
  at = 0,
  color = "currentColor",
  width = 4,
}: {
  d: string;
  at?: number;
  color?: string;
  width?: number;
}) {
  const { time } = useClock();
  const length = useTransform(time, (t) => clamp((t - at) * 1.6));
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={width}
      pathLength={length}
    />
  );
}
