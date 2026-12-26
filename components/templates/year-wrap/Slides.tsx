import { motion, useTransform } from "motion/react";
import { wrapDefaults } from "@/data/template";
import { Couple, heart, Sticker } from "./Bunnies";
import { Hearts } from "./Backdrop";
import {
  cherry,
  cream,
  gold,
  chunky,
  Letters,
  Lines,
  Written,
  wrap,
} from "./Lettering";
import { Polaroid, Portrait, Tape } from "./Photos";
import { around, clamp, Ink, Move, out, Pop, useClock, wave } from "./timeline";

export type WrapData = typeof wrapDefaults & {
  receiverName: string;
  senderName: string;
  lovePhoto: string;
  portraitPhoto: string;
  memoryPhoto: string;
};

function Welcome({ name }: { name: string }) {
  const { wipe } = useClock();
  const lift = useTransform(wipe, (p) => -80 * out(p * 2));
  return (
    <>
      <Pop x={151} y={106} dy={-160} turn={22} at={0.12} from={0.85}>
        <g transform="translate(151 106) rotate(-13)">
          <ellipse
            rx="59"
            ry="31"
            fill="#e31434"
            stroke="#890921"
            strokeWidth="4"
          />
          <path
            d="M-50-14Q-48-24-38-24Q-28-35-15-33Q-5-39 3-34Q13-39 25-32Q41-32 47-21Q19-31-2-26Q-35-27-50-14"
            fill="white"
          />
          <text y="13" fontSize="36" fill={cream}>
            2026
          </text>
        </g>
      </Pop>
      <Letters words="Year" y={222} at={0.28} width={271} size={137} snow />
      <Letters words="Wrap" y={316} at={0.55} width={305} size={135} snow />
      <Hearts at={1.3} x={188} y={430} />
      <Pop y={485} at={0.66} dy={280} from={0.74}>
        <g transform="translate(30 333) scale(1 .95)">
          <Couple mode="mail" />
        </g>
      </Pop>
      <motion.g style={{ y: lift }}>
        <path
          d={heart}
          fill={cream}
          transform="translate(180 505) scale(1.25)"
        />
      </motion.g>
      <Lines
        lines={["A little recap of us"]}
        y={name ? 578 : 588}
        size={34}
        at={1.48}
      />
      {name && (
        <Written
          line={"For " + name}
          width={186}
          size={23}
          y={603}
          x={180}
          at={1.7}
        />
      )}
      <Ink
        d="M209 86l9-14m0 22 15-5M69 456l-12-6m13 17-15 2M288 450l14-11m-11 22 16-3"
        at={1.12}
        color={cherry}
      />
    </>
  );
}
function Growth({ target, src }: { target: number; src: string }) {
  const { time } = useClock();
  const value = useTransform(
    time,
    (t) => Math.round(target * out((t - 0.56) / 1.57)) + "%",
  );
  return (
    <>
      <Lines
        lines={["My love for you", "grew by"]}
        y={115}
        size={41}
        fill={cream}
      />
      <Pop at={0.52} y={223} turn={15}>
        <Move
          pose={(t) =>
            around(180, 233, -5, 1 + 0.06 * wave(t * 3) * clamp(2.38 - t))
          }
        >
          <motion.text
            className={chunky.className}
            x="180"
            y="260"
            fontSize={126}
            textLength={Math.min(313, (String(target).length + 1) * 90)}
            lengthAdjust="spacingAndGlyphs"
            fill={gold}
            stroke={gold}
            strokeWidth="4"
          >
            {value}
          </motion.text>
        </Move>
      </Pop>
      <Ink
        d="M116 269C186 295 219 247 201 255C174 269 250 303 322 246M302 249L323 243L325 267"
        color={cream}
        at={1.52}
      />
      <Lines lines={["this year."]} y={318} size={38} fill={cream} at={1.75} />
      <Polaroid src={src} />
      <Hearts burst x={180} y={223} at={2.13} />
    </>
  );
}
function Person({ src }: { src: string }) {
  return (
    <>
      <Lines lines={["The person ruling", "my heart"]} y={110} size={35} />
      <Letters words="YOU" size={151} width={277} y={257} at={0.48} />
      <Ink
        d="M276 144L280 113L293 130L308 116L309 138L333 134L321 161Z"
        color={cherry}
        at={0.95}
      />
      <Portrait src={src} />
      <Lines
        lines={["No competition,", "obviously."]}
        y={589}
        size={35}
        at={2.6}
      />
      <g transform="translate(259 618) scale(.69)">
        <Sticker />
      </g>
    </>
  );
}
function Phrase({ phrase, caption }: { phrase: string; caption: string }) {
  const lines = wrap(
    phrase,
    Math.min(9, Math.max(6, Math.ceil(phrase.length / 2))),
  );
  const lower = wrap(caption, Math.max(21, Math.ceil(caption.length / 3)));
  const height = Math.min(100, 191 / lines.length);
  return (
    <>
      <Lines lines={["My most", "used phrase"]} size={40} y={106} />
      <Move alpha={(t) => clamp((1.16 - t) * 7)}>
        {[153, 180, 207].map((x) => (
          <Move
            key={x}
            pose={(t) => `translateY(${wave(t * 2 + x * 0.01) * 6}px)`}
          >
            <circle cx={x} cy="237" r="8" fill={cherry} />
          </Move>
        ))}
      </Move>
      {lines.map((line, i) => (
        <Letters
          key={i}
          words={line}
          size={height * 1.29}
          width={Math.min(278, line.length * height * 0.77)}
          y={246 + (i + 1 - lines.length / 2) * height}
          at={1.1 + (i * 0.9) / lines.length}
          snow
        />
      ))}
      <Pop at={2.05} x={304} y={323}>
        <path
          d={heart}
          fill={cherry}
          stroke={cream}
          strokeWidth="4"
          transform="translate(333 315) rotate(15) scale(.98)"
        />
      </Pop>
      <g transform="translate(30 371)">
        <Couple mode="text" />
      </g>
      <Hearts at={2.7} x={295} y={430} />
      <path
        fill="#fffafa"
        d="M0 568Q21 551 55 564Q73 549 94 562Q130 557 142 567Q179 556 202 564Q240 554 256 565Q305 550 360 568V580Q170 571 0 580Z"
      />
      {lower.map((line, i) => (
        <Written
          key={i}
          line={line}
          script={false}
          y={
            613 + (i - (lower.length - 1) / 2) * Math.min(30, 75 / lower.length)
          }
          width={310}
          size={Math.min(32, 83 / lower.length)}
          at={3.15 + i * 0.5}
          duration={0.6}
        />
      ))}
    </>
  );
}
function Memory({ data }: { data: WrapData }) {
  return (
    <>
      <Lines
        lines={["My most", "replayed", "memory"]}
        size={61}
        step={52}
        y={115}
      />
      <Ink
        d="M43 140L27 124M36 152L19 150M312 191L332 178M320 202L339 199M39 266Q8 247 23 238L33 245Q53 213 39 266M303 258Q284 211 305 232Q338 210 303 258"
        color={cherry}
        at={0.85}
      />
      <Polaroid src={data.memoryPhoto} caption={data.memoryCaption} />
      <Move alpha={(t) => clamp(1 - Math.abs(t - 1.4) * 6) * 0.72}>
        <rect width="360" height="700" fill="#fff" />
      </Move>
    </>
  );
}

function Finale({ data }: { data: WrapData }) {
  const { still } = useClock();
  const note = data.newYearMessage.trim().replace(/\s*\n+\s*/g, "\n");
  let lines = wrap(note, 24);
  if (lines.length > 9) lines = wrap(note.replace(/\s+/g, " "), 31);
  if (data.senderName) lines.push("— " + data.senderName);
  const step = Math.min(31, 174 / lines.length);
  return (
    <>
      {!still && (
        <>
          {[3, 2, 1].map((n, i) => (
            <Move
              key={i}
              alpha={(t) =>
                clamp((t - i * 0.78) * 10) * clamp(((i + 1) * 0.78 - t) * 9)
              }
            >
              <Pop
                y={350}
                at={i * 0.78}
                turn={i % 2 ? 24 : -24}
                duration={0.55}
              >
                <text
                  x="180"
                  y="479"
                  fontSize={395}
                  fill={gold}
                  stroke={cream}
                  strokeWidth="6"
                >
                  {n}
                </text>
              </Pop>
            </Move>
          ))}
          <Move alpha={(t) => clamp((4.32 - t) * 4)}>
            <Lines
              lines={["Happy", "New Year!"]}
              size={70}
              fill={cream}
              y={254}
              at={2.34}
            />
            <Pop at={2.58} y={389} turn={-20}>
              <text
                x="180"
                y="447"
                fontSize="136"
                fill={gold}
                textLength="320"
                lengthAdjust="spacingAndGlyphs"
              >
                2027
              </text>
            </Pop>
            <Hearts x={180} y={360} at={2.69} burst />
          </Move>
        </>
      )}
      <Lines
        lines={["Same time", "next year?"]}
        y={133}
        size={62}
        fill={gold}
        at={4.18}
      />
      <Pop y={310} dy={-230} turn={15} at={4.58} from={0.66}>
        <g transform="rotate(-4 180 318)">
          <path
            fill="#fff3de"
            className="drop-shadow-md"
            d="M24 223l19-4 6 3 30-4 13 3 28-4 20 3 25-3 17 3 22-3 11 3 24-4 8 4 16-2 23 1 16-3 31 4 2 19-2 19 4 15-3 42 3 20-2 21 2 22-3 38-22 3-17-2-22 3-21-3-43 3-14-3-22 2-24-3-20 3-25-2-22 4-15-4-19 3-21-2-19 2-6-10 3-18-3-24 2-24-2-33 2-50Z"
          />
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} transform={`translate(0 ${243 + i * 30})`}>
              <path d="M18 0H40" stroke="#a5092c" strokeWidth="5" />
              <circle cx="40" r="7" fill="#a5092c" />
            </g>
          ))}
          <Tape x={173} y={219} at={5.01} yellow />
          {lines.map((line, i) => {
            const y = 323 + (i - (lines.length - 1) / 2) * step;
            return (
              <g key={i}>
                <path
                  d={`M54 ${y + 4}h268`}
                  stroke="#ffc1bb"
                  strokeWidth="1.4"
                />
                <Written
                  x={187}
                  line={line}
                  size={step * 1.04}
                  y={y}
                  width={256}
                  at={5.15 + (i * 2.6) / lines.length}
                  duration={2.6 / lines.length}
                />
              </g>
            );
          })}
        </g>
      </Pop>
      <g transform="translate(41 446) scale(.92)">
        <Couple mode="hat" />
      </g>
      <Hearts x={180} y={518} at={6.12} />
    </>
  );
}

export function Slide({ index, data }: { index: number; data: WrapData }) {
  switch (index) {
    case 0:
      return <Welcome name={data.receiverName} />;
    case 1:
      return (
        <Growth target={Number(data.lovePercentage)} src={data.lovePhoto} />
      );
    case 2:
      return <Person src={data.portraitPhoto} />;
    case 3:
      return (
        <Phrase phrase={data.mostUsedPhrase} caption={data.supportingPhrase} />
      );
    case 4:
      return <Memory data={data} />;
    case 5:
      return <Finale data={data} />;
    default:
      return <Certificate data={data} />;
  }
}

function Certificate({ data }: { data: WrapData }) {
  return (
    <>
      <Pop y={332} at={0.1} dy={-420} from={0.86} turn={-9} duration={0.95}>
        <g fill={cherry}>
          <rect
            x="23"
            y="92"
            width="314"
            height="478"
            rx="18"
            fill="#fff8e4"
            className="drop-shadow-lg"
          />
          <rect
            x="32"
            y="101"
            width="296"
            height="460"
            rx="13"
            fill="none"
            stroke="#b01733"
            strokeWidth="2.5"
          />
          <rect
            x="38"
            y="107"
            width="284"
            height="448"
            rx="9"
            fill="none"
            stroke="#de8c57"
            strokeDasharray="4 3"
          />
          {[54, 306].map((x) => (
            <path
              key={x}
              transform={`translate(${x} 125) scale(.6)`}
              d={heart}
            />
          ))}
          <text x="180" y="159" fontSize="39">
            Certificate
          </text>
          <text x="180" y="184" fontSize="14" letterSpacing="3">
            OF EXCELLENCE
          </text>
          <text x="180" y="221" fontSize="18">
            Awarded to
          </text>
          <Written
            at={0.65}
            line={data.receiverName || "My love"}
            y={264}
            size={43}
            width={250}
          />
          <Ink
            d="M67 276 Q180 270 293 276"
            at={0.97}
            color="#df9c45"
            width={2}
          />
          <Lines lines={["Best"]} y={321} size={42} at={1.12} />
          <Pop at={1.28} y={351} turn={-7}>
            <path
              d="M10 333Q180 320 350 333L337 363L350 392Q180 380 10 392L23 363Z"
              fill={cherry}
            />
            <text
              x="180"
              y="372"
              fontSize="48"
              textLength={Math.min(
                242,
                Math.max(120, data.relationship.length * 27),
              )}
              lengthAdjust="spacingAndGlyphs"
              fill={gold}
            >
              {data.relationship}
            </text>
          </Pop>
          <Lines lines={["in the World"]} y={425} size={36} at={1.46} />
          <text x="132" y="470" fontSize="16">
            With all my love,
          </text>
          <Written
            line={data.senderName || "Your biggest fan"}
            x={132}
            width={154}
            at={1.8}
            y={506}
            size={30}
          />
          <path d="M60 518H204" stroke="#db8942" />
          <Pop x={263} y={487} at={2.1} turn={-185} from={2.3}>
            <path
              fill="#ee3955"
              d="M239 504L229 548L247 539L256 552L264 511L275 552L285 538L299 547L286 504Z"
            />
            <circle
              cx="263"
              cy="487"
              r="37"
              fill={gold}
              stroke="#eb9c32"
              strokeWidth="7"
              strokeDasharray="1 7"
              strokeLinecap="round"
            />
            <circle cx="263" cy="487" r="30" fill="none" stroke="#c47a22" />
            <text x="263" y="498" fontSize="32">
              #1
            </text>
          </Pop>
        </g>
        <Tape x={180} y={95} at={0.58} />
      </Pop>
      <Hearts x={180} y={350} burst at={2.14} />
    </>
  );
}
