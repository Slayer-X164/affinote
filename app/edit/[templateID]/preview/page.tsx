"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { componentMap, type TemplateKey } from "@/components/templates/catalog";
import GameLoader from "@/components/templates/christmas-together/GameLoader";
import {
  slug,
  type Config,
} from "@/components/templates/christmas-together/schema";
import {
  editedPanel,
  type PreviewPanel,
} from "@/components/templates/christmas-together/preview";
import type { Draft } from "@/components/editor/EditorLayout";

export default function PreviewPage() {
  const { templateID } = useParams<{ templateID: string }>();
  const [preview, setPreview] = useState<{
    draft: Draft;
    panel?: PreviewPanel;
  }>();

  useEffect(() => {
    const editorPath = `/edit/${encodeURIComponent(templateID)}`;
    if (window.parent === window) {
      window.location.replace(editorPath);
      return;
    }
    // Only the matching, same-origin editor can supply the preview draft.
    if (!window.frameElement || window.parent.location.pathname !== editorPath) {
      return;
    }
    function receive({ origin, source, data }: MessageEvent) {
      if (origin !== location.origin || source !== window.parent) return;
      if (data?.type !== "affinote:draft" || data.id !== templateID) return;
      setPreview((previous) => ({
        draft: data.draft,
        panel:
          previous && templateID === slug
            ? editedPanel(previous.draft as Config, data.draft)
            : undefined,
      }));
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape")
        window.parent.postMessage({ type: "affinote:escape" }, location.origin);
    }
    window.addEventListener("message", receive);
    window.addEventListener("keydown", escape);
    window.parent.postMessage({ type: "affinote:ready" }, location.origin);
    return () => {
      window.removeEventListener("message", receive);
      window.removeEventListener("keydown", escape);
    };
  }, [templateID]);

  if (!preview) return null;
  const { draft, panel } = preview;
  if (templateID === slug) {
    const config = draft as Config;
    // Only map and sprite changes require a fresh Phaser scene.
    const scene = JSON.stringify([
      config.first,
      config.second,
      config.snow,
      config.music,
      config.memories.map((memory) => memory.photo),
      config.gifts.map((gift) => gift.wrap),
    ]);
    return (
      <div data-embedded className="min-h-dvh">
        <GameLoader key={scene} config={config} previewPanel={panel} />
      </div>
    );
  }
  const Template = componentMap[templateID.split("--")[0] as TemplateKey];
  return Template ? (
    <div data-embedded className="min-h-dvh">
      <Template {...(draft as Record<string, string>)} />
    </div>
  ) : null;
}
