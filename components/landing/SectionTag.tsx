const colors = {
  neutral: "bg-[#f0f0f0] before:bg-[#803000]",
  reviews: "bg-[#f76dae] text-white before:bg-[#8f0248]",
  bundles: "bg-[#f7d4e5] text-[#8f0248] before:bg-current",
};

export default function SectionTag({
  children,
  tone = "neutral",
}: {
  children: string;
  tone?: keyof typeof colors;
}) {
  return (
    <span
      className={`inline-flex min-h-[38px] items-center justify-center gap-2 rounded-full border border-black/6 px-[13px]
        py-2 font-semibold before:size-1.5 before:rounded-full
        ${colors[tone]}`}
    >
      {children}
    </span>
  );
}
