import { ChevronDown, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export const inputClasses =
  "mt-[7px] block w-full min-w-0 rounded-[11px] border border-[#efb8cb] bg-[#fffafb] px-[13px] py-[11px] text-[15px] leading-[1.45] font-normal text-ellipsis text-[#291d25] placeholder:text-[#886572] transition-colors hover:border-[#da8da9] focus:border-[#b8446b] focus:bg-white focus:outline-[3px] focus:outline-[#fce1eb] max-[821px]:text-[16px]";
export const labelClasses = "block min-w-0 text-[14px] font-[550]";

type Props = {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
  fields?: string;
  count?: number;
  open?: boolean;
};

export default function FieldGroup({
  icon: Icon,
  title,
  children,
  fields,
  count,
  open,
}: Props) {
  return (
    <details
      open={open}
      data-fields={fields}
      className="group min-w-0 rounded-[19px] border border-rose-200 bg-white px-[23px] shadow-rose-600/8 shadow-xl transition-colors   open:bg-white open:pb-[23px] open:shadow-[0_6px_18px_#94244d0a] max-[821px]:px-[17px] [&>label+label]:mt-4"
    >
      <summary className="flex min-h-[68px] cursor-pointer list-none items-center gap-2.5 text-[17px] font-semibold tracking-[-.02em] max-[821px]:min-h-[60px] [&::-webkit-details-marker]:hidden">
        <Icon
          size={20}
          strokeWidth={1.8}
          className="shrink-0 text-[#b63964]"
          aria-hidden
        />
        {title}
        {count !== undefined && (
          <span className="rounded-full bg-[#fbe5ed] px-2 py-px text-[13px] text-[#a12f57]">
            {count}
          </span>
        )}
        <ChevronDown
          size={18}
          className="ml-auto shrink-0 text-[#b63964] motion-safe:transition-transform group-open:rotate-180"
        />
      </summary>
      {children}
    </details>
  );
}
