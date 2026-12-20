import { z } from "zod";

export const slug = "christmas-together";
export const colors = ["teal", "rose", "blue", "plum", "red", "gold"] as const;
export const smallGifts = [
  "bouquet",
  "chocolates",
  "teddy",
  "cocoa",
  "cake",
] as const;
export type SmallGift = (typeof smallGifts)[number];
const character = z.object({
  hair: z.enum(["waves", "buns", "crop"]),
  tone: z.enum(["peach", "honey", "cocoa"]),
  coat: z.enum(colors),
});

// Permanent, same-origin references only. Recipient parameters are added
// after validation and are never persisted in the gift.
export const mediaRef = z.templateLiteral(["/api/media/", z.uuidv4()]);

const image = z
  .string()
  .max(2048)
  .refine(
    (value) =>
      mediaRef.safeParse(value).success ||
      /^https:\/\/ik\.imagekit\.io\/[^\s]+$/i.test(value) ||
      /^\/christmas-together\/postcard[1-3]\.png$/.test(value),
    "Choose a photo",
  );
function configuration(minLength: number) {
  const text = (max: number) => z.string().trim().min(minLength).max(max);
  return z.object({
    sender: text(32),
    recipient: text(32),
    title: text(55),
    welcome: text(450),
    first: character,
    second: character,
    memories: z
      .array(
        z.object({
          photo: image,
          title: text(70),
          description: text(700),
          date: z.union([z.iso.date(), z.literal("")]),
        }),
      )
      .min(1)
      .max(16)
      .transform((memories) => memories.slice(0, 2)),
    bench: text(700),
    wish: text(700),
    gifts: z
      .array(
        z.object({
          title: text(70),
          message: text(700),
          smallGift: z.enum(smallGifts).optional(),
          wrap: z.enum(colors),
        }),
      )
      .min(1)
      .max(8),
    letter: text(5000),
    celebration: text(150),
    signature: z.string().max(80),
    ending: text(500),
    music: z.boolean(),
    snow: z.boolean(),
    locked: z.boolean(),
  });
}
export const draftSchema = configuration(0);
export const configSchema = configuration(1);
export type Config = z.infer<typeof configSchema>;
export const defaults: Config = {
  sender: "Alex",
  recipient: "Sarah",
  title: "A Christmas Together",
  welcome:
    "Hey, [recipientName]! I hid a few surprises in the snow. Take my hand and let’s find them.",
  first: { hair: "waves", tone: "peach", coat: "teal" },
  second: { hair: "buns", tone: "peach", coat: "rose" },
  memories: [
    {
      photo: "/christmas-together/postcard1.png",
      title: "The long way home",
      description:
        "We missed the last bus and walked for an hour. I still think that was the best part of our date.",
      date: "",
    },
    {
      photo: "/christmas-together/postcard2.png",
      title: "Our little getaway",
      description:
        "Two mugs of cocoa, one blanket, and you stealing all the marshmallows.",
      date: "",
    },
  ],
  bench:
    "Let’s stay here a little longer. I want to remember how quiet the world feels with you beside me.",
  wish: "I wish for a hundred more winters of warming my cold hands in your pockets.",
  gifts: [
    {
      title: "One slow Sunday",
      message:
        "A coupon for breakfast in bed, your favorite playlist and absolutely no alarms.",
      smallGift: "cocoa",
      wrap: "rose",
    },
    {
      title: "A tiny confession",
      message: "I still smile at my phone every time your name pops up.",
      smallGift: "bouquet",
      wrap: "teal",
    },
    {
      title: "My promise",
      message:
        "Even when we’re old and gray, I’ll save the last bite of dessert for you.",
      smallGift: "cake",
      wrap: "gold",
    },
  ],
  letter:
    "Dear [recipientName],\n\nIf I could wrap up a moment, I’d pick one of our ordinary evenings. You humming in the kitchen, me trying to guess the tune, and neither of us in a hurry to be anywhere else.\n\nThank you for making the smallest moments feel like Christmas. I can’t wait to see what next year brings us.\n\nAll my love,",
  celebration: "Merry Christmas",
  signature: "",
  ending:
    "Of all the places we walked tonight, right here with you is my favorite.",
  music: true,
  snow: true,
  locked: false,
};
export function personalize(value: string, c: Config) {
  return value.replace(/\[(recipientName|senderName)\]/g, (_, key) =>
    key === "recipientName" ? c.recipient : c.sender,
  );
}
