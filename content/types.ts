import type { CliSlug, ExpSlug, Slug } from "./projects";

export type Lang = "es" | "en";

export type StatusKey =
  | "production"
  | "validating"
  | "development"
  | "delivered"
  | "preparing";

/** Texto con partes resaltadas en cobalto: "normal" o { hl: "resaltado" }. */
export type Rich = (string | { hl: string })[];

export interface Block {
  label: string;
  text: string;
}

export interface Spec {
  label: string;
  value: string;
}

/** Texto de un negocio propio (EXP). */
export interface ProjectText {
  /** Descripción corta: grilla, rueda y encabezado de la página. */
  lead: string;
  /** Bloques de texto largos (cómo funciona, impacto...). */
  blocks: Block[];
  /** Ficha en mono (desde, mi rol, stack, estado...). */
  specs: Spec[];
}

interface CaseBase {
  /** Giro del cliente. */
  kind: string;
  /** Resumen de una línea. Opcional. */
  summary?: string;
  result: string;
  stack: string;
}

/** Texto de un caso de estudio terminado (CLI). */
export interface DeliveredCase extends CaseBase {
  client: string;
  challenge: string;
  /** "Qué hice", paso por paso. */
  steps: string[];
}

/**
 * Texto de un proyecto de cliente en curso (CLI). Lleva bloques libres en
 * lugar de reto y pasos; `result` dice cuándo estará el caso completo.
 */
export interface OngoingCase extends CaseBase {
  summary: string;
  blocks: Block[];
  /** Mes en que arrancó. */
  since: string;
}

export type CaseText = DeliveredCase | OngoingCase;

export function isOngoingCase(text: CaseText): text is OngoingCase {
  return !("steps" in text);
}

export interface Content {
  meta: {
    title: string;
    description: string;
    /** Sufijo del título en las páginas interiores. */
    siteName: string;
  };
  nav: {
    projects: string;
    cases: string;
    about: string;
    contact: string;
    menu: string;
    skip: string;
    /** Texto accesible del enlace al otro idioma. */
    switchLang: string;
  };
  hero: {
    label: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    stats: string[];
  };
  status: Record<StatusKey, string>;
  ui: {
    viewProject: string;
    viewSite: string;
    nextProject: string;
    viewAsGrid: string;
    viewAsWheel: string;
    /** Texto alternativo de una portada. {name} es el nombre del proyecto. */
    coverAlt: string;
    /** Igual, para un proyecto sin sitio: su portada es una casilla. */
    tileCoverAlt: string;
    previous: string;
    next: string;
    links: string;
  };
  home: {
    projectsTitle: string;
    projectsIntro: string;
    casesTitle: string;
    casesIntro: string;
  };
  projects: Record<ExpSlug, ProjectText>;
  cases: Record<CliSlug, CaseText>;
  caseLabels: {
    client: string;
    challenge: string;
    done: string;
    result: string;
    stack: string;
    since: string;
  };
  services: {
    title: string;
    /** Se numeran solas: 01, 02... */
    cards: { title: string; body: string }[];
    cta: string;
  };
  /** Opciones de "Cotiza tu proyecto" (services.cta). */
  quote: {
    options: string[];
    /** Mensaje ya escrito en WhatsApp. {option} es la opción elegida. */
    message: string;
    /** Texto antes del correo, la opción secundaria. */
    email: string;
  };
  about: {
    title: string;
    paragraphs: Rich[];
    /** Nombre accesible del panel de datos. */
    panelLabel: string;
    /**
     * live: "time" marca la fila con la hora de Monterrey en vivo.
     * stat: true muestra el valor como número grande al pie del panel.
     */
    panel: (Spec & { live?: "time"; stat?: boolean })[];
  };
  contact: {
    title: string;
    email: string;
  };
  /** Nombre accesible de los enlaces a perfiles (lectores de pantalla). */
  profiles: {
    github: string;
    linkedin: string;
    instagram: string;
  };
  footer: {
    tagline: string;
    copyright: string;
    made: string;
  };
  notFound: {
    title: string;
    cta: string;
  };
  journal: {
    title: string;
  };
}

export type { Slug };
