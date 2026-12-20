import type { ReactNode } from "react";

export default function PanelTitle({ children }: { children: ReactNode }) {
  return (
    <h2
      className="relative w-fit max-w-[calc(100%-1.3em)] text-[1.47em] leading-[1.14] font-[650] tracking-[-.025em]
      after:absolute after:-top-[.22em] after:-right-[1.18em] after:size-[1em] after:bg-[url(/dashboard/rays.svg)] after:bg-contain after:bg-no-repeat"
    >
      {children}
    </h2>
  );
}
