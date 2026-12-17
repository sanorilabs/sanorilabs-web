import { Reveal } from "@/components/motion/Reveal";
import { RevealLines } from "@/components/motion/RevealLines";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { getContent } from "@/content";
import { quoteHref } from "@/content/links";
import type { Lang } from "@/content/types";
import { routes } from "@/lib/routes";

/** Servicios: bloques numerados (01, 02...) en la retícula de 1px. */
export function Services({ lang }: { lang: Lang }) {
  const t = getContent(lang);
  const id = routes[lang].anchors.services;

  return (
    <section
      aria-labelledby={id}
      className="services container-site mt-24 md:mt-32"
    >
      <RevealLines id={id} className="max-w-3xl text-4xl md:text-5xl">
        {t.services.title}
      </RevealLines>

      <ol className="mt-10 grid border-l border-t border-grid md:grid-cols-2">
        {t.services.cards.map((card, index) => (
          <Reveal
            as="li"
            key={card.title}
            index={index}
            className="flex flex-col border-b border-r border-grid bg-white p-6 md:p-8"
          >
            <p aria-hidden="true" className="label font-medium text-cobalt">
              {String(index + 1).padStart(2, "0")}
            </p>
            <h3 className="mt-4 text-2xl">{card.title}</h3>
            <p className="mt-3 text-lg">{card.body}</p>
          </Reveal>
        ))}
      </ol>

      <div className="mt-8">
        <ButtonLink href={quoteHref()}>{t.services.cta}</ButtonLink>
      </div>
    </section>
  );
}
