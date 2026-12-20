import CollectionBrowser from "../_components/CollectionBrowser";
import Link from "next/link";
import PageHeading from "../_components/PageHeading";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <PageHeading
        decorated
        title="My Gifts"
        subtitle="All the beautiful pages you’ve created and shared."
      />
      <CollectionBrowser kind="gifts">{children}</CollectionBrowser>
      <details className="mt-6 rounded-2xl border border-(--edge) bg-white p-5">
        <summary className="cursor-pointer font-semibold text-(--accent)">
          Find a missing gift
        </summary>
        <p className="mt-2 text-base">
          Sign in with the Google account used for delivery. For another email
          or an older order,{" "}
          <Link className="underline" href="/#contact">
            contact support
          </Link>{" "}
          with your payment reference and purchase date. Never send card details
          or a one-time code.
        </p>
      </details>
    </>
  );
}
