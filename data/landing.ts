import { Templates } from "./template";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export interface LandingLink {
  label: string;
  href: string;
}

export interface Gift {
  id: string;
  title: string;
  description: string;
  price: number;
  originalPrice: number;
  image: string;
  categories: string[];
}

export interface FeaturedGift extends Omit<Gift, "categories"> {
  mascot: string;
  rating: number;
  loves: number;
  badge: string;
}

export interface Bundle {
  name: string;
  quantity: number;
  price: number;
  image: string;
  benefits: string[];
  badge?: string;
  href: string;
}

export interface LandingContent {
  visible: Record<
    | "hero"
    | "steps"
    | "featured"
    | "reviews"
    | "faq"
    | "bundles"
    | "contact"
    | "footer",
    boolean
  >;
  announcement?: LandingLink;
  navigation: LandingLink[];
  hero: {
    proof: string;
    title: string;
    secondLine: string;
    highlight: string;
    description: string;
    cta: LandingLink;
    action: LandingLink;
  };
  steps: { title: string; description: string; image: string }[];
  featured: FeaturedGift[];
  reviews: { image: string; alt: string }[];
  faqs: { question: string; answer: string }[];
  bundles: Bundle[];
  perks: { icon: string; title: string; text: string }[];
  footer: {
    cta: LandingLink;
    social: LandingLink[];
    columns: { title: string; links: LandingLink[] }[];
    description: string;
    copyright: string;
    note: string;
  };
}

const explore = { label: "Explore Gifts", href: "#explore" };
const allGifts = { label: "All Gifts", href: "#explore" };
const how = { label: "How it works", href: "#how-it-works" };
const bundles = { label: "Bundles", href: "#bundles" };
const contact = { label: "Contact", href: "#contact" };

const catalogue: Gift[] = Templates.map(
  ({ id, title, description, price, st_price, category }) => ({
    id,
    title,
    description,
    price,
    originalPrice: st_price,
    categories: category,
    image: `/landing/gifts/${id}.webp`,
  }),
);

// The three promotional cards intentionally share the copy in the Figma frame.
// Preview and editing always resolve the real template by ID.
const featured: FeaturedGift[] = [
  { id: "apology-for-bf-gf", mascot: "bear" },
  { id: "flower-surprise", mascot: "cat" },
  { id: "five-reasons", mascot: "bunny" },
].map(({ id, mascot }) => ({
  id,
  mascot,
  image: `/landing/gifts/${id}.webp`,
  title: "Special Birthday Wish",
  description:
    "A fun, interactive Affinote template to send heartfelt birthday wishes to someone special.",
  price: 149,
  originalPrice: 429,
  rating: 4.8,
  loves: 103,
  badge: "Most Loved",
}));

const benefits = [
  "Choose any 4 eligible affinote gifts",
  "Personalize each surprise",
  "Use anytime, no time limit or expiration",
  "No recurring charges",
];

export const landing: LandingContent = {
  visible: {
    hero: true,
    steps: true,
    featured: true,
    reviews: true,
    faq: true,
    bundles: true,
    contact: true,
    footer: true,
  },
  navigation: [
    { label: "Home", href: "#home" },
    how,
    { label: "Reviews", href: "#reviews" },
    { label: "About", href: "#faq" },
    contact,
    bundles,
    allGifts,
  ],
  hero: {
    proof: "Loved by 1,650+ Happy Customers",
    title: "Create Memories that live",
    secondLine: "on web",
    highlight: "Forever",
    description:
      "No coding needed. Customize live and get your personal shareable link.",
    action: { label: "Get Your’s", href: "#explore" },
    cta: explore,
  },
  steps: [
    {
      title: "PICK A GIFT",
      image: "gift",
      description:
        "Browse love notes, apologies, birthdays and thank-yous, and choose the one that sounds like you.",
    },
    {
      title: "MAKE IT YOURS",
      image: "heart",
      description:
        "Add your words, names and photos and watch the page update live as you type.",
    },
    {
      title: "PAY ONCE AND SEND",
      image: "mail",
      description:
        "You get a personal link that stays live forever. Share it on WhatsApp, Instagram or anywhere else.",
    },
  ],
  featured,
  reviews: [
    {
      image: "8",
      alt: "That really went well, she even posted to her story. Highly recommended.",
    },
    {
      image: "9",
      alt: "Would definitely be looking for other templates for different occasions.",
    },
    {
      image: "6",
      alt: "I really liked the template. It was good, but for the first time it was showing like it needs money, but some templates are free! I really made my bestie happy.",
    },
    {
      image: "5",
      alt: "No issues, I already found and used lovely templates you have.",
    },
    {
      image: "10",
      alt: "I made a template from you guys and I’m excited for tonight. I love the template. I’ll buy more for special days.",
    },
    {
      image: "4",
      alt: "How many times can we open it? There is no limit. This work I really really love it!",
    },
    {
      image: "7",
      alt: "It is hundred percent real, that’s made my day. Thank you, brother.",
    },
    { image: "3", alt: "Thanks again. Today was her birthday. She loved it!" },
  ],
  faqs: [
    {
      question: "What is Affinote?",
      answer:
        "Affinote turns your words and photos into a cute animated page, like a love note, an apology, a thank-you or a memory timeline, that you send as a single link.",
    },
    {
      question: "Do I need an account?",
      answer:
        "No. Choose a gift and customize it without signing up. Enter your email to receive your link.",
    },
    {
      question: "How much does it cost?",
      answer:
        "Each gift has a one-time price. Open All Gifts to see the current prices and preview your page before paying.",
    },
    {
      question: "How long does my link stay live?",
      answer:
        "Your personal link stays live forever. You can share it and open it as many times as you like.",
    },
    {
      question: "Can I change my page after paying?",
      answer:
        "Check the live preview before paying. If you need a change after payment, contact us with your link.",
    },
    {
      question: "How do I pay?",
      answer:
        "Customize your gift, enter your email and choose Get Shareable Link. Complete the payment through Razorpay.",
    },
    {
      question: "How do I send my page?",
      answer:
        "Copy the link after payment and send it on WhatsApp, Instagram or anywhere else. You can also find it in My Links on the same browser.",
    },
    {
      question: "Something went wrong. Who do I contact?",
      answer:
        "Send us a message below with your email and a description of what happened, or message @getaffinote on Instagram.",
    },
  ],
  bundles: [
    {
      name: "Little Joys",
      quantity: 4,
      price: 299,
      image: "little-joys",
      benefits,
      href: "#little-joys",
    },
    {
      name: "Endless Smiles",
      quantity: 10,
      price: 899,
      image: "endless-smiles",
      benefits,
      badge: "Best Value",
      href: "#endless-smiles",
    },
  ],
  perks: [
    {
      icon: "diamond",
      title: "Instant Access",
      text: "Start creating in seconds",
    },
    { icon: "infinity", title: "Use Anytime", text: "No time limits" },
    {
      icon: "heart",
      title: "More for less",
      text: "Get greater value with bundles",
    },
    { icon: "card", title: "One-time Payment", text: "Pay one , keep forever" },
  ],
  footer: {
    cta: explore,
    social: [
      { label: "@getaffinote", href: "https://www.instagram.com/getaffinote/" },
    ],
    columns: [
      { title: "Explore", links: [allGifts, bundles, how] },
      {
        title: "Support",
        links: [
          { label: "FAQ", href: "#faq" },
          contact,
          { label: "Feedback", href: "#feedback" },
        ],
      },
      {
        title: "Legal",
        links: ["Privacy Policy", "Terms of service", "Refund Policy"].map(
          (label) => ({
            label,
            href: `mailto:contact@affinote.site?subject=${encodeURIComponent("Request for " + label)}`,
          }),
        ),
      },
    ],
    description: "Thoughtful digital gifts for the people who matter.",
    copyright: "© 2026 Affinote. All Rights Reserved",
    note: "Made for the moments that matter ♡",
  },
};

export async function getCatalogue(): Promise<Gift[]> {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY)
    return catalogue;
  // Keep the catalogue usable if the price service is unavailable during revalidation.
  const { data } = await getSupabaseAdmin()
    .from("templates")
    .select("template_id, price")
    .in(
      "template_id",
      catalogue.map((gift) => gift.id),
    )
    .abortSignal(AbortSignal.timeout(4000))
    .returns<{ template_id: string; price: number }[]>();
  const prices = new Map<string, number>(
    data?.map((row) => [row.template_id, row.price]),
  );
  return catalogue.map((gift) => ({
    ...gift,
    price: prices.get(gift.id) ?? gift.price,
  }));
}
