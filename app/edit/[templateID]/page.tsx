import { notFound } from "next/navigation";
import {storefront} from "@/lib/admin/store";
import StoreVisit from "@/components/ui/StoreVisit";
import { slug } from "@/components/templates/christmas-together/schema";
import ChristmasEditor from "@/components/templates/christmas-together/ChristmasEditor";
import StandardEditor from "@/components/editor/StandardEditor";

export default async function EditPage({
  params,
}: {
  params: Promise<{ templateID: string }>;
}) {
  const { templateID } = await params;
  const {prefs,items}=await storefront();
  if(prefs.maintenance)return <p className="p-10">The store is under maintenance. Please check back soon.</p>;
  const template = items.find((item) => item.id === templateID);
  if (!template) notFound();

  return <><StoreVisit template={template.id}/>{template.id === slug ? (
    <ChristmasEditor template={template} />
  ) : (
    <StandardEditor key={template.id} template={template} />
  )}</>;
}
