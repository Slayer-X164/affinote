import GiftList from "../_components/GiftList";
import PageHeading from "../_components/PageHeading";
import { published } from "../samples";

export default function GiftsPage() {
  return (
    <>
      <PageHeading title="My Gifts" subtitle="Your published gifts." />
      <GiftList gifts={published} />
    </>
  );
}
