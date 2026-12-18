
export const revalidate = 3600; // cache 1 hour

import { supabase } from "@/lib/supabase";
import { configSchema, slug } from "@/components/templates/christmas-together/schema";

import { componentMap, type TemplateKey } from "@/components/templates/catalog";
import GameLoader from "@/components/templates/christmas-together/GameLoader";
import {headers} from "next/headers";
export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ViewPage({ params }: { params: Promise<{ id: string }> }) {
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

  const TemplateComponent = componentMap[data.template_id as TemplateKey];

  if (data.template_id !== slug && !TemplateComponent) {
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
    return <GameLoader key={id} config={gift.data} instanceId={id} />;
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
