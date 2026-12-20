import Skeleton, { LoadingStatus } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="flex items-center gap-[1em] py-[1.3em]">
      <LoadingStatus>Loading your profile</LoadingStatus>
      <Skeleton className="size-[4em] rounded-full" />
      <div className="flex-1">
        <Skeleton className="h-[1.25em] w-1/2 max-w-[12em] rounded-md" />
        <Skeleton className="mt-[.4em] h-[.9em] w-2/3 max-w-[18em] rounded-md" />
      </div>
    </div>
  );
}
