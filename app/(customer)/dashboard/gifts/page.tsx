import { CollectionResults } from "../_components/CollectionBrowser";
import { GiftCard, GiftPromotion } from "../_components/GiftCards";
import { getDashboardRecords } from "../records";

export default async function GiftsPage() {
  const { gifts } = await getDashboardRecords("gifts");
  return (
    <CollectionResults
      items={gifts.map((gift) => ({
        id: gift.id,
        title: gift.title,
        date: gift.date,
        status: gift.status,
        content: <GiftCard item={gift} />,
      }))}
    >
      <GiftPromotion />
    </CollectionResults>
  );
}
