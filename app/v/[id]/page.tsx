
export const revalidate = 3600; // cache 1 hour

import { supabase } from "@/lib/supabase";
import { configSchema, slug } from "@/components/templates/christmas-together/schema";

import dynamic from "next/dynamic";
import {headers} from "next/headers";
export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

const componentMap: any = {
  [slug]: dynamic(() => import("@/components/templates/christmas-together/GameLoader")),
  "envolope-letter": dynamic(() => import("@/components/templates/EnvolopeTemplate")),
  "flower-surprise": dynamic(() => import("@/components/templates/CuteSurprise")),
  "apology-for-gf": dynamic(() => import("@/components/templates/ApologyForGf")),
  "apology-for-bf-gf": dynamic(() => import("@/components/templates/ApologyForBf")),
  "memory-timeline": dynamic(() => import("@/components/templates/MemoryTimeline")),
  "appreciation-for-friend": dynamic(() => import("@/components/templates/AppreciationFriend")),
  "birthday": dynamic(() => import("@/components/templates/Birthday")),
  "valentine_1": dynamic(() => import("@/components/templates/Valentine_1")),
  "gratitude-page": dynamic(() => import("@/components/templates/Gratitude")),
  "five-reasons":dynamic(()=>import("@/components/templates/FiveReasons")),
  "girlfriend-day":dynamic(()=>import("@/components/templates/HappyGirlfriendDay")),
  "couples-day":dynamic(()=>import("@/components/templates/CouplesDay"))
};

type templateKey = keyof typeof componentMap;

export default async function ViewPage({ params }: any) {
   const headersList = await headers();
  const isBot = headersList.get("x-bot-traffic") === "true";
  // FIX: unwrap promise
  const { id } =await params;



  const { data, error } = await supabase
    .from("template_instance")
    .select("template_id, paid, data")
    .eq("id", id)
    .single();

  if (!data || error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-2xl text-red-600">
          ❌ Invalid link. Page not found.
        </h1>
      </div>
    );
  }

  if (!data.paid) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-2xl text-red-600 font-bold">🚫 Payment Pending</h1>
        <p className="text-gray-600 mt-2">
          This page is not unlocked yet. Complete payment to access it.
        </p>
      </div>
    );
  }

  const TemplateComponent = componentMap[data.template_id];

  if (!TemplateComponent) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-xl text-gray-600">Template not found.</h1>
      </div>
    );
  }
  if (isBot) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-xl text-gray-600">Template not found.</h1>
      <div className="min-h-screen flex items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-semibold">
          Someone shared a special page with you 💌
        </h1>
        <p className="text-gray-500 mt-2">
          Open the link to view the full surprise.
        </p>
      </div>
      </div>
    );
  }
  if (data.template_id === slug) {
    const gift = configSchema.safeParse(data.data);
    if (!gift.success) return <p>This Christmas gift could not be loaded.</p>;
    return <TemplateComponent key={id} config={gift.data} instanceId={id} />;
  }
  return (
    <div className="min-h-screen w-full flex flex-col items-center ">
      <div className="w-full">
        <TemplateComponent {...data.data} />
      </div>
      {/* <p className="text-neutral-400 absolute bottom-0 text-xs py-2 flex items-center gap-1">
        Created using <FaHeart className="text-red-400" />
        <a className="underline text-blue-400" href="https://affinote.site">
          Affinote
        </a>
      </p> */}
    </div>
  );
}
