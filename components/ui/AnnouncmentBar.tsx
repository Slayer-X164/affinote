export default function AnnouncementBar() {
  return (
    <div className="flex items-center justify-center [&>span+span]:before:content-['•'] [&>span+span]:before:mx-[.72em] [&>span+span]:before:text-[.75em] [&>span+span]:before:align-[.12em] h-11 border-b border-[#f5ccd7] bg-[#f8dee6] text-[15px] tracking-[-.003em] text-[#981638] max-[701px]:h-[34px] max-[701px]:text-[13px] max-[381px]:text-[11px]">
      <span>Welcome to our community</span>
      <span>Discover something new</span>
      <span className="max-[701px]:hidden">Thanks for stopping by</span>
    </div>
  );
}
