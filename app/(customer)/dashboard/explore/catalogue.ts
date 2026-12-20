import { Templates } from "@/data/template";

export const catalogue = Templates.map(
  ({ id, title, category, description, price, st_price, previewImg }) => ({
    id,
    title,
    category,
    description,
    price,
    originalPrice: st_price,
    image:
      id === "christmas-together" ? previewImg : `/landing/gifts/${id}.webp`,
  }),
).sort(
  (a, b) =>
    Number(a.id === "christmas-together") -
    Number(b.id === "christmas-together"),
);
