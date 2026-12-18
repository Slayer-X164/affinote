import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

export const inputClasses =
  "mt-[7px] block w-full min-w-0 rounded-[11px] border border-[#dcdce5] bg-[#fcfcfd] px-[13px] py-[11px] text-[15px] leading-[1.45] font-normal text-ellipsis text-[#2e2d3f] focus:border-[#6843e7] focus:bg-white focus:outline-[3px] focus:outline-[#eeeaff] max-[821px]:text-[16px]";
export const labelClasses = "block min-w-0 text-[14px] font-[550]";

type Props = {
  title: string;
  children: ReactNode;
  fields?: string;
  count?: number;
  open?: boolean;
};

export default function FieldGroup({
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
      className="group min-w-0 rounded-[19px] border border-[#e6e5eb] bg-white px-[23px] open:pb-[23px] max-[821px]:px-[17px] [&>label+label]:mt-4"
    >
      <summary className="flex min-h-[68px] cursor-pointer list-none items-center gap-2.5 text-[17px] font-[610] tracking-[-.02em] hover:text-[#6843e7] max-[821px]:min-h-[60px] [&::-webkit-details-marker]:hidden">
        {title}
        {count !== undefined && (
          <span className="rounded-lg bg-[#f3f3f7] px-2 py-px text-[13px] text-[#6e6d80]">
            {count}
          </span>
        )}
        <ChevronDown
          size={18}
          className="ml-auto text-[#6e6d80] group-open:rotate-180"
        />
      </summary>
      {children}
    </details>
  );
}
