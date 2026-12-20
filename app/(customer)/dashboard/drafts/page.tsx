import { CollectionResults } from "../_components/CollectionBrowser";
import { GiftCard, GiftPromotion } from "../_components/GiftCards";
import { getDashboardRecords } from "../records";

export default async function DraftsPage() {
  const { drafts } = await getDashboardRecords("drafts");
  return (
    <CollectionResults
      items={drafts.map((gift) => ({
        id: gift.id,
        title: gift.title,
        date: gift.date,
        status: gift.status,
        content: <GiftCard item={gift} />,
      }))}
    >
      <GiftPromotion resume={drafts[0]?.href} />
    </CollectionResults>
  );
}
