import Skeleton, { LoadingStatus } from "@/components/ui/Skeleton";

export function PreviewSkeleton() {
  return (
    <div className="grid h-[calc(100dvh-69px)] min-h-[380px] place-items-center py-8 max-[821px]:h-[min(59svh,550px)] max-[821px]:min-h-[330px]">
      <Skeleton className="aspect-[390/800] h-full max-h-[660px] rounded-3xl" />
    </div>
  );
}

export function FieldsSkeleton() {
  return (
    <div className="space-y-4">
      <LoadingStatus>Loading the editor</LoadingStatus>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="rounded-2xl border border-[#f5ccd7] bg-white p-5"
        >
          <Skeleton className="h-5 w-2/5 rounded-md" />
          <Skeleton className="mt-5 h-12 rounded-xl" />
        </div>
      ))}
    </div>
  );
}
