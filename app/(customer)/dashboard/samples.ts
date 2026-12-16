// Design fixtures only. These are not customer records or payment confirmations.
export type GiftPreview = {
  title: string;
  date: string;
  image: string;
  template: string;
  status: "Live" | "Draft";
};

export const sampleGifts: GiftPreview[] = [
  {
    title: "Our New Year Adventure",
    date: "Dec 28, 2026",
    image: "/dashboard/adventure.svg",
    template: "couples-day",
    status: "Live",
  },
  {
    title: "Birthday Surprise",
    date: "Dec 20, 2026",
    image: "/dashboard/birthday.svg",
    template: "birthday",
    status: "Live",
  },
  {
    title: "Our Little Memories",
    date: "Dec 10, 2026",
    image: "/dashboard/memories.svg",
    template: "memory-timeline",
    status: "Draft",
  },
  {
    title: "Five Reasons I Love You",
    date: "Dec 5, 2026",
    image: "/landing/gifts/five-reasons.webp",
    template: "five-reasons",
    status: "Live",
  },
  {
    title: "A Little Thank You",
    date: "Nov 28, 2026",
    image: "/landing/gifts/gratitude-page.webp",
    template: "gratitude-page",
    status: "Live",
  },
  {
    title: "A Letter for You",
    date: "Nov 19, 2026",
    image: "/landing/gifts/envolope-letter.webp",
    template: "envolope-letter",
    status: "Draft",
  },
  {
    title: "Just for You",
    date: "Nov 12, 2026",
    image: "/landing/gifts/flower-surprise.webp",
    template: "flower-surprise",
    status: "Live",
  },
  {
    title: "Best Friends Forever",
    date: "Nov 4, 2026",
    image: "/landing/gifts/appreciation-for-friend.webp",
    template: "appreciation-for-friend",
    status: "Live",
  },
];

export const published = sampleGifts.filter((gift) => gift.status === "Live");
export const drafts = sampleGifts.filter((gift) => gift.status === "Draft");
export const sampleOrders = [
  { name: "Happy Couples Day", date: "Dec 28, 2026", price: "₹149" },
  { name: "Birthday Page", date: "Dec 20, 2026", price: "₹149" },
  { name: "Little Joys Bundle", date: "Dec 5, 2026", price: "₹399" },
  { name: "Flower Surprise", date: "Nov 12, 2026", price: "₹149" },
];

// The catalogue does not supply per-template reviews yet.
export const sampleGiftReviews = { rating: 4.8, loves: 103 };
