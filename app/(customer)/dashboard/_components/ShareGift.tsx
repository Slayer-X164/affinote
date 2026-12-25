"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import GiftQr from "@/components/ui/GiftQr";
import { Check, Copy, LoaderCircle, Share2, X } from "lucide-react";

type Props = {
  title: string;
  id: string;
  className: string;
  showLabel?: boolean;
};

export default function ShareGift({ id, title, className, showLabel }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [url, setUrl] = useState("");

  function open() {
    setUrl(
      new URL(`/v/${id}`, process.env.NEXT_PUBLIC_BASE_URL || location.origin)
        .href,
    );
    dialog.current?.showModal();
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Share ${title}`}
        onClick={open}
        className={`${className} cursor-pointer hover:bg-[#fdf1f5]`}
      >
        <Share2 aria-hidden className="size-[1.08em]" />
        {showLabel && "Share"}
      </button>
      <dialog
        ref={dialog}
        onClose={() => {
          setUrl("");
        }}
        aria-label={title}
        className="m-auto max-h-[92dvh] w-[min(92vw,410px)] overflow-y-auto overscroll-contain rounded-2xl border border-(--edge) bg-white p-4 text-base font-normal whitespace-normal text-[#350611] backdrop:bg-black/40"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold wrap-anywhere">{title}</h2>
          <button
            type="button"
            aria-label="Close"
            className="cursor-pointer py-2 pl-2"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <p className=" mt-4 mb-2 text-(--muted) text-xs">
          Anyone with the link or QR code can view your gift.
        </p>
        {url && (
          <>
            <CopyGiftLink url={url} />
            <GiftQr url={url} />
          </>
        )}
      </dialog>
    </>
  );
}

function CopyGiftLink({ url }: { url: string }) {
  const [status, setStatus] = useState<"idle" | "copying" | "copied" | "manual">("idle");
  const copied = status === "copied";
  const copying = status === "copying";
  const reducedMotion = useReducedMotion();
  const [showSpinner, setShowSpinner] = useState(false);
  const pending = copying && showSpinner;
  const Icon = pending ? LoaderCircle : copied ? Check : Copy;
  const label = copied ? "Gift link copied!" : "Copy gift link";
  const interactive = !reducedMotion && !copying && !copied;

  // Fast clipboard writes should transition straight to the confirmation.
  useEffect(() => {
    if (!copying) return;
    const timer = window.setTimeout(() => setShowSpinner(true), 180);
    return () => window.clearTimeout(timer);
  }, [copying]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setStatus("idle"), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copyGift() {
    if (copying || copied) return;
    setShowSpinner(false);
    setStatus("copying");
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }

  return (
    <>
      <motion.button
        type="button"
        onClick={copyGift}
        aria-disabled={copying || copied}
        whileTap={interactive ? { scale: 0.98, y: 0 } : undefined}
        transition={{ type: "spring", stiffness: 420, damping: 30 }}
        className="relative isolate grid min-h-12 w-full cursor-pointer place-items-center overflow-hidden rounded-xl bg-[#b51e59] px-4 text-sm font-semibold text-white shadow-sm shadow-pink-900/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ac2152] aria-disabled:cursor-default"
      >
        <motion.span
          aria-hidden
          className="absolute inset-0 -z-10 bg-[#be396b]"
          initial={false}
          animate={{ opacity: copied ? 1 : 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.3 }}
        />
        <span className="sr-only" aria-live="polite">
          {copying ? "Copying…" : label}
        </span>
        <AnimatePresence initial={false}>
          <motion.span
            key={pending ? "pending" : label}
            aria-hidden
            className="col-start-1 row-start-1 flex items-center gap-2"
            initial={{ opacity: 0, y: reducedMotion ? 0 : 7 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : -7, transition: { duration: reducedMotion ? 0 : 0.1 } }}
            transition={{ duration: reducedMotion ? 0 : 0.22, ease: "easeOut" }}
          >
            <Icon size={18} className={pending ? "motion-safe:animate-spin" : undefined} />
            {pending ? "Copying…" : label}
          </motion.span>
        </AnimatePresence>
      </motion.button>
      {status === "manual" && (
        <div className="mt-3 text-sm">
          <p role="status">Couldn’t copy automatically. Select the link to copy it manually.</p>
          <input
            aria-label="Gift link"
            readOnly
            value={url}
            onFocus={(event) => event.currentTarget.select()}
            className="mt-2 w-full rounded-lg border border-[#edbbcc] p-2 text-base focus:outline-[#ac2152]"
          />
        </div>
      )}
    </>
  );
}
