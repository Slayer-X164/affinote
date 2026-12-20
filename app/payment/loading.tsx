import Skeleton, { LoadingStatus } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <section className="rounded-[30px] bg-white p-7 shadow-xl shadow-rose-900/5">
      <LoadingStatus>Loading checkout details</LoadingStatus>
      <Skeleton className="h-7 w-2/5 rounded-full" />
      <Skeleton className="mt-6 h-24 rounded-2xl" />
      <Skeleton className="mt-8 h-5 w-2/3 rounded-md" />
      <Skeleton className="mt-4 h-8 w-1/3 rounded-md" />
      <Skeleton className="mt-8 h-14 rounded-2xl" />
    </section>
  );
}
