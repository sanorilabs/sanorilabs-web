import Image from "next/image";
import type { CSSProperties } from "react";
import { hasSite, projects } from "@/content/projects";
import type { Lang } from "@/content/types";
import { coverAlt } from "@/lib/projects";

/** Solo las portadas con capturas reales: las de proyectos con sitio. */
const fanProjects = projects.filter(hasSite);

// Cada portada mide el 72% del abanico, que es 7 de 12 columnas: ~460px con
// el contenido a su ancho máximo, ~41vw por debajo. En celular no se pinta.
const SIZES = "(min-width: 1184px) 460px, (min-width: 1024px) 41vw, 1px";

/**
 * Las portadas apiladas en abanico, a la derecha del hero. Al pasar
 * el ratón se separan un poco (CSS en globals.css, .hero-fan). Solo existe
 * en escritorio: en celular no se muestra ni se descargan sus imágenes.
 */
export function HeroFan({ lang }: { lang: Lang }) {
  return (
    <div className="hero-fan">
      {fanProjects.map((project, index) => (
        <div
          key={project.slug}
          className="hero-fan-card"
          style={
            {
              "--i": index,
              zIndex: fanProjects.length - index,
              // Mientras carga la portada se ve el color de su marca, no una
              // tarjeta vacía. Es solo un fondo: la carga sigue siendo lazy.
              backgroundColor: project.brand.color,
            } as CSSProperties
          }
        >
          <Image
            src={project.cover}
            alt={coverAlt(lang, project)}
            width={1600}
            height={1000}
            // Fuera de escritorio el abanico no se pinta: con carga diferida
            // el navegador ni siquiera pide estas imágenes.
            loading="lazy"
            sizes={SIZES}
          />
        </div>
      ))}
    </div>
  );
}
