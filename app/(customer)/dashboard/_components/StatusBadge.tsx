import { Calendar, ImageIcon, Music, Pencil } from "lucide-react";

const styles = {
  Live: "bg-[#e5f6e9] text-[#126d21]",
  Draft: "bg-[#f1eff2] text-(--muted)",
  Scheduled: "bg-[#f2e8ff] text-[#5713ad]",
  Paid: "bg-[#e5f6e9] text-[#126d21]",
  Pending: "bg-[#fff0df] text-[#9a4300]",
  Delivered: "bg-[#f2e8ff] text-[#5713ad]",
  "Add photos": "bg-[#fff1d6] text-[#913509]",
  "Write message": "bg-[#f2e8ff] text-[#5815af]",
  "Choose music": "bg-[#fbeaff] text-[#881496]",
};
const icons = {
  Scheduled: Calendar,
  "Add photos": ImageIcon,
  "Write message": Pencil,
  "Choose music": Music,
};

export function StatusBadge({ status, overlay = false }: {status: keyof typeof styles; overlay?: boolean}) {
  const Icon = status in icons ? icons[status as keyof typeof icons] : null;
  return (
    <span className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-[.84em] font-medium ${styles[status]}
      ${overlay ? "rounded-full shadow-sm" : "rounded-[.7em]"}`}>
      {Icon ? <Icon size={16} aria-hidden /> : <span className={`size-2 rounded-full ${status === "Draft" ? "bg-gray-400" : "bg-current"}`} />}
      {overlay && status === "Add photos" ? "Need photos" : status}
    </span>
  );
}
