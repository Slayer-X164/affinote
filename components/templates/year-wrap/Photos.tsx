import { useId } from "react";
import { motion, useTransform } from "motion/react";
import { Sticker } from "./Bunnies";
import { Hearts } from "./Backdrop";
import { cherry, cream, gold, wrap, Written } from "./Lettering";
import { around, Ink, Move, out, Pop, useClock, wave } from "./timeline";

export function Tape({
  x,
  y,
  at,
  yellow = false,
}: {
  x: number;
  y: number;
  at: number;
  yellow?: boolean;
}) {
  const id = useId();
  return (
    <Pop x={x} y={y} at={at} turn={-12} dy={-30} from={1.5}>
      <pattern id={id} width="20" height="20" patternUnits="userSpaceOnUse">
        <rect width="20" height="20" fill={yellow ? "#ffd243" : "#ef4771"} />
        <path d="M0 5h20M5 0v20" stroke="white" opacity=".5" strokeWidth="10" />
      </pattern>
      <path
        transform={`translate(${x} ${y}) rotate(-5)`}
        fill={`url(#${id})`}
        className="drop-shadow-sm"
        d="M-51-17H51l-2 4 3 4-2 4 2 4-2 4 2 4-3 4 2 6H-51l2-5-3-5 3-5-2-4 2-4-3-5Z"
      />
    </Pop>
  );
}
export function Polaroid({ src, caption }: { src: string; caption?: string }) {
  const memory = caption !== undefined;
  const at = memory ? 0.72 : 2.05;
  const lines = wrap(caption ?? "", 21);
  return (
    <Pop
      x={180}
      y={memory ? 300 : 477}
      at={at}
      turn={memory ? 36 : -19}
      dy={memory ? -50 : -340}
      dx={memory ? 120 : 0}
      from={0.7}
      duration={1}
    >
      <Move
        pose={(t) =>
          `translateY(${wave(t / 4) * 4}px) ` +
          around(
            180,
            464,
            (memory ? -5 : -7) + wave(t / 5) * 1.25,
            memory ? 0.966 : 0.86,
          )
        }
      >
        <g transform={memory ? "translate(20 282)" : "translate(20 333)"}>
          <rect
            width="320"
            height="334"
            fill="#fff6e8"
            rx="9"
            className="drop-shadow-[0_9px_7px_#5e10143d]"
          />
          <svg
            x="11"
            y="12"
            width="298"
            height="254"
            viewBox="0 0 298 254"
            overflow="hidden"
          >
            <Move
              pose={(t) =>
                around(149, 127, wave(t / 7) * 0.7, 1.04 + wave(t / 6) * 0.028)
              }
            >
              <image
                href={src}
                width="298"
                height="254"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label={memory ? "Favourite memory" : "Love growth"}
              />
            </Move>
            {memory && (
              <Move alpha={(t) => 1 - out((t - 1.32) / 1.75)}>
                <rect width="298" height="254" fill="#fff8df" />
              </Move>
            )}
          </svg>
          <path
            fill="white"
            d="M0 14Q2 4 12 5Q17-3 23 0Q33-9 43-2Q53-5 60 0Q69-3 75 4Q91 2 98 8L1 20M250 9Q260-1 269 3Q277-6 284-1Q296-7 303 0Q319 0 320 13Z"
          />
          <Tape x={152} y={4} at={at + 0.65} />
          <Ink
            d={
              memory
                ? "M52 68Q16 47 34 40Q44 36 49 53Q66 24 52 68M64 82Q49 54 66 67Q84 53 64 82"
                : "M32 305Q5 275 25 279L33 289Q57 259 32 305"
            }
            color={cherry}
            at={at + 1.15}
          />
          {memory && (
            <>
              {lines.map((line, i) => (
                <Written
                  key={i}
                  x={117}
                  line={line}
                  width={208}
                  y={
                    lines.length > 2
                      ? 282 + i * 16
                      : (lines.length > 1 ? 291 : 305) + i * 22
                  }
                  size={lines.length > 2 ? 17 : lines.length > 1 ? 23 : 27}
                  at={2.35 + i * 0.65}
                />
              ))}
              <Ink
                d="M44 322Q111 313 185 320"
                color="#ff3562"
                width={3}
                at={3.6}
              />
            </>
          )}
          <g
            transform={
              memory
                ? "translate(221 213) scale(.69)"
                : "translate(239 248) scale(.56)"
            }
          >
            <Sticker camera={memory} />
          </g>
        </g>
      </Move>
    </Pop>
  );
}

const photoHeart =
  "M180 540C145 510 28 440 28 368C28 279 127 265 180 323C233 265 332 279 332 368C332 440 215 510 180 540Z";
export function Portrait({ src }: { src: string }) {
  const { time } = useClock();
  const id = useId();
  const scale = useTransform(time, (t) => out((t - 1.3) / 0.95));
  return (
    <>
      <Move
        pose={(t) =>
          around(180, 403, 0, 1 + 0.02 * Math.max(0, wave(t / 1.65)) ** 4)
        }
      >
        <Pop x={180} y={408} at={1.12} turn={-9}>
          <path
            d={photoHeart}
            fill="#ffabc3"
            stroke={cherry}
            strokeWidth="38"
            strokeLinecap="round"
            strokeDasharray="1 21"
          />
          <path
            d={photoHeart}
            fill="#ffabc3"
            stroke="#ffabc3"
            strokeWidth="31"
            strokeLinecap="round"
            strokeDasharray="1 21"
          />
          <clipPath id={id}>
            <motion.path
              d={photoHeart}
              className="origin-center [transform-box:fill-box]"
              style={{ scale }}
            />
          </clipPath>
          <image
            href={src}
            x="26"
            y="271"
            width="308"
            height="274"
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${id})`}
            role="img"
            aria-label="The person ruling my heart"
          />
        </Pop>
      </Move>
      <Hearts x={57} y={549} at={1.85} />
      <Pop x={284} y={488} at={2.12} turn={-320} dy={45} duration={1}>
        <g
          transform="translate(284 488) rotate(9)"
          stroke={cherry}
          strokeWidth="4"
          strokeLinejoin="round"
          className="drop-shadow-[0_4px_0_white]"
        >
          <path
            fill="#f42e53"
            d="M-25 16L-38 65L-20 57L-10 70L0 34L14 70L24 55L39 62L21 13Z"
          />
          <circle
            r="36"
            fill={gold}
            strokeWidth="10"
            strokeDasharray="1 9"
            strokeLinecap="round"
          />
          <circle r="34" fill={gold} stroke={cream} strokeWidth="3" />
          <text fontSize="42" y="15" fill={cherry} stroke="none">
            #1
          </text>
        </g>
      </Pop>
    </>
  );
}
