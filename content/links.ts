/**
 * Enlaces de contacto y perfiles. Un enlace vacío ("") no se muestra en el
 * sitio.
 */
export const links = {
  email: "sanorilabs@gmail.com",
  /** Solo dígitos, con lada de país. Ejemplo: "528112345678". */
  whatsapp: "524775220016",
  /** URL completa. Ejemplo: "https://instagram.com/usuario". */
  instagram: "https://www.instagram.com/sanorilabs/",
  linkedin: "https://www.linkedin.com/in/sebastianoriegao",
  github: "https://github.com/sebonorai",
};

/**
 * A dónde lleva cada opción de "Cotiza tu proyecto": WhatsApp con el mensaje
 * ya escrito si hay número; si no, correo con ese mensaje como asunto.
 */
export function quoteHref(message: string): string {
  return links.whatsapp
    ? `https://wa.me/${links.whatsapp}?text=${encodeURIComponent(message)}`
    : `mailto:${links.email}?subject=${encodeURIComponent(message)}`;
}

export type ProfileId = "github" | "linkedin" | "instagram";

/**
 * Perfiles, en el orden en que se muestran: en el footer, en Sobre mí (como
 * botones) y, el de GitHub, en el menú.
 */
export function profileLinks(): { id: ProfileId; label: string; href: string }[] {
  const all: { id: ProfileId; label: string; href: string }[] = [
    { id: "github", label: "GitHub", href: links.github },
    { id: "linkedin", label: "LinkedIn", href: links.linkedin },
    { id: "instagram", label: "Instagram", href: links.instagram },
  ];
  return all.filter((link) => link.href !== "");
}

/**
 * Otros enlaces de contacto con valor: la lista bajo el correo en Sobre mí.
 * Instagram ya no va aquí: es un perfil más (profileLinks).
 */
export function contactLinks(): { label: string; href: string }[] {
  const all = [
    {
      label: "WhatsApp",
      href: links.whatsapp ? `https://wa.me/${links.whatsapp}` : "",
    },
  ];
  return all.filter((link) => link.href !== "");
}
