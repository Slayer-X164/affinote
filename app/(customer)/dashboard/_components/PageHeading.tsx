export default function PageHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mx-[2vw] mb-[1.1em] max-[480px]:mb-2.5 lg:mx-0 lg:mb-[1.2em] lg:pr-[11em]">
      <h1 className="text-[1.9em] font-[750] lg:font-[650] tracking-[-.019em] lg:text-[1.98em]">
        {title}
      </h1>
      <p className="mt-[.1em] text-[1.08em] text-(--muted)">{subtitle}</p>
    </div>
  );
}
