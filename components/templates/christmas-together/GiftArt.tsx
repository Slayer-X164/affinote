import Image from "next/image";
import type { SmallGift } from "./schema";

export const giftNames: Record<SmallGift, string> = {
  bouquet: "Flower bouquet",
  chocolates: "Chocolates",
  teddy: "Teddy bear",
  cocoa: "Hot cocoa",
  cake: "Strawberry cake",
};

export default function GiftArt({
  item,
  className,
}: {
  item: SmallGift;
  className: string;
}) {
  return (
    <Image
      src={`/christmas-together/gifts/${item}.svg`}
      alt={giftNames[item]}
      width={96}
      height={96}
      className={className}
      unoptimized
    />
  );
}
