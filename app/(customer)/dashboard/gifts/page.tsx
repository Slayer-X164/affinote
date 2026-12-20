import Link from "next/link";
import PageHeading from "../_components/PageHeading";
import CollectionBrowser from "../_components/CollectionBrowser";
import { GiftCard, GiftPromotion } from "../_components/GiftCards";
import { getDashboardRecords } from "../records";

export default async function GiftsPage() {
  const { gifts } = await getDashboardRecords();
  return (
    <>
      <PageHeading
        decorated
        title="My Gifts"
        subtitle="All the beautiful pages you’ve created and shared."
      />
      <CollectionBrowser
        kind="gifts"
        items={gifts.map((gift) => ({
          id: gift.id,
          title: gift.title,
          date: gift.date,
          status: gift.status,
          content: <GiftCard item={gift} />,
        }))}
      >
        <GiftPromotion />
      </CollectionBrowser>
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
