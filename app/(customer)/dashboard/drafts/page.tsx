import PageHeading from "../_components/PageHeading";
import CollectionBrowser from "../_components/CollectionBrowser";
import { GiftCard, GiftPromotion } from "../_components/GiftCards";
import { draftExamples } from "../records";

export default function DraftsPage() {
  return (
    <>
      <PageHeading decorated title="Drafts" subtitle="Continue editing your unfinished surprises." />
      <CollectionBrowser kind="drafts" items={draftExamples.map((draft,index) => ({
        id: draft.cover, title: draft.title, date: draft.date,
        tags: [...(index < 3 ? ["Recently edited"] : []), ...(draft.task === "Add photos" ? ["Need photos"] : [])],
        content: <GiftCard item={draft} />,
      }))}>
        <GiftPromotion resume={draftExamples[0].template}/>
      </CollectionBrowser>
    </>
  );
}
