import Faq from "@/components/Faq";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Join from "@/components/Join";
import Night from "@/components/Night";
import Players from "@/components/Players";
import Rules from "@/components/Rules";
import SvgDefs from "@/components/SvgDefs";
import { SITE_NAME } from "@/lib/site";

export default function Home() {
  return (
    <>
      <SvgDefs />
      <Header />
      <main id="top">
        <Hero />
        <Players />
        <Night />
        <Rules />
        <Faq />
        <Join />
      </main>
      <footer>
        <span>{SITE_NAME}</span>
        <span>Greenville, South Carolina</span>
      </footer>
    </>
  );
}
