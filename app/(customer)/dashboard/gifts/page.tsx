import PageHeading from "../_components/PageHeading";
import CollectionBrowser from "../_components/CollectionBrowser";
import { GiftCard, GiftPromotion } from "../_components/GiftCards";
import { gifts } from "../records";

export default function GiftsPage() {
  return (
    <>
      <PageHeading decorated title="My Gifts" subtitle="All the beautiful pages you’ve created and shared." />
      <CollectionBrowser kind="gifts" items={gifts.map(gift => ({
        id: gift.cover, title: gift.title, date: gift.date, tags: [gift.status],
        content: <GiftCard item={gift} />,
      }))}>
        <GiftPromotion/>
      </CollectionBrowser>
    </>
  );
}
