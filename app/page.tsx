import AnnouncementBar from "@/components/ui/AnnouncmentBar";
import ContactBox from "@/components/ui/ContactBox";
import Footer from "@/components/ui/Footer";
import Hero from "@/components/ui/Hero";
import Navbar from "@/components/ui/Navbar";
import NewlyLaunched from "@/components/ui/NewlyLaunched";
import ReviewCarousel from "@/components/ui/ReviewCarousel";
import TemplateSection from "@/components/ui/TemplateSection";

import {storefront} from "@/lib/admin/store";
import StoreVisit from "@/components/ui/StoreVisit";
export const dynamic="force-dynamic";

import {Suspense} from 'react';
import Skeleton from '@/components/ui/Skeleton';
export default function Home(){
 return <Suspense fallback={<main className="min-h-dvh bg-rose-50/50 p-6" role="status" aria-label="Loading store"><Skeleton className="block h-16 w-full rounded-xl" /><Skeleton className="mx-auto mt-20 block h-36 w-3/4 max-w-3xl rounded-3xl"/><Skeleton className="mx-auto mt-8 block h-12 w-60 rounded-xl"/></main>}><Store/></Suspense>;
}
async function Store() {
 const {prefs,content,items}=await storefront();
 if(prefs.maintenance)return <main className="grid min-h-screen place-content-center gap-3 bg-rose-50 text-center text-rose-950"><h1 className="text-3xl font-bold">{prefs.name} is under maintenance</h1><p>Please check back soon.</p><a href={"mailto:"+prefs.support}>{prefs.support}</a></main>;
  return (
    <div className="min-h-dvh bg-rose-50/50 font-(family-name:--font-geist-sans) leading-[1.4] text-[#11121b] [&_:is(button,a):focus-visible]:outline-[3px] [&_:is(button,a):focus-visible]:outline-offset-3 [&_:is(button,a):focus-visible]:outline-[#8e153e]">
      <StoreVisit />{content.announcement && <AnnouncementBar message={content.announcement}/>}
      <Navbar showAccount brand={prefs.name} logo={prefs.logo} />
      <main>
        <Hero content={content}/>
        <NewlyLaunched template={items.find(t=>t.id==="christmas-together")} />
        <TemplateSection templates={items} featured={content.featured} />
        {content.reviews && <ReviewCarousel heading={content.reviewTitle}/>}
        <ContactBox />
      </main>
      <Footer message={content.footer} support={prefs.support} brand={prefs.name} logo={prefs.logo}/>
    </div>
  );
}
