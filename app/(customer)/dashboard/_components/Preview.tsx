"use client";

import { Eye, X } from "lucide-react";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { componentMap, type TemplateKey } from "@/components/templates/catalog";
import GameLoader from "@/components/templates/christmas-together/GameLoader";

export function Preview({
  gift,published=true,
  editHref,
  children,
  className,
}: {
  published?:boolean;gift: { id: string; title: string };
  editHref: string;
  children?: ReactNode;
  className: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const Template =
    gift.id === "christmas-together"
      ? GameLoader
      : componentMap[gift.id.split("--")[0] as TemplateKey];

  return (
    <>
      <button
        type="button"
        className={className}
        aria-label={`Preview ${gift.title}`}
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
          ref.current?.showModal();
        }}
      >
        {children ?? (
          <>
            <Eye size={21} aria-hidden /> Preview
          </>
        )}
      </button>
      <dialog
        ref={ref}
        aria-label={`Preview ${gift.title}`}
        onClose={() => setOpen(false)}
        className="m-auto max-h-[92dvh] w-[min(850px,96vw)] overflow-auto overscroll-contain rounded-[20px] bg-white text-base font-normal whitespace-normal text-[#350611] backdrop:bg-black/50"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-white px-4 py-3">
          <strong className="mr-auto">{gift.title}</strong>
          {published&&<Link
            href={editHref}
            prefetch={false}
            className="rounded-xl bg-[#b84e6c] px-3 py-2 font-semibold text-white"
          >
            Customize
          </Link>}
          <button
            className="cursor-pointer p-2"
            aria-label="Close preview"
            onClick={() => ref.current?.close()}
          >
            <X />
          </button>
        </div>
        {open && (
          <div className="relative isolate [contain:paint]">
            <Template />
          </div>
        )}
      </dialog>
    </>
  );
}
