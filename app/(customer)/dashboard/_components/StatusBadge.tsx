const styles = {
  Live: "bg-[#e5f6e9] text-[#126d21]",
  Draft: "bg-[#f1eff2] text-(--muted)",
  Paid: "bg-[#e5f6e9] text-[#126d21]",
  Pending: "bg-[#fff0df] text-[#9a4300]",
};

export function StatusBadge({ status }: { status: keyof typeof styles }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-[.85em] py-[.43em] text-[.84em] font-medium ${styles[status]}`}
    >
      <span className="size-2 rounded-full bg-current" />
      {status}
    </span>
  );
}
