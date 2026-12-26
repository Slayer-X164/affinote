import dynamic from "next/dynamic";

export const componentMap = {
  "year-wrap": dynamic(() => import("./year-wrap/YearWrap")),
  "envolope-letter": dynamic(
    () => import("@/components/templates/EnvolopeTemplate"),
  ),
  "flower-surprise": dynamic(
    () => import("@/components/templates/CuteSurprise"),
  ),
  "apology-for-gf": dynamic(
    () => import("@/components/templates/ApologyForGf"),
  ),
  "apology-for-bf-gf": dynamic(
    () => import("@/components/templates/ApologyForBf"),
  ),
  "memory-timeline": dynamic(
    () => import("@/components/templates/MemoryTimeline"),
  ),
  "appreciation-for-friend": dynamic(
    () => import("@/components/templates/AppreciationFriend"),
  ),
  birthday: dynamic(() => import("@/components/templates/Birthday")),
  valentine_1: dynamic(() => import("@/components/templates/Valentine_1")),
  "gratitude-page": dynamic(() => import("@/components/templates/Gratitude")),
  "five-reasons": dynamic(() => import("@/components/templates/FiveReasons")),
  "girlfriend-day": dynamic(
    () => import("@/components/templates/HappyGirlfriendDay"),
  ),
  "couples-day": dynamic(() => import("@/components/templates/CouplesDay")),
};

export type TemplateKey = keyof typeof componentMap;
