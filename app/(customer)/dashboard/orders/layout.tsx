import PageHeading from "../_components/PageHeading";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <PageHeading title="Orders" subtitle="Your purchase history." />
      {children}
    </>
  );
}
