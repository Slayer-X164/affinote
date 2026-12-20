"use client";

import { useRef, useState } from "react";
import { Copy, Share2, X } from "lucide-react";

type Props = {
  title: string;
  id: string;
  className: string;
  showLabel?: boolean;
};

export default function ShareGift({ id, title, className, showLabel }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [message, setMessage] = useState("");

  async function copyGift() {
    const url = new URL(
      `/v/${id}`,
      process.env.NEXT_PUBLIC_BASE_URL || location.origin,
    ).href;
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Gift link copied.");
    } catch {
      setMessage(`Copy this link: ${url}`);
    }
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Share ${title}`}
        onClick={() => dialog.current?.showModal()}
        className={`${className} cursor-pointer hover:bg-[#fdf1f5]`}
      >
        <Share2 aria-hidden className="size-[1.08em]" />
        {showLabel && "Share"}
      </button>
      <dialog
        ref={dialog}
        onClose={() => setMessage("")}
        aria-label={title}
        className="m-auto w-[min(92vw,410px)] rounded-2xl border border-(--edge) bg-white p-6 text-base font-normal whitespace-normal text-[#350611] backdrop:bg-black/40"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold wrap-anywhere">{title}</h2>
          <button
            type="button"
            aria-label="Close"
            className="cursor-pointer p-2"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <p className="my-4 text-(--muted)">
          Anyone with this link can view your gift.
        </p>
        <button
          type="button"
          className="flex w-full cursor-pointer items-center gap-2 rounded-xl bg-[#fde4ee] p-3 font-semibold text-(--accent)"
          onClick={copyGift}
        >
          <Copy size={18} /> Copy gift link
        </button>
        {message && (
          <p className="mt-2 wrap-anywhere" role="status">
            {message}
          </p>
        )}
      </dialog>
    </>
  );
}
