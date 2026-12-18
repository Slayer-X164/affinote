import { useEffect, useRef, useState } from "react";

export function Controls({
  move,
  action,
  ready,
}: {
  move: (x: number, y: number) => void;
  action: () => void;
  ready: boolean;
}) {
  const pointer = useRef<number | null>(null);
  const [held, setHeld] = useState("");
  useEffect(() => {
    function clear() {
      pointer.current = null;
      setHeld("");
      move(0, 0);
    }
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", clear);
    return () => {
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange", clear);
    };
  }, [move]);
  function direction(e: React.PointerEvent<HTMLDivElement>) {
    if (pointer.current !== e.pointerId) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5,
      y = (e.clientY - box.top) / box.height - 0.5;
    const dx =
      Math.abs(x) > 0.13 && Math.abs(x) > Math.abs(y) * 0.55 ? Math.sign(x) : 0;
    const dy =
      Math.abs(y) > 0.13 && Math.abs(y) > Math.abs(x) * 0.55 ? Math.sign(y) : 0;
    move(dx, dy);
    setHeld(dx || dy ? "pressed" : "");
  }
  function release(e: React.PointerEvent<HTMLDivElement>) {
    if (pointer.current !== e.pointerId) return;
    pointer.current = null;
    setHeld("");
    move(0, 0);
  }
  return (
    <div
      className="flex h-(--bar-height) items-center justify-between group-data-[intro=true]/game:hidden motion-safe:transition-[margin] motion-safe:duration-300 motion-safe:ease-out relative touch-none border-t-3 border-[#3d3c5d] pr-[7cqw] pl-[5cqw] [--bar-height:min(28cqw,17dvh)] starting:mb-[calc(-1*var(--bar-height))] landscape:[@media(max-height:540px)]:[--bar-height:100px] landscape:[@media(max-height:540px)]:absolute landscape:[@media(max-height:540px)]:inset-x-0 landscape:[@media(max-height:540px)]:bottom-0 landscape:[@media(max-height:540px)]:border-0 landscape:[@media(max-height:540px)]:pointer-events-none landscape:[@media(max-height:540px)]:px-2 landscape:[@media(max-height:540px)]:[&>*]:pointer-events-auto"
      onContextMenu={(e) => e.preventDefault()}
    >
      <div
        role="group"
        aria-label="Move with the direction pad, WASD or arrow keys"
        className="touch-none! bg-contain bg-center bg-no-repeat [-webkit-tap-highlight-color:transparent] landscape:[@media(max-height:540px)]:bg-[#181b39] landscape:[@media(max-height:540px)]:opacity-90 h-[91%] aspect-[1.1] bg-[url('/christmas-together/pad.png')] data-[held=pressed]:translate-y-0.5 data-[held=pressed]:brightness-84"
        data-held={held}
        onPointerDown={(e) => {
          if (pointer.current !== null) return;
          pointer.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          direction(e);
        }}
        onPointerMove={direction}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onPointerUp={release}
      />
      <span
        className="absolute start-1/2 size-[8cqw] -translate-x-1/2 bg-[url('/christmas-together/heart.png')] bg-contain bg-center before:absolute before:top-[48%] before:right-full before:h-[3px] before:w-[5cqw] before:bg-[#585878] after:absolute after:top-[48%] after:left-full after:h-[3px] after:w-[5cqw] after:bg-[#585878] landscape:[@media(max-height:540px)]:hidden"
        aria-hidden
      />
      <button
        type="button"
        aria-label="A · Interact"
        className="touch-none! bg-contain bg-center bg-no-repeat [-webkit-tap-highlight-color:transparent] landscape:[@media(max-height:540px)]:bg-[#181b39] landscape:[@media(max-height:540px)]:opacity-90 h-[68%] aspect-square bg-[url('/christmas-together/a.png')] active:translate-y-0.5 active:brightness-84"
        disabled={!ready}
        onPointerDown={(e) => {
          if (e.button === 0) action();
        }}
        onClick={(e) => {
          if (e.detail === 0) action();
        }}
      />
    </div>
  );
}
