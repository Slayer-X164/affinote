
export const revalidate = 3600; // cache 1 hour

import { recipientPhotos } from "@/lib/media/references";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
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



  const { data, error } = await getSupabaseAdmin()
    .from("template_instance")
    .select("template_id, data")
    .eq("id", id)
    .eq("paid", true)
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

  const TemplateComponent = componentMap[data.template_id.split("--")[0] as TemplateKey];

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
    return <GameLoader key={id} config={recipientPhotos(slug,gift.data,id)} instanceId={id} />;
  }
  return (
    <div className="min-h-screen w-full flex flex-col items-center ">
      <div className="w-full">
        <TemplateComponent {...recipientPhotos(data.template_id,data.data,id)} />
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
