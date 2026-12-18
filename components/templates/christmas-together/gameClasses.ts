import localFont from "next/font/local";

const village = localFont({
  src: "../../../public/christmas-together/jersey-10.woff2",
  display: "swap",
});
const lantern = localFont({
  src: "../../../public/christmas-together/press-start-2p.woff2",
  display: "swap",
});

export const surround =
  "grid min-h-dvh w-full place-items-center bg-[#10142f] bg-[url('/christmas-together/night.png')] bg-size-[auto_100%] bg-bottom bg-repeat-x [image-rendering:pixelated]";
export const game = `${village.className} group/game relative isolate grid h-dvh w-[min(100vw,65dvh,624px)] max-w-full grid-rows-[auto_1fr_auto] overflow-hidden bg-[#181b39] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] leading-[1.1] text-[#fff0d9] shadow-[0_0_0_3px_#626287,0_0_0_8px_#10132e,0_24px_64px_#070a22] outline-0 select-none [container-type:inline-size] landscape:[@media(max-height:540px)]:w-[min(100vw,150dvh)] [&_button]:cursor-pointer [&_button]:touch-manipulation [&_button:focus-visible]:outline-3 [&_button:focus-visible]:outline-dashed [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-[#ffd178]`;
export const pixelText = `${lantern.className} leading-[1.45] tracking-[.025em] uppercase`;
export const loading =
  "absolute inset-0 grid content-center justify-items-center gap-[1em] bg-[#181b39] text-center text-[6cqw] [&>i]:h-[28cqw] [&>i]:w-[20cqw] [&>i]:bg-[url('/christmas-together/pine0.png')] [&>i]:bg-contain [&>i]:bg-center [&>i]:bg-no-repeat";
export const messageText =
  "font-(family-name:--font-geist-sans) text-[clamp(16px,3.7cqw,20px)] leading-[1.55] font-normal select-text";
