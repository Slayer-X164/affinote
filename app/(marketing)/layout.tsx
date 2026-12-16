import { Instrument_Sans, Nunito, Playpen_Sans } from "next/font/google";
import Footer from "./_components/Footer";
import { landing } from "./landing";
import "./marketing.css";

const instrument = Instrument_Sans({ subsets: ["latin"] });
const playful = Playpen_Sans({
  weight: "600",
  subsets: ["latin"],
  variable: "--font-playful",
  preload: false,
});
const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  preload: false,
});

export default function MarketingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { announcement, visible } = landing;
  return (
    <div
      id="home"
      className={`${instrument.className} ${nunito.variable} ${playful.variable}
        mx-auto max-w-[1440px] overflow-clip px-[clamp(12px,2.36vw,34px)] pt-[clamp(12px,2vw,29px)] pb-[49px]
        text-center leading-[1.2] text-black [--section-gap:clamp(72px,8.05vw,116px)] [&_mark]:inline-block
        [&_mark]:whitespace-nowrap [&_mark]:bg-[#ffc64b] [&_mark]:text-black
        max-[561px]:[&_mark]:mt-[5px] [&_:is(a,button,summary)]:cursor-pointer
        motion-safe:[&_:is(a,button,summary)]:transition-[filter,background-color]
        [&_:is(a,button,summary):hover]:brightness-[.91] [&_:is(a,button,summary):active]:brightness-[.83]
        [&_:focus-visible]:outline-[3px] [&_:focus-visible]:outline-offset-3
        [&_:focus-visible]:outline-[#7656ed]`}
    >
      {announcement && (
        <a className="block p-3" href={announcement.href}>
          {announcement.label}
        </a>
      )}
      {children}
      {visible.footer && <Footer content={landing.footer} />}
    </div>
  );
}
