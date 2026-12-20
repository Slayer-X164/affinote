import Image from "next/image";

export default function Avatar({
  name,
  avatar,
}: {
  name: string;
  avatar: string | null;
}) {
  if (avatar) {
    return (
      <Image
        src={avatar}
        alt=""
        width={96}
        height={96}
        unoptimized
        referrerPolicy="no-referrer"
        className="size-full rounded-full object-cover"
      />
    );
  }
  return (
    <span className="grid size-full place-items-center rounded-full bg-[#fde4ee] text-[1.25em] font-bold text-(--accent)">
      {name[0]?.toUpperCase()}
    </span>
  );
}
