import type { Config } from "./schema";
import type { Panel } from "./game/bridge";

export type PreviewPanel = { kind: Panel; index: number };

// Structured cloning gives each draft new objects, including unchanged entries.
export function editedPanel(
  before: Config,
  after: Config,
): PreviewPanel | undefined {
  if (before.welcome !== after.welcome || before.title !== after.title)
    return { kind: "welcome", index: 0 };
  if (before.bench !== after.bench) return { kind: "bench", index: 0 };
  if (before.wish !== after.wish) return { kind: "wish", index: 0 };
  if (before.letter !== after.letter || before.signature !== after.signature)
    return { kind: "letter", index: 0 };
  if (
    before.ending !== after.ending ||
    before.celebration !== after.celebration
  )
    return { kind: "ending", index: 0 };

  for (const group of ["memories", "gifts"] as const) {
    if (before[group].length !== after[group].length) continue;
    const index = after[group].findIndex(
      (item, i) => JSON.stringify(item) !== JSON.stringify(before[group][i]),
    );
    if (index !== -1)
      return { kind: group === "memories" ? "memory" : "gift", index };
  }
}
