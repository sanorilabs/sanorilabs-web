import { getContent } from "@/content";
import { person } from "@/content/person";
import type { Lang } from "@/content/types";
import { routes } from "@/lib/routes";
import { siteUrl } from "@/lib/site";

/**
 * Datos estructurados (JSON-LD, schema.org/Person): le dicen a los buscadores
 * quién está detrás del sitio, cuáles son sus perfiles y qué servicios ofrece
 * su estudio (worksFor → ProfessionalService). No pinta nada.
 * Los valores salen de content/person.ts y de los servicios de es.ts / en.ts.
 */
export function PersonJsonLd({ lang }: { lang: Lang }) {
  const t = getContent(lang);
  const home = `${siteUrl}${routes[lang].home === "/" ? "" : routes[lang].home}`;

  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: person.name,
    jobTitle: person.jobTitle,
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: person.alumniOf,
    },
    url: person.url,
    sameAs: person.sameAs.filter((url) => url !== ""),
    worksFor: {
      "@type": "ProfessionalService",
      name: t.meta.siteName,
      url: home,
      description: t.meta.description,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Monterrey",
        addressRegion: "Nuevo León",
        addressCountry: "MX",
      },
      areaServed: { "@type": "Country", name: "México" },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: t.services.title,
        url: `${home}#${routes[lang].anchors.services}`,
        itemListElement: t.services.cards.map((card) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: card.title,
            description: card.body,
          },
        })),
      },
    },
  };

  return (
    <script
      type="application/ld+json"
      // "<" escapado: ningún valor puede cerrar la etiqueta <script>.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
