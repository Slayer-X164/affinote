import { notFound } from "next/navigation";
import { Templates } from "@/data/template";
import { slug } from "@/components/templates/christmas-together/schema";
import ChristmasEditor from "@/components/templates/christmas-together/ChristmasEditor";
import StandardEditor from "@/components/editor/StandardEditor";

export default async function EditPage({
  params,
}: {
  params: Promise<{ templateID: string }>;
}) {
  const { templateID } = await params;
  const template = Templates.find((item) => item.id === templateID);
  if (!template) notFound();

  return template.id === slug ? (
    <ChristmasEditor template={template} />
  ) : (
    <StandardEditor key={template.id} template={template} />
  );
}
