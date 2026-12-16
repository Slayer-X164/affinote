import type { ReactNode, Ref } from "react";
import { X } from "lucide-react";

export const dialogAction =
  "rounded-xl bg-[#171617] px-4 py-3 text-center font-semibold text-white";

interface GiftDialogProps {
  ref: Ref<HTMLDialogElement>;
  title: string;
  onClose: () => void;
  action?: ReactNode;
  children: ReactNode;
}

export default function GiftDialog({
  ref,
  title,
  onClose,
  action,
  children,
}: GiftDialogProps) {
  const layout = action
    ? "w-[min(800px,96vw)] font-(family-name:--font-geist-sans) text-base leading-normal font-normal"
    : "w-[min(1060px,95vw)] pb-[22px]";

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      className={`m-auto max-h-[90dvh] overflow-auto overscroll-contain rounded-[20px] border-0 bg-white px-[22px]
        text-left text-[#171617] backdrop:bg-[#17161799]
        max-[561px]:px-3
        ${layout}`}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-white py-3.5 max-[561px]:gap-1 max-[561px]:text-[14px]">
        {action ? (
          <strong>{title}</strong>
        ) : (
          <h2 className="text-[32px] font-bold text-balance max-[561px]:text-[25px]">
            {title}
          </h2>
        )}
        {action}
        <button
          type="button"
          className="p-2.5"
          aria-label={action ? "Close preview" : "Close catalogue"}
          onClick={(event) => event.currentTarget.closest("dialog")?.close()}
        >
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
