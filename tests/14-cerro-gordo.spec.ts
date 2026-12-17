import { getProject } from "../content/projects";
import type { Lang } from "../content/types";
import { projectPath, routes } from "../lib/routes";
import { absolute, content, expect, test } from "./site";

const project = getProject("cerro-gordo")!;

/** Lo que pediste para la página, palabra por palabra. */
const EXPECTED: Record<
  Lang,
  { status: string; texts: string[]; note: string; alt: string }
> = {
  es: {
    status: "en desarrollo",
    texts: [
      "App para pagar el estacionamiento desde el celular en plazas comerciales del Bajío.",
      "El cliente paga su boleto en la app y la salida queda conectada a las plumas y a terminales de pago.",
      "diciembre de 2026",
      "React Native (Expo) y Node.js",
    ],
    note: "Caso completo cuando termine la validación",
    alt: "Casilla con las iniciales de Cerro Gordo",
  },
  en: {
    status: "in development",
    texts: [
      "Mobile app to pay for parking at shopping centers in central Mexico.",
      "Drivers pay their ticket in the app, and the exit connects to the gates and payment terminals.",
      "December 2026",
      "React Native (Expo) and Node.js",
    ],
    note: "Full case study after validation",
    alt: "Tile with the initials of Cerro Gordo",
  },
};

/** Nada de precios ni de banco en una página pública de un proyecto en curso. */
const PRIVATE = /\$\s?\d|\bMXN\b|\bpesos?\b|\bbanco\b|\bbank\b/i;

// 14. Cerro Gordo: proyecto de cliente en desarrollo, sin sitio todavía.
test.describe("14. Cerro Gordo", () => {
  // Sin animaciones: el efecto decode baraja letras mientras corre.
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("es CLI-03, de cliente, en desarrollo y sin sitio", () => {
    expect(project).toBeDefined();
    expect(project.type).toBe("cli");
    expect(project.code).toBe("CLI-03");
    expect(project.status).toBe("development");
    expect(project.links).toEqual([]);
    // Los clientes no llevan número Sn: la casilla muestra su código.
    expect("tileNumber" in project).toBe(false);
  });

  for (const lang of ["es", "en"] as Lang[]) {
    const t = content[lang];
    const expected = EXPECTED[lang];
    const path = projectPath(lang, project.slug);

    test(`${path} tiene el texto, la ficha y el estado`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);

      const main = page.locator("main");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        "Cerro Gordo",
      );
      await expect(main).toContainText("CLI-03");
      for (const text of [...expected.texts, expected.note]) {
        await expect(main).toContainText(text);
      }

      // Estado: el punto en cobalto y el texto en tinta.
      const badge = main
        .locator("header")
        .getByText(expected.status, { exact: true });
      await expect(badge).toBeVisible();
      const label = badge.locator("xpath=..");
      await expect(label).toHaveCSS("color", "rgb(17, 17, 17)");
      await expect(label.getByText("●")).toHaveCSS(
        "color",
        "rgb(31, 61, 255)",
      );

      // Sin sitio publicado: ni "Ver sitio" ni pasos de "Qué hice".
      await expect(main.getByText(t.ui.viewSite)).toHaveCount(0);
      await expect(page.locator(".press-check")).toHaveCount(0);

      expect(await main.innerText()).not.toMatch(PRIVATE);
    });

    test(`${path}: portada de casilla e imagen OG propia`, async ({ page }) => {
      await page.goto(path);
      const cover = page.locator("main").getByAltText(expected.alt);
      await expect(cover).toBeVisible();
      await expect
        .poll(() => cover.evaluate((node: HTMLImageElement) => node.naturalWidth))
        .toBeGreaterThan(0);

      await expect(page).toHaveTitle(`Cerro Gordo — ${t.meta.siteName}`);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        "content",
        absolute(project.og),
      );
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        absolute(path),
      );
    });

    test(`la home la lista entre los casos, con su estado (${lang})`, async ({
      page,
    }) => {
      await page.goto(routes[lang].home);
      const cases = page.locator(`.lab-grid #${routes[lang].anchors.cases}`);
      const cell = cases.locator("li").filter({ hasText: "Cerro Gordo" });
      await expect(cell).toHaveCount(1);
      await expect(cell).toContainText("CLI-03");
      await expect(cell).toContainText(expected.status);
      await cell.getByRole("link", { name: "Cerro Gordo" }).click();
      await expect(page).toHaveURL(path);
    });
  }

  test("aparece en el sitemap en los dos idiomas", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain(absolute(projectPath("es", project.slug)));
    expect(sitemap).toContain(absolute(projectPath("en", project.slug)));
  });
});
