import Skeleton, { LoadingStatus } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <>
      <LoadingStatus>Loading your orders</LoadingStatus>
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-[1fr_10em_10em]">
        <Skeleton className="col-span-full h-11 rounded-full sm:col-span-1" />
        <Skeleton className="h-11 rounded-full" />
        <Skeleton className="h-11 rounded-full" />
      </div>
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          aria-hidden
          className="mb-2 flex items-center gap-4 rounded-2xl border border-(--edge) bg-white p-3"
        >
          <Skeleton className="size-12 rounded-full" />
          <div className="flex-1">
            <Skeleton className="mb-2 h-4 w-3/5 max-w-60 rounded-md" />
            <Skeleton className="h-3 w-4/5 max-w-72 rounded-md" />
          </div>
          <Skeleton className="hidden h-6 w-16 rounded-full sm:block" />
          <Skeleton className="h-9 w-24 rounded-xl" />
        </div>
      ))}
    </>
  );
}
