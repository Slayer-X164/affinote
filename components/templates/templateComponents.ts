"use client";

import dynamic from "next/dynamic";

export const templateComponents = {
  "envolope-letter": dynamic(() => import("./EnvolopeTemplate"), {
    ssr: false,
  }),
  "flower-surprise": dynamic(() => import("./CuteSurprise"), { ssr: false }),
  "apology-for-gf": dynamic(() => import("./ApologyForGf"), { ssr: false }),
  "apology-for-bf-gf": dynamic(() => import("./ApologyForBf"), { ssr: false }),
  "memory-timeline": dynamic(() => import("./MemoryTimeline"), { ssr: false }),
  "appreciation-for-friend": dynamic(() => import("./AppreciationFriend"), {
    ssr: false,
  }),
  birthday: dynamic(() => import("./Birthday"), { ssr: false }),
  valentine_1: dynamic(() => import("./Valentine_1"), { ssr: false }),
  "gratitude-page": dynamic(() => import("./Gratitude"), { ssr: false }),
  "five-reasons": dynamic(() => import("./FiveReasons"), { ssr: false }),
  "girlfriend-day": dynamic(() => import("./HappyGirlfriendDay"), {
    ssr: false,
  }),
  "couples-day": dynamic(() => import("./CouplesDay"), { ssr: false }),
};
