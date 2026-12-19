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
  // One preview pixel fits both available dimensions, less the bezel, title, and controls.
  // tan(atan2(length, 1px)) converts the fitted length into a unitless scale.
  return (
    <aside
      className="sticky max-[821]:my-10 top-0 h-[calc(100dvh-69px)] min-h-[380px] max-[821px]:relative max-[821px]:h-[min(59svh,550px)] max-[821px]:min-h-[330px] data-[expanded=true]:z-[9999]"
      aria-label="Live preview"
      data-expanded={expanded}
    >
      <div
        className="flex h-full flex-col items-center justify-center gap-4 py-6 [container-type:size] [--limit:.85px] max-[821px]:pb-0 data-[expanded=true]:fixed data-[expanded=true]:inset-0 data-[expanded=true]:z-1500 data-[expanded=true]:h-dvh data-[expanded=true]:bg-[#fff5f8] data-[expanded=true]:p-5 data-[expanded=true]:[--limit:1px]"
        data-expanded={expanded}
      >
        <h2 className="shrink-0 text-[14px] max-[821]:text-[13px] text-center font-medium text-[#684f5b]/50">
          Live Preview (reflects yours changes in real-time)
        </h2>
        <div className="relative grid min-h-0 w-full place-items-center p-3.5">
          {!desktop && !expanded && <PreviewDecorations />}
          <div
            className="relative isolate h-[calc(800*var(--unit))] w-[calc(var(--width)*var(--unit))] rounded-[14px] shadow-[0_0_0_4px_#1c1219,0_22px_46px_5px_#8f305537] [--width:390] data-[desktop=true]:[--width:1280] [--unit:min((100cqw-28px)/var(--width),(100cqh-128px)/800,var(--limit))]"
            data-desktop={desktop}
          >
            <div className="relative size-full overflow-hidden rounded-[inherit] bg-white after:pointer-events-none after:absolute after:inset-0 after:bg-[url('/preview-watermark.svg')]">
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
            <div
              aria-hidden
              className="pointer-events-none absolute opacity-80 -inset-1 overflow-hidden rounded-[23px] [container-type:size] select-none"
            >
              <span className="absolute top-[3.6em] left-[3.6em] w-[12.5em] -translate-1/2 -rotate-45 bg-linear-to-r from-[#ffdc27] via-[#ff8500] to-[#ff1b00] text-center text-[clamp(11px,7.5cqmin,17px)] leading-[1.7] font-medium text-white">
                Preview
              </span>
            </div>
          </div>
        </div>
        <div className="relative flex items-center justify-center gap-3 max-[821px]:gap-1.5 [&_button]:flex [&_button]:h-[38px] [&_button]:cursor-pointer [&_button]:items-center [&_button]:justify-center [&_button]:gap-2 [&_button]:rounded-full [&_button]:text-[14px] [&_button]:font-medium [&_button]:text-[#684f5b] [&_button]:transition-colors [&_button:hover]:bg-[#fce6ef] [&_button:hover]:text-[#981638] [&_button[aria-pressed=true]]:bg-[#b74069] [&_button[aria-pressed=true]]:text-white">
          <button
            className="w-[38px] rounded-full border border-[#f3bfd0] bg-[#fffbfc] p-[5px] shadow-[0_3px_9px_#94244d0a]"
            title="Restart preview"
            aria-label="Restart preview"
            onClick={() => setRestart((n) => n + 1)}
          >
            <RotateCcw size={17} />
          </button>
          <div
            className="flex items-center gap-0.5 rounded-full border border-[#f3bfd0] bg-[#fffbfc] p-[5px] shadow-[0_3px_9px_#94244d0a] [&_button]:px-[15px] max-[821px]:[&_button]:px-2.5 max-[381px]:[&_button]:px-2"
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
            className="w-[38px] rounded-full border border-[#f3bfd0] bg-[#fffbfc] p-[5px] shadow-[0_3px_9px_#94244d0a]"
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

function PreviewDecorations() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_center,#f8d3df88,transparent_70%)] text-[#c74870] min-[821px]:max-[1140px]:hidden"
    >
      <div className="absolute inset-0 opacity-65 bg-[radial-gradient(circle,#ee94b7_.9px,transparent_1px)] bg-size-[17.5px_17.5px] [mask-image:linear-gradient(135deg,black,transparent_18%,transparent_82%,black)]" />
      <svg
        viewBox="0 0 70 72"
        className="absolute top-[22%] left-[2%] w-[11%] -rotate-12 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
      >
        <path d="M32 58C25 51 3 38 9 24c4-10 17-7 22 5 4-12 19-15 23-5 6 14-14 27-22 34Z" />
        <path d="M45 13 48 5m6 11 7-7m-2 14 8-2M16 33q-2-7 3-8" />
      </svg>
      <svg
        viewBox="0 0 100 138"
        className="absolute right-[1%] bottom-[17%] w-[16%] fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
      >
        <path
          d="M3 133Q56 116 48 94C41 75 19 98 39 105Q69 114 67 56"
          strokeDasharray="5 7"
        />
        <path d="M23 20 91 4 67 51 50 39 38 51 36 31Z" fill="#fffafb" />
        <path d="M36 31 91 4 44 36 38 51Z" fill="#fbd6e3" />
        <path d="m44 36 6 3" />
      </svg>
    </div>
  );
}
