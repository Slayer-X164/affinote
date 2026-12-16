import { getCatalogue, landing } from "./landing";
import Hero from "./_components/Hero";
import HowItWorks from "./_components/HowItWorks";
import FeaturedGifts from "./_components/FeaturedGifts";
import Catalogue from "./_components/Catalogue";
import Reviews from "./_components/Reviews";
import FAQ from "./_components/FAQ";
import Bundles from "./_components/Bundles";
import Contact from "./_components/Contact";

export const revalidate = 86400;

export default async function Home() {
  const gifts = await getCatalogue();
  const { visible } = landing;

  return (
    <>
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
      <Catalogue gifts={gifts} />
    </>
  );
}
