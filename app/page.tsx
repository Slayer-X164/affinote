import AnnouncementBar from "@/components/ui/AnnouncmentBar";
import ContactBox from "@/components/ui/ContactBox";
import Footer from "@/components/ui/Footer";
import Hero from "@/components/ui/Hero";
import Navbar from "@/components/ui/Navbar";
import NewlyLaunched from "@/components/ui/NewlyLaunched";
import ReviewCarousel from "@/components/ui/ReviewCarousel";
import TemplateSection from "@/components/ui/TemplateSection";

export const revalidate = 86400;

export default function Home() {
  return (
    <div className="min-h-dvh bg-rose-50/50 font-(family-name:--font-geist-sans) leading-[1.4] text-[#11121b] [&_:is(button,a):focus-visible]:outline-[3px] [&_:is(button,a):focus-visible]:outline-offset-3 [&_:is(button,a):focus-visible]:outline-[#8e153e]">
      <AnnouncementBar />
      <Navbar showAccount />
      <main>
        <Hero />
        <NewlyLaunched />
        <TemplateSection />
        <ReviewCarousel />
        <ContactBox />
      </main>
      <Footer />
    </div>
  );
}
