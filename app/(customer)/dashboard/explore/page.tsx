import { Nunito } from "next/font/google";
import ExploreGiftCard from "@/components/ui/ExploreGiftCard";
import { catalogue } from "./catalogue";
import { CollectionResults } from "../_components/CollectionBrowser";

export const metadata = { title: "Explore Gifts" };

const nunito = Nunito({ subsets: ["latin"] });

export default async function ExploreGiftsPage() {
  return (
    <CollectionResults
      gridClassName={nunito.className}
      items={(await catalogue()).map((gift, index) => ({
        id: gift.id,
        title: gift.title,
        category: gift.category,
        description: gift.description,
        price: gift.price,
        content: (
          <ExploreGiftCard
            gift={gift}
            eager={index < 2}
            fromDashboard
          />
        ),
      }))}
    />
  );
}
