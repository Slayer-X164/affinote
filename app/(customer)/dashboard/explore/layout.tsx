import { catalogue } from "./catalogue";
import CollectionBrowser from "../_components/CollectionBrowser";
import PageHeading from "../_components/PageHeading";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <PageHeading
        title="Explore Gifts"
        subtitle="Choose a template to make your own."
      />
      <CollectionBrowser
        kind="templates"
        categories={[...new Set(catalogue.flatMap((gift) => gift.category))]}
      >
        {children}
      </CollectionBrowser>
    </>
  );
}
