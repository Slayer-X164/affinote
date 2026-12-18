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
import { Controls } from "./Controls";
import styles from "./game.module.css";

function Photograph({ src, title }: { src: string; title: string }) {
  const [failed, fail] = useState(false);
  return failed ? (
    <p>Photo unavailable</p>
  ) : (
    <div className={styles.photo}>
      {/* Preserve the uploaded photo at its original aspect ratio. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img loading="lazy" src={src} alt={title} onError={() => fail(true)} />
    </div>
  );
}
type Props = { config?: Config; instanceId?: string };
export default function ChristmasGame({
  config = defaults,
  instanceId,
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
  useEffect(() => {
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
  }, [key, config, run]);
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
  const title = kind ? titles[kind] : config.title;
  return (
    <div className={styles.surround}>
      <div
        ref={shell}
        className={styles.game}
        tabIndex={-1}
        aria-label={config.title}
        onPointerDownCapture={(e) => {
          if (!(e.target as Element).closest("[data-audio]")) enableAudio();
        }}
      >
        <header className={styles.header}>
          <button
            type="button"
            data-audio
            aria-label={musicEnabled ? "Mute music" : "Turn music on"}
            data-icon={musicEnabled ? "sound" : "mute"}
            onClick={() => {
              music.current?.start(!musicEnabled);
              setMusicEnabled(!musicEnabled);
            }}
          />
          <h1 aria-live="polite">{region}</h1>
          <button
            type="button"
            data-icon="book"
            aria-label="Travel journal"
            disabled={(!!kind && kind !== "journal") || load !== 1}
            onClick={journal}
          />
        </header>
        <div className={styles.screen}>
          <div
            ref={host}
            className={styles.canvas}
            aria-label="Christmas village"
          />
          {load !== 1 && (
            <div className={styles.loading}>
              <i />
              {load < 0 ? (
                <button onClick={() => replay(false)}>Retry loading</button>
              ) : (
                <>
                  {config.title}
                  <progress value={load} max="1" />
                  Building the village · {Math.round(load * 100)}%
                </>
              )}
            </div>
          )}
          {finale && !kind && (
            <div className={styles.finale}>
              <strong>Merry Christmas</strong>
              <span>
                {config.sender} &amp; {config.recipient}
              </span>
            </div>
          )}
          {!kind && prompt && (
            <button type="button" className={styles.prompt} onClick={action}>
              <b>A</b> {labels[prompt.kind]}
            </button>
          )}
          {panel && (
            <div className={styles.layer} data-kind={kind} key={kind}>
              <section
                role="dialog"
                aria-label={title}
                className={styles.dialog}
              >
                {kind === "letter" && <i className={styles.mail} />}
                <h2>{title}</h2>
                {kind === "welcome" && (
                  <p>{personalize(config.welcome, config)}</p>
                )}
                {kind === "bench" && <p>{personalize(config.bench, config)}</p>}
                {kind === "memory" && (
                  <>
                    <Photograph src={memory.photo} title={memory.title} />
                    {memory.date && <time>{memory.date}</time>}
                    <p>{personalize(memory.description, config)}</p>
                  </>
                )}
                {kind === "gift" && (
                  <>
                    {gift.photo && (
                      <Photograph src={gift.photo} title={gift.title} />
                    )}
                    <p>{personalize(gift.message, config)}</p>
                  </>
                )}
                {kind === "wish" && (
                  <>
                    <p>{personalize(config.wish, config)}</p>
                    <label>
                      {key
                        ? "Your wish · saved on this device"
                        : "Your wish · preview only"}
                      <textarea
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
                        <li key={r}>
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
                  <p className={styles.letter}>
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
                    <button type="button" onClick={() => replay()}>
                      Replay from the start
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={action}
                  className={styles.continue}
                >
                  {actionLabel()} <span aria-hidden>▶</span>
                </button>
              </section>
            </div>
          )}
        </div>
        <Controls move={move} action={action} ready={load === 1} />
        {storageError && (
          <p role="status" className={styles.warning}>
            Storage unavailable. Progress lasts for this visit only.
          </p>
        )}
      </div>
    </div>
  );
}
