import { useEffect, useRef, useState } from "react";

import styles from "./game.module.css";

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
    <div className={styles.controls} onContextMenu={(e) => e.preventDefault()}>
      <div
        role="group"
        aria-label="Move with the direction pad, WASD or arrow keys"
        className={styles.pad}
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
      <span className={styles.medallion} aria-hidden />
      <button
        type="button"
        aria-label="A · Interact"
        className={styles.action}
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
