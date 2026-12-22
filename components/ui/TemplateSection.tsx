"use client";

import { useState } from "react";
import type { Templates as Catalog } from "@/data/template";
import TemplateCard from "./TemplateCard";
import MostUsed from "./MostUsed";

export default function TemplateSection({templates:Templates,featured}:{templates:typeof Catalog;featured:string[]}) {
const categories = ["all", ...new Set(Templates.flatMap((t) => t.category))];


  const [category, setCategory] = useState("all");
  const filtered = Templates.filter(
    (t) => category === "all" || t.category.includes(category),
  );

  return (
    <div className="mx-[max(3%,(100%-1200px)/2)] max-[701px]:mx-[4%] mt-[37px] max-[701px]:mt-7">
      <MostUsed items={featured.flatMap(id=>Templates.filter(t=>t.id===id))} />
      <section
        id="explore"
        className="mt-[55px] scroll-mt-6 max-[701px]:mt-[22px]"
      >
        <h2 className="text-[31px] leading-10 font-[530] tracking-[-.045em] max-[701px]:text-2xl max-[701px]:leading-[31px]">
          Explore Gifts
        </h2>
        <div
          role="group"
          aria-label="Template category"
          className="mt-[15px] mb-7 flex flex-wrap gap-2.5 max-[701px]:mt-3 max-[701px]:mb-[18px] max-[701px]:gap-1.5 max-[381px]:gap-1"
        >
          {categories.map((name) => (
            <button
              className="h-[34px] cursor-pointer rounded-full border border-[#f5ccd7] bg-[#ffffff45] px-[19px] text-[14px] font-medium text-[#79082e] capitalize hover:border-[#b8446b] aria-pressed:border-transparent aria-pressed:bg-[linear-gradient(112deg,#b74970,#be3e67_50%,#b34c71)] aria-pressed:font-[650] aria-pressed:text-white max-[701px]:h-8 max-[701px]:px-[2.65vw] max-[701px]:text-[min(3.2vw,14px)] max-[381px]:px-[2.35vw]"
              key={name}
              aria-pressed={category === name}
              onClick={() => setCategory(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-4 gap-x-[15px] gap-y-6 max-[951px]:grid-cols-3 max-[701px]:grid-cols-2 max-[701px]:gap-x-2.5 max-[701px]:gap-y-3.5">
          {filtered.map((t) => (
            <TemplateCard key={t.id} {...t} />
          ))}
        </div>
      </section>
    </div>
  );
}
