import { Reveal } from "@/components/motion/Reveal";
import { RevealLines } from "@/components/motion/RevealLines";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { getContent } from "@/content";
import { links, quoteHref } from "@/content/links";
import type { Lang } from "@/content/types";
import { routes } from "@/lib/routes";

/**
 * Servicios: bloques numerados (01, 02...) en la retícula de 1px y, debajo,
 * "Cotiza tu proyecto": una opción por tipo de proyecto, cada una abre
 * WhatsApp con el mensaje ya escrito. El correo queda como segunda vía.
 */
export function Services({ lang }: { lang: Lang }) {
  const t = getContent(lang);
  const id = routes[lang].anchors.services;
  const quoteId = `${id}-cotiza`;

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

      <div className="quote mt-10">
        <h3 id={quoteId} className="label font-medium text-cobalt">
          {t.services.cta}
        </h3>
        <ul aria-labelledby={quoteId} className="mt-4 flex flex-wrap gap-3">
          {t.quote.options.map((option) => (
            <li key={option}>
              <ButtonLink
                href={quoteHref(t.quote.message.replace("{option}", option))}
                variant="secondary"
              >
                {option}
                <span aria-hidden="true">&nbsp;↗</span>
              </ButtonLink>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-muted">
          {t.quote.email}{" "}
          <a
            href={`mailto:${links.email}`}
            className="font-mono text-ink underline decoration-grid underline-offset-4 hover:text-cobalt hover:decoration-cobalt"
          >
            {links.email}
          </a>
        </p>
      </div>
    </section>
  );
}
