import Brand from "./Brand";

export default function Footer() {
  return (
    <footer className="grid justify-items-center gap-4 border-t border-[#f5ccd7] bg-[#fbe7ed] px-[15px] py-9 text-center text-[#684f5b]">
      <Brand />
      <p>
        Create a personal page for someone you love.
        <br />
        Pay once and share forever.
      </p>
      <small>© {new Date().getFullYear()} Affinote. All rights reserved.</small>
    </footer>
  );
}
