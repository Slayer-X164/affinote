import PageHeading from "../_components/PageHeading";
import CollectionBrowser from "../_components/CollectionBrowser";
import { GiftCard, GiftPromotion } from "../_components/GiftCards";
import { getDashboardRecords } from "../records";

export default async function DraftsPage() {
  const { drafts } = await getDashboardRecords();
  return (
    <>
      <PageHeading
        decorated
        title="Drafts"
        subtitle="Resume editing or finish checkout."
      />
      <CollectionBrowser
        kind="drafts"
        items={drafts.map((gift) => ({
          id: gift.id,
          title: gift.title,
          date: gift.date,
          status: gift.status,
          content: <GiftCard item={gift} />,
        }))}
      >
        <GiftPromotion resume={drafts[0]?.href} />
      </CollectionBrowser>
    </>
  );
}
