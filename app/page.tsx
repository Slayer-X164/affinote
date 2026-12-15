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
import "./landing.css";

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
      className={`landing ${instrument.className} ${nunito.variable} ${playful.variable}`}
    >
      {announcement && (
        <a className="announcement" href={announcement.href}>
          {announcement.label}
        </a>
      )}
      <main>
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
