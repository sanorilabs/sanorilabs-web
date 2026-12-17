import type { Page } from "@playwright/test";
import { hasSite, projects } from "../content/projects";
import type { Lang } from "../content/types";
import { routes } from "../lib/routes";
import { expect, test } from "./site";

type Box = { left: number; top: number; right: number; bottom: number };

/** Medidas del hero: texto (título, subtítulo, botones) y abanico. */
function measure(page: Page) {
  return page.evaluate(() => {
    const union = (rects: DOMRect[]) =>
      rects.reduce(
        (a, r) => ({
          left: Math.min(a.left, r.left),
          top: Math.min(a.top, r.top),
          right: Math.max(a.right, r.right),
          bottom: Math.max(a.bottom, r.bottom),
        }),
        { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity },
      );
    // Rectángulos de las líneas de texto, no de sus cajas.
    const lines = (el: Element) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return [...range.getClientRects()];
    };
    const hero = document.querySelector("main section")!;
    const h1 = hero.querySelector("h1")!;
    const subtitle = h1.nextElementSibling!;
    const buttons = [...subtitle.nextElementSibling!.querySelectorAll("a")];
    const style = getComputedStyle(hero);
    const cards = [...document.querySelectorAll(".hero-fan-card")];

    return {
      heroWidth:
        hero.getBoundingClientRect().width -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight),
      title: union(lines(h1)),
      text: union([
        ...lines(h1),
        ...lines(subtitle),
        ...buttons.map((button) => button.getBoundingClientRect()),
      ]),
      fan: union(cards.map((card) => card.getBoundingClientRect())),
      images: [...document.querySelectorAll<HTMLImageElement>(".hero-fan img")].map(
        (img) => ({
          natural: img.naturalWidth,
          // Ancho de layout: el de la caja girada es mayor que la imagen.
          shown: img.offsetWidth,
        }),
      ),
      scrollWidth: document.documentElement.scrollWidth,
    };
  });
}

const width = (box: Box) => box.right - box.left;
const height = (box: Box) => box.bottom - box.top;

// 16. Abanico del hero en escritorio: grande, sin tocar el texto, sin
// scroll horizontal ni saltos de diseño.
test.describe("16. Abanico del hero", () => {
  for (const lang of ["es", "en"] as Lang[]) {
    for (const viewport of [1024, 1280, 1440, 1920]) {
      test(`ocupa ~57% del hero y no se encima con el texto (${lang}, ${viewport}px)`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: viewport, height: 900 });
        await page.goto(routes[lang].home);
        const fan = page.locator(".hero-fan");
        await expect(fan).toBeVisible();
        await expect(fan.locator(".hero-fan-card")).toHaveCount(
          projects.filter(hasSite).length,
        );
        // Las portadas terminan de cargar antes de medir.
        for (const img of await fan.locator("img").all()) {
          await expect
            .poll(() => img.evaluate((node: HTMLImageElement) => node.naturalWidth))
            .toBeGreaterThan(0);
        }

        const m = await measure(page);

        // Entre 55% y 60% del ancho del hero (± el giro de las portadas).
        const share = width(m.fan) / m.heroWidth;
        expect(share).toBeGreaterThan(0.53);
        expect(share).toBeLessThan(0.62);
        // Alto parecido al del título. A 1024px el título en inglés cabe en
        // dos líneas y el abanico, por ancho, sale casi al doble.
        expect(height(m.fan) / height(m.title)).toBeGreaterThan(0.9);
        expect(height(m.fan) / height(m.title)).toBeLessThan(
          viewport >= 1280 ? 1.5 : 2,
        );

        // Nunca encima del texto ni de los botones: queda aire entre ambos.
        expect(m.fan.left - m.text.right).toBeGreaterThanOrEqual(24);

        // Imágenes a su tamaño: nítidas, pero sin bajar una de 2× de más.
        for (const image of m.images) {
          expect(image.natural).toBeGreaterThanOrEqual(image.shown);
          expect(image.natural).toBeLessThanOrEqual(image.shown * 2.6);
        }

        // Sin scroll horizontal, ni en reposo ni al abrir el abanico.
        expect(m.scrollWidth).toBe(viewport);
        await fan.hover();
        await page.waitForTimeout(800);
        expect((await measure(page)).scrollWidth).toBe(viewport);
      });
    }
  }

  test("mientras cargan, las portadas muestran el color de su marca", async ({
    page,
  }) => {
    // Las imágenes se quedan "cargando" hasta el final del test.
    let release!: () => void;
    const held = new Promise<void>((resolve) => (release = resolve));
    await page.route("**/_next/image?**", async (route) => {
      await held;
      await route.continue().catch(() => {});
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(routes.es.home, { waitUntil: "domcontentloaded" });
    const cards = page.locator(".hero-fan-card");
    const withSite = projects.filter(hasSite);
    await expect(cards).toHaveCount(withSite.length);

    for (const [index, project] of withSite.entries()) {
      const card = cards.nth(index);
      await expect(card).toBeVisible();
      // La imagen sigue sin llegar...
      expect(
        await card.locator("img").evaluate((img: HTMLImageElement) => img.naturalWidth),
      ).toBe(0);
      // ...y la tarjeta ya tiene su tamaño y el color de la marca.
      expect((await card.boundingBox())!.height).toBeGreaterThan(200);
      const [r, g, b] = [1, 3, 5].map((i) =>
        parseInt(project.brand.color.slice(i, i + 2), 16),
      );
      await expect(card).toHaveCSS("background-color", `rgb(${r}, ${g}, ${b})`);
    }
    release();
  });

  test("el abanico no mueve el diseño al cargar (CLS 0)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(routes.es.home);
    await expect(page.locator(".hero-fan")).toBeVisible();
    await page.waitForTimeout(1500);
    const shift = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let total = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries() as (PerformanceEntry & {
              value: number;
              hadRecentInput: boolean;
            })[]) {
              if (!entry.hadRecentInput) total += entry.value;
            }
          }).observe({ type: "layout-shift", buffered: true });
          setTimeout(() => resolve(total), 300);
        }),
    );
    expect(shift).toBeLessThan(0.01);
  });
});
