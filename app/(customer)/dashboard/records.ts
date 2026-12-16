// Independent UI examples for the three collection screens.
const designs = {
  lanterns: { title: "Our New Year Adventure", template: "couples-day" },
  cake: { title: "Birthday Surprise", template: "birthday" },
  family: { title: "Our Little Memories", template: "memory-timeline" },
  letter: { title: "A Note for You", template: "envolope-letter" },
  graduation: { title: "Graduation Wishes", template: "appreciation-for-friend" },
};

export type Design = keyof typeof designs;

function example(cover: Design, date: string) {
  return { ...designs[cover], cover, date, image: `/dashboard/covers/${cover}.svg` };
}

export const gifts = [
  { ...example("lanterns", "2026-12-28"), category: "Travel · New Year", status: "Live" },
  { ...example("cake", "2026-12-20"), category: "Birthday", status: "Draft" },
  { ...example("family", "2026-12-10"), category: "Family", status: "Scheduled" },
  { ...example("letter", "2026-12-05"), category: "Just Because", status: "Live" },
  { ...example("graduation", "2026-11-28"), category: "Graduation", status: "Scheduled" },
] as const;

export const draftExamples = [
  { ...example("cake", "2026-12-28"), task: "Add photos", progress: 60 },
  { ...example("family", "2026-12-20"), task: "Write message", progress: 45 },
  { ...example("letter", "2026-12-10"), task: "Choose music", progress: 75 },
  { ...example("graduation", "2026-12-05"), title: "Anniversary Page", template: "five-reasons", task: "Add photos", progress: 30 },
  { ...example("lanterns", "2026-12-02"), task: "Write message", progress: 50 },
] as const;

export const orders = [
  { ...example("lanterns", "2026-12-28"), id: "AFN784529", price: 249, status: "Paid" },
  { ...example("cake", "2026-12-20"), id: "AFN784103", price: 199, status: "Delivered" },
  { ...example("graduation", "2026-12-15"), id: "AFN783941", price: 299, status: "Paid" },
  { ...example("letter", "2026-12-12"), id: "AFN783679", price: 149, status: "Pending" },
  { ...example("family", "2026-12-10"), id: "AFN783210", price: 249, status: "Delivered" },
] as const;

export type GiftRecord = (typeof gifts)[number];
export type DraftRecord = (typeof draftExamples)[number];
export type OrderRecord = (typeof orders)[number];

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
});

export function formatDate(date: string) {
  return dateFormat.format(new Date(date));
}
