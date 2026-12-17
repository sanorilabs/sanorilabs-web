import { links, quoteHref } from "../content/links";
import type { Lang } from "../content/types";
import { routes } from "../lib/routes";
import { content, expect, test } from "./site";

const WHATSAPP = "https://wa.me/524775220016";
const EMAIL = "mailto:sanorilabs@gmail.com";

/** Las cinco opciones, en orden, y el mensaje exacto de cada idioma. */
const QUOTE: Record<
  Lang,
  { options: string[]; message: (option: string) => string }
> = {
  es: {
    options: ["Sitio web", "Software o app", "Automatización", "IA", "Otro"],
    message: (option) =>
      `Hola Sebastián, vengo de sanorilabs.com. Quiero cotizar: ${option}.`,
  },
  en: {
    options: ["Website", "Software or app", "Automation", "AI", "Other"],
    message: (option) =>
      `Hi Sebastián, I found you on sanorilabs.com. I'd like a quote for: ${option}.`,
  },
};

// 15. Cotizar: cinco opciones que abren WhatsApp con el mensaje ya escrito.
test.describe("15. Cotizar por WhatsApp", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("content/links.ts tiene el WhatsApp +52 477 522 0016", () => {
    expect(links.whatsapp).toBe("524775220016");
    // Espacios, dos puntos y acentos van codificados en la URL.
    expect(quoteHref("Hola Sebastián: IA.")).toBe(
      `${WHATSAPP}?text=Hola%20Sebasti%C3%A1n%3A%20IA.`,
    );
  });

  for (const lang of ["es", "en"] as Lang[]) {
    const t = content[lang];
    const expected = QUOTE[lang];

    test(`la home muestra las 5 opciones y cada una abre WhatsApp (${lang})`, async ({
      page,
    }) => {
      await page.goto(routes[lang].home);
      const quote = page.getByRole("list", { name: t.services.cta });
      await expect(quote).toBeVisible();

      const options = quote.getByRole("link");
      await expect(options).toHaveCount(5);

      for (const [index, option] of expected.options.entries()) {
        const link = options.nth(index);
        await expect(link).toHaveText(new RegExp(`^${option}\\s*↗$`));
        await expect(link).toHaveAccessibleName(option);
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", /noopener/);

        const url = new URL((await link.getAttribute("href"))!);
        expect(`${url.origin}${url.pathname}`).toBe(WHATSAPP);
        expect(url.searchParams.get("text")).toBe(expected.message(option));
        // Botón táctil cómodo también en celular.
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
    });

    test(`el correo queda como opción secundaria (${lang})`, async ({
      page,
    }) => {
      await page.goto(routes[lang].home);
      const quote = page.locator("main .quote");
      const email = quote.getByRole("link", { name: links.email });
      await expect(email).toBeVisible();
      await expect(email).toHaveAttribute("href", EMAIL);
      await expect(quote).toContainText(t.quote.email);

      // Después de las opciones de WhatsApp, no antes.
      const order = await quote
        .locator("a")
        .evaluateAll((anchors) =>
          anchors.map((anchor) => anchor.getAttribute("href")!.split(":")[0]),
        );
      expect(order).toEqual(["https", "https", "https", "https", "https", "mailto"]);
    });

    test(`las opciones funcionan sin JavaScript (${lang})`, async ({
      browser,
    }) => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto(routes[lang].home);
      const links = page.locator(`main .quote a[href^="${WHATSAPP}?text="]`);
      await expect(links).toHaveCount(5);
      await expect(links.first()).toBeVisible();
      await context.close();
    });

    test(`Sobre mí enlaza al WhatsApp (${lang})`, async ({ page }) => {
      await page.goto(routes[lang].about);
      const contact = page.locator(`#${routes[lang].anchors.contact}`);
      await expect(
        contact.getByRole("link", { name: "WhatsApp" }),
      ).toHaveAttribute("href", WHATSAPP);
    });
  }
});
