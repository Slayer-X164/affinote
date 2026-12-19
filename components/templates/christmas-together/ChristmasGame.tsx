"use client";

import {
  useEffect,
  useCallback,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { defaults, personalize, type Config } from "./schema";
import {
  labels,
  readProgress,
  regions,
  type Bridge,
  type Panel,
  type Region,
  type Target,
} from "./game/bridge";
import { soundtrack } from "./game/audio";
import type { PreviewPanel } from "./preview";
import { Controls } from "./Controls";
import GiftArt from "./GiftArt";
import { surround, game, loading, pixelText, messageText } from "./gameClasses";

function Photograph({ src, title }: { src: string; title: string }) {
  const [failed, fail] = useState(false);
  return failed ? (
    <p>Photo unavailable</p>
  ) : (
    <div className="mx-auto my-[.65em] bg-white p-[.4em] shadow-[0_3px_#d6aea6]">
      {/* Preserve the uploaded photo at its original aspect ratio. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="max-h-[40dvh] w-full object-contain [image-rendering:auto]"
        loading="lazy"
        src={src}
        alt={title}
        onError={() => fail(true)}
      />
    </div>
  );
}
type Props = {
  config?: Config;
  instanceId?: string;
  previewPanel?: PreviewPanel;
};
export default function ChristmasGame({
  config = defaults,
  instanceId,
  previewPanel,
}: Props) {
  const [run, restart] = useState(0);
  const [load, setLoad] = useState(0);
  const [region, setRegion] = useState<Region>(regions[0]);
  const [prompt, setPrompt] = useState<Target | null>(null);
  const [panel, setPanel] = useState<{ kind: Panel; index: number } | null>(
    null,
  );
  const [finale, setFinale] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(config.music);
  const [storageError, setStorageError] = useState(false);
  const [wish, setWish] = useState("");
  const [letters, setLetters] = useState(0);
  const host = useRef<HTMLDivElement>(null);
  const shell = useRef<HTMLDivElement>(null);
  const bridge = useRef<Bridge | null>(null);
  const music = useRef<ReturnType<typeof soundtrack> | null>(null);
  const key = instanceId
    ? "affinote:christmas-together:v1:" + instanceId
    : null;
  const letter = personalize(config.letter, config);
  const kind = panel?.kind;
  const index = panel?.index ?? 0;
  const move = useCallback((x: number, y: number) => {
    const b = bridge.current;
    if (b && !b.blocked) b.direction = { x, y };
  }, []);
  const [progress, setProgress] = useState<Bridge["progress"]>();
  const memory = config.memories[index],
    gift = config.gifts[index];
  // Editing dialogue should update the current scene without restarting it.
  const initialConfig = useEffectEvent(() => config);
  useEffect(() => {
    if (bridge.current) bridge.current.config = config;
  }, [config]);
  useEffect(() => {
    const config = initialConfig();
    let cancelled = false,
      stop: (() => void) | undefined;
    const audio = soundtrack();
    music.current = audio;
    const progress = readProgress(key, config);
    const b: Bridge = {
      config,
      progress,
      blocked: false,
      reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      direction: { x: 0, y: 0 },
      load: setLoad,
      error: () => setLoad(-1),
      interact: () => {},
      resume: () => {},
      prompt: setPrompt,
      finale: setFinale,
      sound: audio.effect,
      save() {
        if (key)
          try {
            localStorage.setItem(key, JSON.stringify(progress));
          } catch {
            setStorageError(true);
          }
      },
      visit(name) {
        setRegion(name);
        if (!progress.visited.includes(name)) {
          progress.visited.push(name);
          b.save();
        }
      },
      show(kind, index = 0) {
        b.blocked = true;
        b.direction = { x: 0, y: 0 };
        if (kind === "memory" && !progress.memories.includes(index))
          progress.memories.push(index);
        if (kind === "gift" && !progress.gifts.includes(index))
          progress.gifts.push(index);
        if (kind === "letter") setLetters(b.reduced ? Infinity : 0);
        if (kind === "wish") setWish(progress.wish);
        b.save();
        if (kind === "journal" || kind === "sign" || kind === "locked") {
          setProgress({
            ...progress,
            visited: [...progress.visited],
            memories: [...progress.memories],
            gifts: [...progress.gifts],
          });
        }
        setPanel({ kind, index });
      },
    };
    bridge.current = b;
    void import("./game/start")
      .then(({ start }) => {
        if (!cancelled && host.current) stop = start(host.current, b);
      })
      .catch(() => {
        if (!cancelled) b.error();
      });
    function pause() {
      b.direction = { x: 0, y: 0 };
      audio.pause();
    }
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", pause);
    return () => {
      cancelled = true;
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", pause);
      stop?.();
      audio.dispose();
      bridge.current = null;
      music.current = null;
    };
  }, [key, run]);
  // Show the edited message without awarding discoveries or saving progress.
  const lastPreview = useRef<PreviewPanel | undefined>(undefined);
  const showPreview = useEffectEvent((target: PreviewPanel) => {
    const b = bridge.current;
    if (!b || instanceId || lastPreview.current === target) return;
    lastPreview.current = target;
    b.blocked = true;
    b.direction = { x: 0, y: 0 };
    if (target.kind === "letter") setLetters(Infinity);
    if (target.kind === "wish" && kind !== "wish") setWish(b.progress.wish);
    setPanel(target);
  });
  useEffect(() => {
    if (load === 1 && previewPanel) showPreview(previewPanel);
  }, [load, previewPanel]);
  const typing = kind === "letter" && letters < letter.length;
  useEffect(() => {
    if (!typing) return;
    const timer = setInterval(() => setLetters((n) => n + 2), 30);
    return () => clearInterval(timer);
  }, [typing]);
  function enableAudio() {
    music.current?.start(musicEnabled);
  }
  function close() {
    bridge.current?.resume();
    setPanel(null);
    shell.current?.focus({ preventScroll: true });
  }
  function action() {
    const b = bridge.current;
    if (load !== 1 || !b) return;
    enableAudio();
    if (kind || prompt) b.sound("open");
    if (!kind) {
      b.interact();
      return;
    }
    if (kind === "wish") {
      b.progress.wish = wish.trim();
      b.save();
    }
    if (kind === "letter") {
      if (letters < letter.length) {
        setLetters(Infinity);
        return;
      }
      b.progress.completed = true;
      b.show("ending");
      return;
    }
    close();
  }
  function replay(reset = true) {
    try {
      if (reset && key) localStorage.removeItem(key);
    } catch {
      setStorageError(true);
    }
    setLoad(0);
    setPanel(null);
    setPrompt(null);
    setFinale(false);
    setRegion(regions[0]);
    restart((n) => n + 1);
  }
  const keydown = useEffectEvent((e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape" && kind) {
      close();
      return;
    }
    if (
      e.target instanceof HTMLTextAreaElement ||
      e.target instanceof HTMLInputElement
    )
      return;
    if (
      (e.key === "Enter" || e.code === "Space") &&
      e.target instanceof HTMLButtonElement &&
      e.target.matches(":focus-visible")
    )
      return;
    if (
      [
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "w",
        "a",
        "s",
        "d",
      ].includes(e.key)
    ) {
      if (!kind) e.preventDefault();
      enableAudio();
    }
    if (["Enter", "Space", "KeyE"].includes(e.code)) {
      e.preventDefault();
      if (!e.repeat) action();
    }
  });
  useEffect(() => {
    // Phaser ignores already-cancelled key events. Register after it boots so
    // it receives movement keys before we suppress browser scrolling.
    if (load !== 1) return;
    const handleKey = (e: KeyboardEvent) => keydown(e);
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [load]);
  function journal() {
    if (kind === "journal") close();
    else if (!kind && load === 1 && !bridge.current?.blocked)
      bridge.current?.show("journal");
  }
  const count = (name: Region) => {
    if (name === regions[1])
      return (
        (progress?.memories.length ?? 0) +
        " / " +
        config.memories.length +
        " photos"
      );
    if (name === regions[3])
      return (
        (progress?.gifts.length ?? 0) + " / " + config.gifts.length + " gifts"
      );
    if (name === regions[4] && progress?.completed) return "Letter read";
    return progress?.visited.includes(name) ? "Visited" : "";
  };
  function actionLabel() {
    if (kind === "letter") return typing ? "Reveal all" : "Finish letter";
    if (kind === "wish" && wish.trim() && key) return "Save wish";
    if (kind === "ending") return "Keep exploring";
    if (kind === "welcome") return "Let’s go";
    return "Continue";
  }
  const titles: Record<Panel, string> = {
    welcome: config.title,
    memory: memory?.title,
    gift: gift?.title,
    bench: "Just us",
    wish: "Make a wish",
    letter: "A letter for " + config.recipient,
    ending: personalize(config.celebration, config),
    locked: "Before the fireworks",
    sign: "Village directions",
    journal: "Travel journal",
  };
  const compact = kind === "welcome" || kind === "bench";
  const title = kind ? titles[kind] : config.title;
  return (
    <div className={surround}>
      <div
        ref={shell}
        className={game}
        data-intro={load !== 1 || kind === "welcome"}
        tabIndex={-1}
        aria-label={config.title}
        onPointerDownCapture={(e) => {
          if (!(e.target as Element).closest("[data-audio]")) enableAudio();
        }}
      >
        <header className="flex h-(--bar-height) items-center justify-between group-data-[intro=true]/game:hidden motion-safe:transition-[margin] motion-safe:duration-300 motion-safe:ease-out border-b-3 border-[#39395b] px-[2.4cqw] [--bar-height:clamp(48px,12cqw,72px)] starting:mt-[calc(-1*var(--bar-height))] landscape:[@media(max-height:540px)]:[--bar-height:42px]">
          <button
            type="button"
            className="h-full w-[max(44px,10cqw)] bg-size-[5cqw] bg-center bg-no-repeat active:translate-y-0.5 active:brightness-84 landscape:[@media(max-height:540px)]:bg-size-[22px] data-[icon=mute]:bg-[url('/christmas-together/mute.png')] data-[icon=sound]:bg-[url('/christmas-together/sound.png')]"
            data-audio
            aria-label={musicEnabled ? "Mute music" : "Turn music on"}
            data-icon={musicEnabled ? "sound" : "mute"}
            onClick={() => {
              music.current?.start(!musicEnabled);
              setMusicEnabled(!musicEnabled);
            }}
          />
          <h1
            className={`${pixelText} flex items-center gap-[3cqw] text-center text-[3.45cqw] before:size-[4.6cqw] before:bg-[url('/christmas-together/star.png')] before:bg-cover after:size-[4.6cqw] after:bg-[url('/christmas-together/star.png')] after:bg-cover landscape:[@media(max-height:540px)]:text-[14px]`}
            aria-live="polite"
          >
            {region}
          </h1>
          <button
            type="button"
            className="h-full w-[max(44px,10cqw)] bg-size-[5cqw] bg-center bg-no-repeat active:translate-y-0.5 active:brightness-84 landscape:[@media(max-height:540px)]:bg-size-[22px] bg-[url('/christmas-together/book.png')]"
            data-icon="book"
            aria-label="Travel journal"
            disabled={(!!kind && kind !== "journal") || load !== 1}
            onClick={journal}
          />
        </header>
        <div className="relative row-start-2 min-h-0 overflow-hidden">
          <div
            ref={host}
            className="absolute inset-0 touch-none [&_canvas]:size-full! [&_canvas]:[image-rendering:pixelated]"
            aria-label="Christmas village"
          />
          {load !== 1 && (
            <div className={loading}>
              <i />
              {load < 0 ? (
                <button onClick={() => replay(false)}>Retry loading</button>
              ) : (
                <>
                  {config.title}
                  <progress
                    className="h-[.6em] accent-[#ffd178]"
                    value={load}
                    max="1"
                  />
                  Building the village · {Math.round(load * 100)}%
                </>
              )}
            </div>
          )}
          {finale && !kind && (
            <div className="pointer-events-none absolute inset-x-[4%] top-[3%] text-center wrap-anywhere [text-shadow:2px_2px_#181a35] [&>span]:text-[6cqw]">
              <strong
                className={`${pixelText} block text-[4cqw] text-[#ffd178]`}
              >
                Merry Christmas
              </strong>
              <span>
                {config.sender} &amp; {config.recipient}
              </span>
            </div>
          )}
          {!kind && prompt && (
            <button
              type="button"
              className={`${pixelText} absolute bottom-[4%] left-1/2 flex -translate-x-1/2 items-center gap-[3cqw] bg-[#181b39] px-[4cqw] py-[2cqw] text-[3cqw] whitespace-nowrap shadow-[0_0_0_3px_#fff0d9,0_0_0_7px_#181b39] landscape:[@media(max-height:540px)]:text-[14px]`}
              onClick={action}
            >
              <b className="bg-[#fff0d9] px-[.4em] pt-[.3em] pb-[.1em] text-[#181b39]">
                A
              </b>{" "}
              {labels[prompt.kind]}
            </button>
          )}
          {panel && (
            <div
              className={`absolute inset-0 flex justify-center p-[5cqw] ${compact ? "items-end" : "items-center bg-[#10102a88]"} landscape:[@media(max-height:540px)]:p-2.5`}
              data-kind={kind}
              key={kind}
            >
              <section
                role="dialog"
                aria-label={title}
                className={`w-full overflow-y-auto overscroll-contain bg-[#fff1de] p-[4.2cqw] text-[clamp(20px,5.45cqw,32px)] whitespace-pre-wrap text-[#27213d] wrap-anywhere shadow-[0_0_0_4px_#27213d,0_5px_0_4px_#24204166,inset_0_-4px_#edc8bb] [&_strong]:font-normal [&_strong]:text-[#85304a] [&_p]:mt-[.45em] [&_ul]:mt-[.45em] ${compact ? "relative max-h-[44%]" : "max-h-full"} landscape:[@media(max-height:540px)]:max-h-full landscape:[@media(max-height:540px)]:w-[74%] landscape:[@media(max-height:540px)]:p-3 landscape:[@media(max-height:540px)]:text-[20px]`}
              >
                {kind === "letter" && (
                  <i className="mx-auto mb-[1em] block h-[9cqw] w-[13cqw] bg-[url('/christmas-together/mail.png')] bg-contain bg-center bg-no-repeat" />
                )}
                {kind === "gift" && gift.smallGift && (
                  <GiftArt
                    item={gift.smallGift}
                    className="mx-auto mb-[.6em] size-[clamp(64px,22cqw,120px)]"
                  />
                )}
                <h2 className="flex items-center gap-[2cqw] text-[1.15em] leading-[1.05] text-[#903755] before:size-[1.15em] before:flex-none before:bg-[url('/christmas-together/heart.png')] before:bg-contain before:bg-center">
                  {title}
                </h2>
                {kind === "welcome" && (
                  <p>{personalize(config.welcome, config)}</p>
                )}
                {kind === "bench" && <p>{personalize(config.bench, config)}</p>}
                {kind === "memory" && (
                  <>
                    {memory.photo && (
                      <Photograph
                        key={memory.photo}
                        src={memory.photo}
                        title={memory.title}
                      />
                    )}
                    {memory.date && <time>{memory.date}</time>}
                    <p className={messageText}>
                      {personalize(memory.description, config)}
                    </p>
                  </>
                )}
                {kind === "gift" && (
                  <p>{personalize(gift.message, config)}</p>
                )}
                {kind === "wish" && (
                  <>
                    <p>{personalize(config.wish, config)}</p>
                    <label className="mt-[.45em] block">
                      {key
                        ? "Your wish · saved on this device"
                        : "Your wish · preview only"}
                      <textarea
                        className={`${messageText} w-full resize-y border-2 border-[#cd9793] bg-[#fff9ed] p-[.5em]`}
                        placeholder="I wish for…"
                        value={wish}
                        onChange={(e) => setWish(e.target.value)}
                        maxLength={500}
                      />
                    </label>
                  </>
                )}
                {(kind === "sign" ||
                  kind === "journal" ||
                  kind === "locked") && (
                  <>
                    {kind === "locked" && (
                      <p>
                        Visit every photo board and open all the presents to
                        light up the sky.
                      </p>
                    )}
                    <ul>
                      {regions.map((r, i) => (
                        <li
                          className="flex items-center justify-between border-b-2 border-dashed border-[#dbb9ab] py-[.35em]"
                          key={r}
                        >
                          <strong>
                            {["•", "←", "→", "↑", "↑"][i]} {r}
                          </strong>{" "}
                          <small>{count(r)}</small>
                        </li>
                      ))}
                    </ul>
                    <p>
                      From Lantern Lane, follow the path left for memories,
                      right to the pond or up to the tree. Walk around the tree
                      and climb the stairs for fireworks.
                    </p>
                    {kind === "journal" && (
                      <p>
                        Move with the pad, WASD or arrow keys. Tap A or press E
                        or Space to interact.
                      </p>
                    )}
                  </>
                )}
                {kind === "letter" && (
                  <p className={`${messageText}`}>
                    {letter.slice(0, letters)}
                    {letters >= letter.length && (
                      <strong>
                        {"\n" + (config.signature || config.sender)}
                      </strong>
                    )}
                  </p>
                )}
                {kind === "ending" && (
                  <>
                    <p>{personalize(config.ending, config)}</p>
                    <button
                      className="mt-[.6em] block text-[.94em] text-[#973f5c]"
                      type="button"
                      onClick={() => replay()}
                    >
                      Replay from the start
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={action}
                  className="mt-[.6em] ml-auto block text-[.94em] tracking-[.06em] text-[#73314c] uppercase"
                >
                  <span
                    className={`flex items-center gap-[2cqw] ${kind === "welcome" ? "motion-safe:animate-bounce motion-safe:[animation-duration:1.5s]" : ""}`}
                  >
                    <span
                      className={
                        kind === "welcome"
                          ? "underline decoration-2 underline-offset-4"
                          : undefined
                      }
                    >
                      {actionLabel()}
                    </span>
                    <span aria-hidden className="text-[.65em]">
                      ▶
                    </span>
                  </span>
                </button>
              </section>
            </div>
          )}
        </div>
        <Controls move={move} action={action} ready={load === 1} />
        {storageError && (
          <p role="status" className="absolute top-[12%] bg-[#27213d] p-[1em]">
            Storage unavailable. Progress lasts for this visit only.
          </p>
        )}
      </div>
    </div>
  );
}
