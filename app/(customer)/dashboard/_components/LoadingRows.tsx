import Skeleton from "@/components/ui/Skeleton";

export default function LoadingRows({ recent = false }: { recent?: boolean }) {
  return [0, 1, 2].map((index) => (
    <li
      key={index}
      aria-hidden
      className={`flex items-center gap-[1em] ${recent ? "py-[.58em]" : "py-[1em]"}`}
    >
      <Skeleton
        className={
          recent
            ? "h-[3.1em] w-[5.55em] rounded-[.56em] max-[480px]:h-[9.5vw] max-[480px]:w-[14vw] lg:h-[3.65em] lg:w-[5.3em]"
            : "size-[3em] rounded-[1em]"
        }
      />
      <div className="flex-1">
        <Skeleton className="h-[1em] w-3/5 max-w-[15em] rounded-md" />
        <Skeleton className="mt-[.5em] h-[.8em] w-2/5 max-w-[7em] rounded-md" />
      </div>
      <Skeleton className="h-[1.6em] w-[3.8em] rounded-full" />
      {recent && <Skeleton className="size-[2.4em] rounded-[.7em]" />}
    </li>
  ));
}
