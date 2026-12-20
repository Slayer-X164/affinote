import Skeleton, { LoadingStatus } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <>
      <LoadingStatus>Checking sign-in</LoadingStatus>
      <Skeleton className="mt-8 h-12 rounded-xl" />
    </>
  );
}
