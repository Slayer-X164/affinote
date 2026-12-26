"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight02Icon,
  RefreshIcon,
  PlayIcon,
  PauseIcon,
  VolumeHighIcon,
  VolumeMuteIcon,
} from "@hugeicons/core-free-icons";
import { wrapDefaults } from "@/data/template";
import { Slide, type WrapData } from "./Slides";
import { Timeline, clamp, wave, out } from "./timeline";
import { Backdrop, ForegroundSnow, Wipe } from "./Backdrop";
import { rounded, cream, cherry } from "./Lettering";
import { StorySound } from "./sound";
import { heart } from "./Bunnies";

const seconds = [0, 7, 7, 7, 8, 0, 0];
const button =
  "absolute left-1/2 flex w-max whitespace-nowrap -translate-x-1/2 cursor-pointer items-center justify-center gap-1 rounded-full border-[.7cqw] border-[#970d25] bg-[#fff1d7] text-[#970d25] shadow-sm focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-white";

export default function YearWrap(props: Partial<WrapData>) {
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  const [sound] = useState(() => new StorySound());
  const [muted, setMuted] = useState(false);
  useEffect(() => () => sound.close(), [sound]);
  const data: WrapData = {
    relationship: props.relationship?.trim() || wrapDefaults.relationship,
    receiverName: props.receiverName?.trim() || "",
    senderName: props.senderName?.trim() || "",
    lovePhoto: props.lovePhoto || "/year-wrap/photo-1.webp",
    portraitPhoto: props.portraitPhoto || "/year-wrap/photo-2.webp",
    memoryPhoto: props.memoryPhoto || "/year-wrap/photo-3.webp",
    lovePercentage: /^[1-9]\d{0,3}$/.test(props.lovePercentage ?? "")
      ? props.lovePercentage!
      : wrapDefaults.lovePercentage,
    mostUsedPhrase: props.mostUsedPhrase?.trim() || wrapDefaults.mostUsedPhrase,
    supportingPhrase:
      props.supportingPhrase?.trim() || wrapDefaults.supportingPhrase,
    memoryCaption: props.memoryCaption?.trim() || wrapDefaults.memoryCaption,
    newYearMessage: props.newYearMessage?.trim() || wrapDefaults.newYearMessage,
  };
  const { lovePhoto, portraitPhoto, memoryPhoto } = data;
  useEffect(() => {
    for (const src of [lovePhoto, portraitPhoto, memoryPhoto]) {
      const img = new Image();
      img.src = src;
    }
  }, [lovePhoto, portraitPhoto, memoryPhoto]);
  return (
    <Story
      key={index + String(!!reduced)}
      index={index}
      data={data}
      still={!!reduced}
      change={setIndex}
      sound={sound}
      muted={muted}
      toggleSound={() => {
        sound.mute(!muted);
        setMuted(!muted);
      }}
    />
  );
}

function Story({
  index,
  data,
  still,
  change,
  sound,
  muted,
  toggleSound,
}: {
  sound: StorySound;
  muted: boolean;
  toggleSound: () => void;
  index: number;
  data: WrapData;
  still: boolean;
  change: (index: number) => void;
}) {
  const time = useMotionValue(still ? 12 : 0);
  const wipe = useMotionValue(0);
  const progress = useMotionValue(seconds[index] ? 0 : 1);
  const elapsed = useRef(0);
  const [to, setTo] = useState<number | null>(null);
  const locked = useRef(false);
  const [paused, pause] = useState(false);
  const [ready, setReady] = useState(still || index !== 5);
  const pointer = useRef<{
    x: number;
    y: number;
    start: number;
    id: number;
  } | null>(null);
  const light = index === 1 || index === 5;
  const go = useCallback(
    (next: number) => {
      if (next < 0 || next >= seconds.length || locked.current) return;
      locked.current = true;
      if (index === 0) sound.unlock();
      else if (paused) sound.pause(false);
      sound.transition(index, next, still);
      if (still) {
        change(next);
        return;
      }
      setTo(next);
      pause(false);
    },
    [still, change, sound, index, paused],
  );

  useAnimationFrame((_, ms) => {
    if (
      document.hidden ||
      pointer.current ||
      paused ||
      (still && !seconds[index])
    )
      return;
    const delta = Math.min(ms, 100) / 1000;
    if (to !== null) {
      const p = clamp(wipe.get() + delta / (to === 1 ? 0.88 : 0.54));
      wipe.set(p);
      if (p === 1) change(to);
      return;
    }
    const previous = elapsed.current;
    elapsed.current += delta;
    if (!still) {
      time.set(elapsed.current);
      sound.advance(index, previous, elapsed.current);
    }
    if (!ready && elapsed.current >= 7.8) setReady(true);
    if (seconds[index]) {
      progress.set(clamp(elapsed.current / seconds[index]));
      if (elapsed.current >= seconds[index]) go(index + 1);
    }
  });
  useEffect(() => {
    function release() {
      pointer.current = null;
      sound.pause(paused);
    }
    function visibility() {
      if (document.hidden) pointer.current = null;
      sound.pause(paused || document.hidden);
    }
    visibility();
    document.addEventListener("visibilitychange", visibility);
    function key(e: KeyboardEvent) {
      if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.repeat)
        return;
      if (
        e.target instanceof Element &&
        e.target.closest("input,textarea,select,[contenteditable=true]")
      )
        return;
      if (e.key === "ArrowRight") go(index + 1);
      else if (e.key === "ArrowLeft") go(index - 1);
      else if (
        e.key === " " &&
        !(e.target instanceof Element && e.target.closest("button"))
      )
        pause((p) => !p);
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", key);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("blur", release);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [index, go, sound, paused, muted]);
  function down(e: PointerEvent<HTMLDivElement>) {
    if (
      !e.isPrimary ||
      e.button !== 0 ||
      (e.target as HTMLElement).closest("button")
    )
      return;
    sound.pause(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    pointer.current = {
      x: e.clientX,
      y: e.clientY,
      start: performance.now(),
      id: e.pointerId,
    };
  }
  function up(e: PointerEvent<HTMLDivElement>) {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId) return;
    pointer.current = null;
    sound.pause(paused);
    const dx = e.clientX - p.x;
    if (Math.abs(dx) > 44) go(index + (dx < 0 ? 1 : -1));
    else if (
      performance.now() - p.start < 320 &&
      Math.abs(e.clientY - p.y) < 25
    ) {
      const rect = e.currentTarget.getBoundingClientRect();
      go(index + (index && p.x < rect.left + rect.width * 0.35 ? -1 : 1));
    }
  }
  const ctaScale = useTransform(time, (t) =>
    still
      ? 1
      : out((t - (index === 5 ? 7.8 : 1.75)) / 0.38) *
        (1 + 0.023 * wave(t / 1.95)),
  );
  const flash = useTransform(time, (t) =>
    index === 5 && !still ? clamp(1 - t * 3) : 0,
  );
  return (
    <Timeline.Provider value={{ time, wipe, still }}>
      <div
        data-slide={index + 1}
        role="region"
        aria-label="Year Wrap"
        className={`${rounded.className} relative isolate mx-auto grid h-dvh max-w-[min(100vw,68dvh)] touch-none select-none place-items-center overflow-hidden bg-[#ffabc9] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] [container-type:size] in-[dialog]:h-[calc(92dvh-64px)]`}
        onPointerDown={down}
        onPointerUp={up}
        onPointerCancel={() => {
          pointer.current = null;
          sound.pause(paused);
        }}
        onContextMenu={(e) => e.preventDefault()}
      >
        <Backdrop index={index} />
        <div className="relative aspect-[360/700] w-[min(100cqw,51.42857cqh)] @container">
          <svg
            viewBox="0 0 360 700"
            textAnchor="middle"
            className="pointer-events-none absolute inset-0 size-full overflow-visible"
          >
            <pattern
              id="yellowCheck"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <rect width="40" height="40" fill="#fff7de" />
              <path
                d="M10 0V40"
                stroke="#ffcf3e"
                opacity=".33"
                strokeWidth="20"
              />
              <path
                d="M0 10H40"
                stroke="#ffcf3e"
                opacity=".33"
                strokeWidth="20"
              />
            </pattern>
            <Slide index={index} data={data} />
            {!still && [0, 1, 3].includes(index) && <ForegroundSnow />}
            <g fill={light ? cream : cherry}>
              <text x="171" y="51" fontSize="24">
                affinote
              </text>
              <path d={heart} transform="translate(225 43) scale(.53)" />
            </g>
          </svg>
          {index > 0 && index < 5 && (
            <button
              aria-label="Next slide"
              onClick={() => go(index + 1)}
              className={`${button} bottom-[2%] size-[10.8cqw]`}
            >
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                size="78%"
                strokeWidth={3}
              />
            </button>
          )}
          {(index === 0 || (ready && index >= 5)) && (
            <motion.button
              style={{ scale: ctaScale }}
              className={`${button} ${index ? "bottom-[6%] border-transparent bg-[#ffed9c] px-[6cqw] py-[2cqw] text-[8cqw]" : "bottom-[5.6%] px-[5cqw] py-[.5cqw] text-[7cqw]"}`}
              onClick={() => go(index === 6 ? 0 : index + 1)}
            >
              {index === 6
                ? "Replay our year"
                : index === 5
                  ? "One last surprise"
                  : "Tap to open"}{" "}
              <HugeiconsIcon
                icon={index === 6 ? RefreshIcon : ArrowRight02Icon}
                size="1em"
                strokeWidth={3}
              />
            </motion.button>
          )}
        </div>
        <div
          className="absolute inset-x-[4%] top-[calc(env(safe-area-inset-top)+1.5%)] flex gap-1.5"
          aria-label={`Slide ${index + 1} of ${seconds.length}`}
        >
          {seconds.map((_, i) => (
            <div
              key={i}
              className={`h-[clamp(4px,1dvh,8px)] flex-1 overflow-hidden rounded-full ${light ? "bg-[#83061b]" : "bg-[#fff4db]/90"}`}
            >
              <motion.div
                className={`size-full origin-left rounded-full ${light ? "bg-[#ffdd85]" : "bg-[#b40b2a]"}`}
                style={{ scaleX: i === index ? progress : i < index ? 1 : 0 }}
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          aria-label={muted ? "Enable audio" : "Mute audio"}
          onClick={toggleSound}
          className={`absolute left-2 top-[calc(env(safe-area-inset-top)+3%)] grid size-10 cursor-pointer place-items-center rounded-full focus-visible:outline-2 ${light ? "text-[#fff1d7]" : "text-[#970d25]"}`}
        >
          <HugeiconsIcon
            icon={muted ? VolumeMuteIcon : VolumeHighIcon}
            size={19}
            strokeWidth={2.5}
          />
        </button>
        {index > 0 && (
          <button
            aria-label={paused ? "Resume" : "Pause"}
            onClick={() => pause((p) => !p)}
            className={`absolute right-2 top-[calc(env(safe-area-inset-top)+3%)] grid size-10 cursor-pointer place-items-center rounded-full focus-visible:outline-2 ${light ? "text-[#fff1d7]" : "text-[#970d25]"}`}
          >
            <HugeiconsIcon
              icon={paused ? PlayIcon : PauseIcon}
              size={18}
              strokeWidth={3}
            />
          </button>
        )}
        <div className="pointer-events-none absolute inset-0 bg-[url('/year-wrap/grain.webp')] opacity-25 mix-blend-soft-light" />
        <motion.div
          className="pointer-events-none absolute inset-0 bg-white"
          style={{ opacity: flash }}
        />
        {to !== null && <Wipe to={to} />}
      </div>
    </Timeline.Provider>
  );
}
