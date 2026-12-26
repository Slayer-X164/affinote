import { motion, useTransform } from "motion/react";
import { Move, Pop, around, wave, useClock, clamp } from "./timeline";

export const heart =
  "M0 13 C-6 8 -20 -2 -13 -10 Q-6 -17 0 -7 Q7 -17 13 -10 C20 -2 6 8 0 13Z";
const fur = "#fff6e4",
  outline = "#590e1d",
  red = "#f52746";

function Bunny({
  girl = false,
  mode,
}: {
  girl?: boolean;
  mode: "mail" | "text" | "hat" | "camera" | "peek";
}) {
  const scarf = girl ? "#ffd467" : mode === "text" ? "#ef3047" : "#8ab5e5";
  const phase = girl ? 0.36 : 0;
  const { time } = useClock();
  // Bend the ear tips while keeping their joins with the face stationary.
  const head = useTransform(time, (t) => {
    const left = 11 * Math.max(0, wave(t / 3 + phase)) ** 6;
    const right = 9 * Math.max(0, wave(t / 3 + phase + 0.06)) ** 6;
    return `M42 59C${-9 - left} 19 ${30 - left} -9 58 44C${35 + right} -6 ${91 + right} -7 83 48C128 52 148 112 103 118Q67 126 31 115C-1 107 9 73 42 59Z`;
  });
  const text = mode === "text";
  return (
    <g
      stroke={outline}
      strokeWidth="4"
      fill={fur}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="70" cy="148" rx="46" ry="38" />
      <path fill={scarf} d="M34 110Q18 121 12 163l25 8 13-53Z" />
      <path
        stroke="#fff7ee"
        strokeWidth="3"
        d="M22 140l19 6m-22 1 19 6M31 132l-7 31"
        opacity=".85"
      />
      <path
        strokeWidth="2.6"
        d="M12 164l-2 6m8-4-2 6m9-4-1 6m8-5-2 6m7-4-2 6"
      />
      <path
        fill={scarf}
        d="M25 105Q72 121 116 103Q130 113 119 128Q72 144 23 126Q13 116 25 105Z"
      />
      <path
        stroke="#fff5db"
        strokeWidth="4"
        opacity=".8"
        d="M24 118Q71 133 117 116"
      />
      <Move pose={(t) => around(70, 114, wave(t / 3 + phase) * 2)}>
        <motion.path d={head} />
        <g stroke="none" fill="#ffabb5">
          <ellipse cx="43" cy="97" rx="9" ry="6" />
          <ellipse cx="113" cy="94" rx="8" ry="6" />
        </g>
        <Move
          pose={(t) =>
            `translateY(86px) scaleY(${1 - 0.96 * Math.max(0, wave(t / 3.1 + phase)) ** 180}) translateY(-86px)`
          }
        >
          {girl ? (
            <path d="M50 88q6-10 13 0m32-2q5-9 11 0" fill="none" />
          ) : (
            <>
              <path d="m51 83 10 3-9 5" fill="none" />
              <circle cx="103" cy="84" r="3.4" fill={outline} />
            </>
          )}
        </Move>
        {girl ? (
          <path d="M72 92q6 9 12 0" fill="none" />
        ) : (
          <path
            fill="#ff6f89"
            strokeWidth="3"
            d="M71 91q6 4 14-2Q84 111 77 103Q73 101 71 91Z"
          />
        )}
        {girl && (
          <g
            transform="translate(39 54) rotate(-26)"
            fill={red}
            strokeWidth="3.5"
          >
            <path d="M0 0Q-20-22-23-4T0 5Q23 18 22-2T0 0" />
            <circle r="7" />
          </g>
        )}
        {mode === "hat" && (
          <Pop x={88} y={47} at={6.05} dy={-40} turn={22}>
            <g transform="translate(70 46) rotate(-14)">
              <path fill={scarf} d="M-20 1 0-54 20 1Q0 11-20 1Z" />
              <path stroke="#fff7cd" d="M-12-13 8-25M-8-26 3-34" />
              <path
                stroke="#ffe58b"
                strokeWidth="6"
                d="M0-66v24m-12-12h24m-20-8 16 16m-16 0 16-16"
              />
            </g>
          </Pop>
        )}
      </Move>
      {text && (
        <>
          <ellipse cx="51" cy="179" rx="19" ry="14" />
          <ellipse cx="107" cy="176" rx="20" ry="16" />
        </>
      )}
      <Move pose={(t) => around(84, 142, wave(t / 1.5 + phase) * 4)}>
        {text && (
          <g transform="translate(83 144) rotate(9)">
            <rect
              x="-19"
              y="-27"
              width="38"
              height="58"
              rx="7"
              fill="#ff91ab"
            />
            <circle cy="-17" r="2" fill={outline} />
            <path transform="scale(.46)" d={heart} fill={red} />
          </g>
        )}
        {mode === "camera" && (
          <g fill={red}>
            <rect x="31" y="119" width="86" height="47" rx="8" />
            <path d="M45 118v-9h19v9M34 134h80" />
            <circle cx="81" cy="145" r="19" />
            <circle cx="81" cy="145" r="12" fill={outline} />
            <circle cx="85" cy="140" r="4" fill="white" stroke="none" />
          </g>
        )}
        {mode !== "mail" &&
          [0, 1].map((i) => (
            <ellipse
              key={i}
              cx={(text ? 59 : 30) + i * (text ? 48 : 84)}
              cy={text || mode === "camera" ? 148 : 137}
              rx="17"
              ry="14"
            />
          ))}
      </Move>
    </g>
  );
}

export function Couple({ mode }: { mode: "mail" | "text" | "hat" }) {
  const { wipe } = useClock();
  const flap = useTransform(
    wipe,
    (p) =>
      `translateY(142px) scaleY(${1 - 2 * clamp(p * 3)}) translateY(-142px)`,
  );
  const mail = mode === "mail",
    text = mode === "text";
  const at = mail ? 0.96 : text ? 1.7 : 5.65;
  return (
    <>
      {mail && (
        <motion.path
          className="origin-top-left! [transform-box:view-box]!"
          style={{ transform: flap }}
          fill="#fc6171"
          stroke={outline}
          strokeWidth="4"
          d="M35 142L150 224L265 142Z"
        />
      )}
      {[false, true].map((girl, i) => (
        <Pop
          key={i}
          x={girl ? 218 : 82}
          y={155}
          at={at + i * 0.12}
          from={0.85}
          dx={mail ? 0 : girl ? 220 : -220}
          dy={mail ? 100 : 20}
          turn={girl ? 12 : -12}
        >
          <Move
            pose={(t) =>
              `translateY(${wave(t / 2 + i * 0.24) * 2.5}px) ` +
              around(
                girl ? 207 : 90,
                133,
                (girl ? -1 : 1) * (text ? 0 : 5 + wave(t / 4) * 2.5),
              )
            }
          >
            <g
              transform={
                girl
                  ? `translate(${text ? 300 : 278} 0) scale(-1 1)`
                  : `translate(${text ? 0 : 22} 0)`
              }
            >
              <Bunny mode={mode} girl={girl} />
            </g>
          </Move>
        </Pop>
      ))}
      {mail && (
        <g stroke={outline} strokeWidth="4" strokeLinejoin="round">
          <rect x="35" y="134" width="230" height="94" rx="10" fill={red} />
          <path
            d="M36 140L150 206L264 140M37 225L122 190M264 225L178 190"
            stroke={outline}
            fill="none"
          />
          <path
            fill={fur}
            transform="translate(150 181) scale(1.5)"
            strokeWidth="3"
            d={heart}
          />
          {[false, true].map((right, i) => (
            <Pop key={i} x={right ? 226 : 68} y={139} at={1.1}>
              <g transform={right ? "translate(299 0) scale(-1 1)" : undefined}>
                <path
                  d="M44 116 Q60 125 100 126 L103 139 L79 140 L70 179 L38 168Z"
                  fill={right ? "#ffd46b" : "#91bce2"}
                />
                <path
                  d="M44 139l30 9m-31-1 29 9M57 140l-6 27M47 128l39 7"
                  strokeWidth="3"
                  stroke="white"
                  opacity=".78"
                />
                <path
                  d="M39 168l-2 5m10-3-2 6m10-3-2 6m10-4-2 6"
                  strokeWidth="3"
                />
              </g>
            </Pop>
          ))}
          {[99, 133, 167, 201].map((x) => (
            <Pop key={x} x={x} y={138} at={1.2}>
              <ellipse fill={fur} cx={x} cy="138" rx="17" ry="14" />
            </Pop>
          ))}
        </g>
      )}
      {text && (
        <Pop x={150} y={25} at={2.35}>
          <path
            d="M122 33C88-27 212-27 178 33L182 51L164 43Q150 48 136 43L118 51Z"
            fill={fur}
            stroke={outline}
            strokeWidth="4"
          />
          <Pop x={150} y={20} at={2.62}>
            <path d={heart} transform="translate(150 21)" fill={red} />
          </Pop>
        </Pop>
      )}
    </>
  );
}

export function Sticker({ camera = false }: { camera?: boolean }) {
  return (
    <Pop x={65} y={135} at={camera ? 2.1 : 2.75} turn={-35} dy={30}>
      <g
        transform="translate(140 0) scale(-1 1)"
        className="drop-shadow-[0_3px_0_white]"
      >
        <Bunny mode={camera ? "camera" : "peek"} />
      </g>
    </Pop>
  );
}
