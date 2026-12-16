import { Box } from "lucide-react";
import PageHeading from "../_components/PageHeading";
import { sampleOrders } from "../samples";

export default function OrdersPage() {
  return (
    <>
      <PageHeading title="Orders" subtitle="Your purchase history." />
      <ul className="divide-y divide-(--edge) rounded-[1em] border border-(--edge) bg-(--div-bg) px-[1.2em]">
        {sampleOrders.map(({ name, date, price }) => (
          <li key={name} className="flex items-center gap-[1em] py-[1em]">
            <span className="grid size-[3em] place-items-center rounded-[1em] bg-[#ffeddf] text-[#ae4d04]">
              <Box aria-hidden className="size-[1.7em]" strokeWidth={1.5} />
            </span>
            <div className="flex-1">
              <h2 className="font-[750] lg:font-[650]">{name}</h2>
              <p className="mt-1 text-[.88em] text-(--muted)">{date}</p>
            </div>
            <span className="font-bold lg:font-semibold">{price}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
