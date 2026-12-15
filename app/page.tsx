import { Instrument_Sans, Nunito, Playpen_Sans } from "next/font/google";
import { getCatalogue, landing } from "@/data/landing";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import FeaturedGifts from "@/components/landing/FeaturedGifts";
import Catalogue from "@/components/landing/Catalogue";
import Reviews from "@/components/landing/Reviews";
import FAQ from "@/components/landing/FAQ";
import Bundles from "@/components/landing/Bundles";
import Contact from "@/components/landing/Contact";
import Footer from "@/components/landing/Footer";

export const revalidate = 86400;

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

export default async function Home() {
  const gifts = await getCatalogue();
  const { visible, announcement } = landing;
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
      <main className="[&>section]:relative [&>section]:scroll-m-6">
        {visible.hero && (
          <Hero content={landing.hero} links={landing.navigation} />
        )}
        {visible.steps && <HowItWorks steps={landing.steps} />}
        {visible.featured && (
          <FeaturedGifts featured={landing.featured} gifts={gifts} />
        )}
        {visible.reviews && <Reviews reviews={landing.reviews} />}
        {visible.faq && <FAQ questions={landing.faqs} />}
        {visible.bundles && (
          <Bundles bundles={landing.bundles} perks={landing.perks} />
        )}
        {visible.contact && <Contact bundles={landing.bundles} />}
      </main>
      {visible.footer && <Footer content={landing.footer} />}
      <Catalogue gifts={gifts} />
    </div>
  );
}
