import { useId } from "react";
import { Caveat, Coiny, Lilita_One } from "next/font/google";
import { motion, useTransform } from "motion/react";
import { Pop, useClock, clamp } from "./timeline";

export const chunky = Coiny({ weight: "400", subsets: ["latin"] });
export const rounded = Lilita_One({ weight: "400", subsets: ["latin"] });
export const pen = Caveat({ weight: "700", subsets: ["latin"] });
export const cherry = "#a00820",
  cream = "#fff1d7",
  gold = "#ffea8c";

export function Lines({
  lines,
  y,
  size,
  at = 0.2,
  step = size * 0.91,
  fill = cherry,
  width = 310,
}: {
  lines: string[];
  y: number;
  size: number;
  step?: number;
  at?: number;
  fill?: string;
  width?: number;
}) {
  return lines.map((line, i) => (
    <Pop
      key={i}
      x={180}
      y={y + i * step - size * 0.4}
      at={at + 0.14 * i}
      turn={i % 2 ? 4 : -4}
      dy={-28}
      from={0.7}
    >
      <text
        x="180"
        y={y + i * step}
        fontSize={size}
        textLength={Math.min(width, line.length * size * 0.52)}
        lengthAdjust="spacingAndGlyphs"
        fill={fill}
      >
        {line}
      </text>
    </Pop>
  ));
}

export function Letters({
  words,
  y,
  size,
  width,
  at,
  snow = false,
}: {
  words: string;
  y: number;
  size: number;
  width: number;
  at: number;
  snow?: boolean;
}) {
  const letters = Array.from(
    new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(words),
    (s) => s.segment,
  );
  const weights = letters.map((c) =>
    c === " "
      ? 0.24
      : c === "I"
        ? 0.88
        : /[il!.,']/.test(c)
          ? 0.48
          : /[mwMW]/.test(c)
            ? 1.22
            : 1,
  );
  const unit = width / weights.reduce((a, b) => a + b, 0);
  return (
    <g className={chunky.className} aria-label={words}>
      {letters.map((c, i) => {
        const w = unit * weights[i],
          x =
            (360 - width) / 2 +
            unit * weights.slice(0, i).reduce((a, b) => a + b, 0) +
            w / 2;
        if (c === " ") return null;
        const top = y - size * (/[A-Zil]/.test(c) ? 0.69 : 0.54);
        const start = at + i * Math.min(0.075, 0.55 / letters.length);
        return (
          <Pop
            key={i}
            x={x}
            y={y - size * 0.3}
            at={start}
            turn={i % 2 ? 18 : -16}
            dy={14}
          >
            <g transform={`rotate(${i % 2 ? 3 : -3} ${x} ${y - size * 0.3})`}>
              <text
                x={x}
                y={y}
                fill={cherry}
                stroke={snow ? cream : cherry}
                strokeWidth={size * (snow ? 0.135 : 0.035)}
                paintOrder="stroke"
                strokeLinejoin="round"
                fontSize={size}
                textLength={w * 1.01}
                lengthAdjust="spacingAndGlyphs"
              >
                {c}
              </text>
              {snow && (
                <Pop x={x} y={top} at={start + 0.47} dy={-9}>
                  <path
                    transform={`translate(${x} ${top}) scale(${w / 85} ${size / 125})`}
                    d="M-34 6Q-31-4-21-4Q-17-12-7-8Q3-15 12-8Q29-9 34 3Q36 13 28 10Q24 4 15 7Q8 2 1 6Q-6 10-12 6Q-18 4-23 11Q-34 17-34 6"
                    fill="white"
                    stroke="#e1e8ff"
                    strokeWidth="1.6"
                  />
                </Pop>
              )}
            </g>
          </Pop>
        );
      })}
    </g>
  );
}

// Balance short phrases and break even uninterrupted names within the paper.
export function wrap(text: string, limit: number) {
  const lines: string[] = [];
  for (const paragraph of text.trim().split(/\n+/)) {
    let line = "";
    for (const word of paragraph.trim().split(/\s+/)) {
      if (line && Array.from(line + " " + word).length > limit) {
        lines.push(line);
        line = "";
      }
      const chars = Array.from(word);
      while (chars.length > limit) lines.push(chars.splice(0, limit).join(""));
      line += (line ? " " : "") + chars.join("");
    }
    if (line) lines.push(line);
  }
  return lines;
}

export function Written({
  line,
  y,
  size,
  width,
  at,
  x = 180,
  duration = 0.8,
  script = true,
}: {
  line: string;
  y: number;
  size: number;
  width: number;
  at: number;
  x?: number;
  duration?: number;
  script?: boolean;
}) {
  const id = useId();
  const { time } = useClock();
  const length = Math.min(width, line.length * size * (script ? 0.42 : 0.5));
  const reveal = useTransform(time, (t) => {
    const progress = clamp((t - at) / duration);
    const steps = Math.max(1, line.length);
    return (
      (script ? progress : Math.floor(progress * steps) / steps) * (length + 16)
    );
  });
  return (
    <>
      <clipPath id={id}>
        <motion.rect
          x={x - length / 2 - 8}
          y={y - size}
          width={reveal}
          height={size * 1.4}
        />
      </clipPath>
      <text
        clipPath={`url(#${id})`}
        x={x}
        y={y}
        fill={cherry}
        fontSize={size}
        className={script ? pen.className : undefined}
        textLength={length}
        lengthAdjust="spacingAndGlyphs"
      >
        {line}
      </text>
    </>
  );
}
