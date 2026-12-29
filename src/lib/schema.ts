import { FAQ_QUESTIONS } from "@/lib/faq";
import { MEETUP_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export function buildStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SportsClub",
        "@id": `${SITE_URL}/#club`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        description: SITE_DESCRIPTION,
        logo: `${SITE_URL}/logo.png`,
        sport: "Table Tennis",
        sameAs: [MEETUP_URL],
        address: {
          "@type": "PostalAddress",
          addressLocality: "Greenville",
          addressRegion: "SC",
          addressCountry: "US",
        },
        areaServed: {
          "@type": "City",
          name: "Greenville",
          containedInPlace: {
            "@type": "State",
            name: "South Carolina",
          },
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: "en-US",
        publisher: { "@id": `${SITE_URL}/#club` },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#questions`,
        mainEntity: FAQ_QUESTIONS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };
}
