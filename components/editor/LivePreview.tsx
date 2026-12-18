import { useEffect, useRef, useState } from "react";
import { Maximize2, Monitor, RotateCcw, Smartphone, X } from "lucide-react";
import type { Draft } from "./EditorLayout";

type Props = {
  id: string;
  draft: Draft;
  expanded: boolean;
  setExpanded: (expanded: boolean) => void;
};

export default function LivePreview({
  id,
  draft,
  expanded,
  setExpanded,
}: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [desktop, setDesktop] = useState(false);
  const [restart, setRestart] = useState(0);
  useEffect(() => {
    const send = () =>
      frame.current?.contentWindow?.postMessage(
        { type: "affinote:draft", id, draft },
        location.origin,
      );
    function receive(event: MessageEvent) {
      if (
        event.origin !== location.origin ||
        event.source !== frame.current?.contentWindow
      )
        return;
      if (event.data?.type === "affinote:ready") send();
      if (event.data?.type === "affinote:escape") setExpanded(false);
    }
    window.addEventListener("message", receive);
    send();
    return () => window.removeEventListener("message", receive);
  }, [id, draft, setExpanded]);

  useEffect(() => {
    if (!expanded) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setExpanded(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expanded, setExpanded]);

  const expandLabel = expanded ? "Close preview" : "Expand preview";
  // One preview pixel fits both available dimensions, less the bezel and controls.
  // tan(atan2(length, 1px)) converts the fitted length into a unitless scale.
  return (
    <aside
      className="sticky top-0 h-[calc(100dvh-69px)] min-h-[380px] max-[821px]:relative max-[821px]:h-[min(59svh,550px)] max-[821px]:min-h-[330px]"
      aria-label="Live preview"
    >
      <div
        className="flex h-full flex-col items-center justify-center gap-4 py-6 [container-type:size] [--limit:.85px] max-[821px]:pb-0 data-[expanded=true]:fixed data-[expanded=true]:inset-0 data-[expanded=true]:z-1500 data-[expanded=true]:h-dvh data-[expanded=true]:bg-[#f7f7f9] data-[expanded=true]:p-5 data-[expanded=true]:[--limit:1px]"
        data-expanded={expanded}
      >
        <div className="grid min-h-0 w-full place-items-center p-3.5">
          <div
            className="relative isolate h-[calc(800*var(--unit))] w-[calc(var(--width)*var(--unit))] overflow-hidden rounded-[19px] bg-white shadow-[0_0_0_12px_#0d0d0f,0_24px_46px_5px_#2a244533] [--width:390] data-[desktop=true]:[--width:1280] [--unit:min((100cqw-28px)/var(--width),(100cqh-94px)/800,var(--limit))] after:pointer-events-none after:absolute after:inset-0 after:bg-[url('/preview-watermark.svg')]"
            data-desktop={desktop}
          >
            <iframe
              key={restart}
              ref={frame}
              title="Live template preview"
              src={`/edit/${id}/preview`}
              width={desktop ? 1280 : 390}
              height={800}
              className="absolute inset-0 block origin-top-left border-0 [transform:scale(tan(atan2(var(--unit),1px)))]"
            />
          </div>
        </div>
        <div className="relative flex items-center justify-center gap-3 max-[821px]:gap-1.5 [&_button]:flex [&_button]:h-[38px] [&_button]:cursor-pointer [&_button]:items-center [&_button]:justify-center [&_button]:gap-2 [&_button]:rounded-full [&_button]:text-[14px] [&_button]:font-medium [&_button]:text-[#626078] [&_button:hover]:text-[#6843e7] [&_button[aria-pressed=true]]:bg-[#eeeaff] [&_button[aria-pressed=true]]:text-[#6843e7]">
          <button
            className="w-[38px] rounded-full border border-[#dcdbe3] bg-[#ffffffde] p-[5px] shadow-[0_2px_4px_#24223505]"
            title="Restart preview"
            aria-label="Restart preview"
            onClick={() => setRestart((n) => n + 1)}
          >
            <RotateCcw size={17} />
          </button>
          <div
            className="flex items-center gap-0.5 rounded-full border border-[#dcdbe3] bg-[#ffffffde] p-[5px] shadow-[0_2px_4px_#24223505] [&_button]:px-[15px] max-[821px]:[&_button]:px-2.5"
            role="group"
            aria-label="Preview size"
          >
            <button aria-pressed={!desktop} onClick={() => setDesktop(false)}>
              <Smartphone size={17} /> Phone
            </button>
            <button aria-pressed={desktop} onClick={() => setDesktop(true)}>
              <Monitor size={18} /> Desktop
            </button>
          </div>
          <button
            className="w-[38px] rounded-full border border-[#dcdbe3] bg-[#ffffffde] p-[5px] shadow-[0_2px_4px_#24223505]"
            title={expandLabel}
            aria-label={expandLabel}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? <X size={19} /> : <Maximize2 size={17} />}
          </button>
        </div>
      </div>
    </aside>
  );
}
