import Navbar from "@/components/ui/Navbar";
import {
  FieldsSkeleton,
  PreviewSkeleton,
} from "@/components/editor/EditorSkeleton";

export default function Loading() {
  return (
    <div className="min-h-dvh bg-rose-50/50">
      <Navbar />
      <main className="mx-auto grid w-[94%] max-w-[1200px] grid-cols-[minmax(0,1.08fr)_minmax(395px,1fr)] gap-[4%] max-[821px]:block max-[821px]:w-[92%] max-[821px]:max-w-[600px]">
        <PreviewSkeleton />
        <section className="pt-10 max-[821px]:pt-4">
          <h1 className="mb-6 font-medium text-[#981638]">
            Customize template
          </h1>
          <FieldsSkeleton />
        </section>
      </main>
    </div>
  );
}
