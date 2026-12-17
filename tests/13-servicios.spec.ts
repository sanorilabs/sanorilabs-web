import { quoteHref } from "../content/links";
import type { Lang } from "../content/types";
import { routes } from "../lib/routes";
import { content, expect, siteRoutes, test } from "./site";

/** Los cuatro servicios, en orden, tal como los pediste. */
const SERVICES: Record<Lang, { title: string; body: string }[]> = {
  es: [
    {
      title: "Sitios web",
      body: "Rápidos, claros y hechos para que te contacten. Dominio, WhatsApp y Google listos.",
    },
    {
      title: "Software y apps a la medida",
      body: "Sistemas internos, apps para iOS y Android y paneles para operar tu negocio.",
    },
    {
      title: "Automatizaciones",
      body: "Conecto tus herramientas para quitar trabajo repetitivo: cotizaciones, reportes, avisos y captura de datos.",
    },
    {
      title: "IA aplicada",
      body: "Asistentes y flujos con IA que responden, clasifican y resumen, conectados a tus datos.",
    },
  ],
  en: [
    {
      title: "Websites",
      body: "Fast, clear and built to get you contacted. Domain, WhatsApp and Google ready.",
    },
    {
      title: "Custom software and apps",
      body: "Internal systems, iOS and Android apps, and dashboards to run your business.",
    },
    {
      title: "Automations",
      body: "I connect your tools to remove repetitive work: quotes, reports, alerts and data entry.",
    },
    {
      title: "Applied AI",
      body: "AI assistants and workflows that answer, sort and summarize, connected to your data.",
    },
  ],
};

const CTA: Record<Lang, string> = {
  es: "Cotiza tu proyecto",
  en: "Get a quote for your project",
};

const TITLE: Record<Lang, string> = {
  es: "Sanori Labs · Software, web e IA | Monterrey",
  en: "Sanori Labs · Software, web & AI | Monterrey",
};

/** Frases del posicionamiento anterior ("solo sitios web") que ya no van. */
const OLD_COPY =
  /cotiza tu sitio|quote for your site|necesita sitio web|needs a website|sitios para clientes|client websites|sitios entregados|sites delivered|productos y sitios web|products & websites/i;

// 13. Servicios y posicionamiento: software, web, automatizaciones e IA.
test.describe("13. Servicios", () => {
  // Sin animaciones: el efecto decode baraja letras mientras corre.
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("es.ts y en.ts traen los cuatro servicios exactos", () => {
    for (const lang of ["es", "en"] as Lang[]) {
      expect(content[lang].services.cards).toEqual(SERVICES[lang]);
      expect(content[lang].services.cta).toBe(CTA[lang]);
    }
  });

  for (const lang of ["es", "en"] as Lang[]) {
    const t = content[lang];
    const anchor = routes[lang].anchors.services;

    test(`la home muestra los servicios numerados 01–04 (${lang})`, async ({
      page,
    }) => {
      await page.goto(routes[lang].home);
      const section = page.getByRole("region", { name: t.services.title });
      await expect(section).toBeVisible();
      await expect(section).toHaveAttribute("aria-labelledby", anchor);

      const items = section.locator("ol > li");
      await expect(items).toHaveCount(4);
      for (const [index, service] of SERVICES[lang].entries()) {
        const item = items.nth(index);
        await expect(item).toContainText(String(index + 1).padStart(2, "0"));
        await expect(item.getByRole("heading", { level: 3 })).toHaveText(
          service.title,
        );
        await expect(item).toContainText(service.body);
      }

      const cta = section.getByRole("link", { name: CTA[lang] });
      await expect(cta).toBeVisible();
      await expect(cta).toHaveAttribute("href", quoteHref());
    });

    test(`título, descripción y hero con el posicionamiento nuevo (${lang})`, async ({
      page,
    }) => {
      await page.goto(routes[lang].home);
      await expect(page).toHaveTitle(TITLE[lang]);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
        "content",
        TITLE[lang],
      );

      const description = await page
        .locator('meta[name="description"]')
        .getAttribute("content");
      for (const word of lang === "es"
        ? ["sitios web", "software", "automatizaciones", "IA"]
        : ["websites", "software", "automations", "AI"]) {
        expect(description).toContain(word);
      }

      await expect(page.locator("main")).toContainText(t.hero.subtitle);
    });

    test(`los datos estructurados declaran los cuatro servicios (${lang})`, async ({
      page,
    }) => {
      await page.goto(routes[lang].home);
      const data = JSON.parse(
        (await page
          .locator('script[type="application/ld+json"]')
          .textContent()) ?? "{}",
      );
      const studio = data.worksFor;
      expect(studio["@type"]).toBe("ProfessionalService");
      expect(studio.name).toBe("Sanori Labs");
      expect(studio.address.addressLocality).toBe("Monterrey");
      expect(
        studio.hasOfferCatalog.itemListElement.map(
          (offer: { itemOffered: { name: string } }) => offer.itemOffered.name,
        ),
      ).toEqual(SERVICES[lang].map((service) => service.title));
    });
  }

  test("ninguna página conserva el texto de solo sitios web", async ({
    page,
  }) => {
    for (const route of siteRoutes) {
      await page.goto(route.path);
      const visible = await page.locator("body").innerText();
      const description =
        (await page
          .locator('meta[name="description"]')
          .getAttribute("content")) ?? "";
      const everything = `${visible}\n${await page.title()}\n${description}`;
      expect(everything, route.path).not.toMatch(OLD_COPY);
    }
  });
});
