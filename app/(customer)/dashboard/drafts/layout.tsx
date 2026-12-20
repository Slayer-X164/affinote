import CollectionBrowser from "../_components/CollectionBrowser";
import PageHeading from "../_components/PageHeading";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <PageHeading
        decorated
        title="Drafts"
        subtitle="Resume editing or finish checkout."
      />
      <CollectionBrowser kind="drafts">{children}</CollectionBrowser>
    </>
  );
}
