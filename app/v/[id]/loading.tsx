import { Gift } from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <main className="grid min-h-dvh place-items-center bg-[#fff8fa] text-[#981638]">
      <div role="status" className="text-center font-medium">
        <Gift aria-hidden className="mx-auto mb-3 size-10" strokeWidth={1.5} />
        Opening your gift…
        <Skeleton className="mt-4 h-2 w-48 rounded-full" />
      </div>
    </main>
  );
}
