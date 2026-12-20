export default function PageHeading({
  title,
  subtitle,
  decorated = false,
}: {
  title: string;
  subtitle: string;
  decorated?: boolean;
}) {
  return (
    <div className="mx-[2vw] mb-[1.1em] max-[480px]:mb-2.5 lg:mx-0 lg:mb-[1.25em] lg:pr-[18em]">
      <h1 className="wrap-anywhere text-[1.9em] font-[750] lg:font-[650] tracking-[-.019em] lg:text-[1.98em]">
        {title}
        {decorated && (
          <span
            aria-hidden
            className="ml-1 inline-block size-[.85em] -translate-y-[.4em] bg-[url(/dashboard/rays.svg)] bg-contain bg-no-repeat"
          />
        )}
      </h1>
      <p className="mt-[.1em] text-[1.08em] text-(--muted)">{subtitle}</p>
    </div>
  );
}
