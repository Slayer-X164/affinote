import PageHeading from "../_components/PageHeading";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <PageHeading title="Orders" subtitle="Your purchase history." />
      <ul className="divide-y divide-(--edge) rounded-[1em] border border-(--edge) bg-(--div-bg) px-[1.2em]">
        {children}
      </ul>
    </>
  );
}
