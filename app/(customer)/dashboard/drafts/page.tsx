import GiftList from "../_components/GiftList";
import PageHeading from "../_components/PageHeading";
import { drafts } from "../samples";

export default function DraftsPage() {
  return (
    <>
      <PageHeading title="Drafts" subtitle="Continue editing your gifts." />
      <GiftList gifts={drafts} />
    </>
  );
}
