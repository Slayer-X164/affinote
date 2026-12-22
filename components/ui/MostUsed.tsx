import type {Templates} from "@/data/template";
import MostUsedTemplateCard from "./MostUsedTemplateCard";

export default function MostUsed({items:MostUsedTemplates}:{items:typeof Templates}) {
 if(!MostUsedTemplates.length)return null;
  return (
    <section>
      <h2 className="font-[530] tracking-[-.045em] text-[29px] leading-9 max-[701px]:text-2xl max-[701px]:leading-[31px]">
        Featured templates :
      </h2>
      <div className="mt-[18px] grid grid-cols-[1.07fr_1fr_1.07fr] gap-4 max-[701px]:-mx-[4vw] max-[701px]:mt-[7px] max-[701px]:flex max-[701px]:snap-x max-[701px]:snap-mandatory max-[701px]:scroll-px-[4vw] max-[701px]:gap-3 max-[701px]:overflow-x-auto max-[701px]:px-[4vw] max-[701px]:pt-1.5 max-[701px]:pb-2.5 max-[701px]:[scrollbar-width:none]">
        {MostUsedTemplates.map((template) => (
          <MostUsedTemplateCard key={template.id} {...template} />
        ))}
      </div>
    </section>
  );
}
