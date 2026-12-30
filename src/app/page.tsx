import Faq from "@/components/Faq";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Join from "@/components/Join";
import League from "@/components/League";
import Night from "@/components/Night";
import Players from "@/components/Players";
import Rules from "@/components/Rules";
import SvgDefs from "@/components/SvgDefs";
import { buildStructuredData } from "@/lib/schema";
import { SITE_NAME } from "@/lib/site";

export default function Home() {
  const jsonLd = JSON.stringify(buildStructuredData()).replace(/</g, "\\u003c");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <SvgDefs />
      <Header />
      <main id="top">
        <Hero />
        <League />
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
