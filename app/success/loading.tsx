import Navbar from "@/components/ui/Navbar";
import Skeleton, { LoadingStatus } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="min-h-dvh bg-[#fff8fa]">
      <Navbar />
      <main className="mx-auto grid min-h-[calc(100dvh-68px)] max-w-5xl items-center px-4 py-10 sm:px-6 lg:px-8">
        <LoadingStatus>Checking your payment status</LoadingStatus>
        <section className="grid overflow-hidden rounded-[32px] border border-[#f3c8d6] bg-white lg:grid-cols-[1.1fr_.9fr]">
          <div className="bg-linear-to-br from-[#fff0f5] to-[#fff9ef] p-6 sm:p-10 lg:p-14">
            <Skeleton className="size-16 rounded-3xl" />
            <Skeleton className="mt-7 h-12 w-4/5 rounded-xl" />
            <Skeleton className="mt-5 h-5 rounded-md" />
            <Skeleton className="mt-3 h-5 w-3/5 rounded-md" />
          </div>
          <div className="self-center p-6 sm:p-10 lg:p-12">
            <Skeleton className="h-6 w-2/3 rounded-md" />
            <Skeleton className="mt-6 h-14 rounded-xl" />
            <Skeleton className="mt-3 h-12 rounded-xl" />
          </div>
        </section>
      </main>
    </div>
  );
}
