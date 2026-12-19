import type { Config } from "../schema";

export const regions = [
  "Lantern Lane",
  "Memory Lane",
  "Frozen Pond",
  "Wish Tree",
  "Christmas Night",
] as const;
export type Region = (typeof regions)[number];
export type Action =
  "memory" | "gift" | "bench" | "wish" | "letter" | "sign" | "locked";
export type Panel = Action | "welcome" | "journal" | "ending";
export type Target = { kind: Action; index: number };
export type Progress = {
  visited: Region[];
  memories: number[];
  gifts: number[];
  wish: string;
  completed: boolean;
};
export const labels: Record<Action, string> = {
  memory: "View memory",
  gift: "Open gift",
  bench: "Sit together",
  wish: "Make a wish",
  letter: "Read letter",
  sign: "Read sign",
  locked: "View checklist",
};
export function readProgress(key: string | null, config: Config): Progress {
  const clean: Progress = {
    visited: [],
    memories: [],
    gifts: [],
    wish: "",
    completed: false,
  };
  if (!key) return clean;
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    if (!saved) return clean;
    return {
      visited: regions.filter((name) => saved.visited.includes(name)),
      memories: config.memories.flatMap((_, i) =>
        saved.memories.includes(i) ? [i] : [],
      ),
      gifts: config.gifts.flatMap((_, i) =>
        saved.gifts.includes(i) ? [i] : [],
      ),
      wish: typeof saved.wish === "string" ? saved.wish.slice(0, 500) : "",
      completed: saved.completed === true,
    };
  } catch {
    return clean;
  }
}
export type SoundEffect = "step" | "open" | "launch" | "firework";
export type Bridge = {
  config: Config;
  progress: Progress;
  reduced: boolean;
  blocked: boolean;
  direction: { x: number; y: number };
  interact: () => void;
  resume: () => void;
  load: (fraction: number) => void;
  visit: (region: Region) => void;
  prompt: (target: Target | null) => void;
  show: (kind: Panel, index?: number) => void;
  finale: (on: boolean) => void;
  save: () => void;
  sound: (effect: SoundEffect) => void;
  error: () => void;
};
