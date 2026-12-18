import AnnouncementBar from "@/components/ui/AnnouncmentBar";
import ContactBox from "@/components/ui/ContactBox";
import Footer from "@/components/ui/Footer";
import Hero from "@/components/ui/Hero";
import Navbar from "@/components/ui/Navbar";
import ReviewCarousel from "@/components/ui/ReviewCarousel";
import TemplateSection from "@/components/ui/TemplateSection";

export const revalidate = 86400;

export default function Home() {
  return (
    <div className="min-h-dvh font-(family-name:--font-geist-sans) leading-[1.4] text-[#11121b] bg-[radial-gradient(ellipse_72%_690px_at_48%_305px,#fffafa75,transparent),linear-gradient(#fdf1f4,#fff7f8_1800px)] [&_:is(button,a):focus-visible]:outline-[3px] [&_:is(button,a):focus-visible]:outline-offset-3 [&_:is(button,a):focus-visible]:outline-[#8e153e]">
      <AnnouncementBar />
      <Navbar />
      <main>
        <Hero />
        <TemplateSection />
        <ReviewCarousel />
        <ContactBox />
      </main>
      <Footer />
    </div>
  );
}
