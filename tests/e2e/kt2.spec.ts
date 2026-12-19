import { expect, test } from "@playwright/test";

const widths = [375, 768, 1024, 1440];
const heightByWidth: Record<number, number> = { 375: 812, 768: 1024, 1024: 900, 1440: 900 };

const scenarios = [
  ...["Shoji", "Yuhi"].flatMap((heading) => ["day", "evening"].map((light) => ({
    name: `${heading.toLowerCase()}-${light}`,
    url: `/catalog/${heading.toLowerCase()}?light=${light}`,
    heading,
    widths,
  }))),
  { name: "home-day", url: "/?light=day", heading: "Shoji", widths },
  { name: "home-evening", url: "/?light=evening", heading: "Shoji", widths },
  { name: "home-form-error", url: "/order-preview?form=error", heading: "Проверка данных заказа", widths },
  { name: "home-form-success", url: "/order-preview?form=success", heading: "Проверка данных заказа", widths },
  { name: "catalog-loading", url: "/catalog?state=loading", heading: "Коллекция светильников", widths: [375] },
  { name: "catalog-empty", url: "/catalog?state=empty", heading: "Коллекция светильников", widths: [375] },
  { name: "catalog-error", url: "/catalog?state=error", heading: "Коллекция светильников", widths: [375] },
  { name: "catalog-success", url: "/catalog?state=success", heading: "Коллекция светильников", widths },
];

for (const scenario of scenarios) {
  for (const width of scenario.widths) {
    test(`${scenario.name} · ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: heightByWidth[width] });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(scenario.url);
      await expect(page.getByRole("heading", { level: 1, name: scenario.heading })).toBeVisible();

      if (scenario.url.startsWith("/catalog/")) {
        await expect(page.locator("main img")).toHaveCount(2);
        await expect(page.locator(".evening-photo")).toHaveCSS("opacity", scenario.name.endsWith("evening") ? "1" : "0");
      }
      switch (scenario.name) {
        case "home-day":
        case "home-evening": {
          const evening = scenario.name === "home-evening";
          await expect(page.getByRole("switch")).toHaveAttribute("aria-checked", String(evening));
          await expect(page.locator("#shoji .evening-photo")).toHaveCSS("opacity", evening ? "1" : "0");
          const catalogLink = page.getByRole("link", { name: "Заказать Shoji" });
          await expect(catalogLink).toHaveCSS("color", evening ? "rgb(242, 237, 227)" : "rgb(37, 30, 24)");
          await expect(catalogLink).toHaveCSS("background-color", evening ? "rgb(37, 30, 24)" : "rgb(242, 237, 227)");
          break;
        }
        case "home-form-error":
          await expect(page.getByRole("main").getByRole("alert")).toContainText("Демо ошибки отправки");
          await expect(page.getByRole("link", { name: "начните заново" })).toHaveAttribute("href", "/order-preview");
          break;
        case "home-form-success":
          await expect(page.getByRole("status")).toHaveText("Демо успешной отправки. Заказ не оформлен.");
          break;
        case "catalog-loading":
          await expect(page.getByRole("status")).toHaveText("Загружаем коллекцию…");
          break;
        case "catalog-empty":
          await expect(page.getByRole("heading", { name: "В коллекции пока нет светильников" })).toBeVisible();
          await expect(page.getByRole("link", { name: "Посмотреть Shoji" })).toHaveAttribute("href", "/#top");
          break;
        case "catalog-error":
          await expect(page.getByRole("main").getByRole("alert")).toContainText("Не удалось загрузить светильники");
          await expect(page.getByRole("link", { name: "Повторить" })).toHaveAttribute("href", "/catalog");
          break;
        case "catalog-success":
          await expect(page.getByRole("heading", { name: "Shoji" })).toBeVisible();
          break;
      }

      const layoutProblems = await page.evaluate(async () => {
        await document.fonts.ready;
        const problems: string[] = [];
        const width = document.documentElement.clientWidth;
        if (document.documentElement.scrollWidth > width) problems.push("Горизонтальная прокрутка");
        for (const element of document.querySelectorAll("h1, h2, h3, p, a, button, label")) {
          if (!element.getClientRects().length) continue;
          const range = document.createRange();
          range.selectNodeContents(element);
          const outside = [...range.getClientRects()].some((rect) => rect.width > 0 && (rect.left < -1 || rect.right > width + 1));
          if (outside) problems.push(`Текст вне экрана: ${element.textContent?.trim()}`);
        }
        function visibleBounds(element: Element) {
          if (element.matches(".hero-title .collection-model-title")) {
            const range = document.createRange();
            range.selectNodeContents(element);
            return range.getBoundingClientRect();
          }
          return element.getBoundingClientRect();
        }
        function overlap(first: Element, second: Element) {
          const a = visibleBounds(first);
          const b = visibleBounds(second);
          return Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1
            && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
        }
        for (const selectors of [
          [".header-inner > nav", ".header-inner .wordmark", ".menu-trigger", ".account-nav", ".light-switch"],
          [".hero-title .collection-model-title", ".hero-description p", ".hero-description a", ".hero-inner > .lighting-preview", ".section-index", ".hero-foot"],
          [".lamp-card .product-photo", ".lamp-card .editorial-copy"],
        ]) {
          for (let i = 0; i < selectors.length; i++) {
            const first = document.querySelector(selectors[i]);
            if (!first) continue;
            for (const selector of selectors.slice(i + 1)) {
              const second = document.querySelector(selector);
              if (second && overlap(first, second)) problems.push(`${selectors[i]} пересекается с ${selector}`);
            }
          }
        }
        return problems;
      });
      expect(layoutProblems).toEqual([]);

      if (process.env.MOKU_CAPTURE_SCREENS === "1") {
        await page.locator("main img").evaluateAll((photos) => Promise.all(
          photos.map(async (photo) => {
            const image = photo as HTMLImageElement;
            image.loading = "eager";
            await image.decode();
          }),
        ));
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({
          path: `docs/screens/${scenario.name}-${width}.png`,
          fullPage: true,
          animations: "disabled",
        });
      }
    });
  }
}

test("действия каталога возвращают к данным и заявке Shoji", async ({ page }) => {
  await page.goto("/catalog?state=error");
  await page.getByRole("link", { name: "Повторить" }).click();
  await expect(page).toHaveURL(/\/catalog$/);
  await page.getByRole("article").filter({ hasText: "Shoji" }).getByRole("link", { name: "Заказать" }).click();
  await expect(page).toHaveURL(/\/order-preview\?lamp=shoji$/);
  await expect(page.getByRole("textbox", { name: /Комментарий/ })).toHaveValue("Shoji");

  await page.goto("/catalog?state=empty");
  await page.getByRole("link", { name: "Посмотреть Shoji" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Shoji" })).toBeVisible();
});

for (const lamp of ["Yuhi", "Shoji"]) {
  for (const width of widths) {
    test(`${lamp} · каталог, свет и заявка · ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: heightByWidth[width] });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      const homeCard = page.locator(`#${lamp.toLowerCase()}`);
      await expect(homeCard.getByRole("link", { name: `Подробнее о ${lamp}` })).toHaveAttribute("href", `/catalog/${lamp.toLowerCase()}`);
      await page.goto("/catalog");
      await expect(page.getByRole("article")).toHaveCount(2);
      await page.getByRole("link", { name: `Подробнее о ${lamp}` }).click();
      await expect(page.getByRole("heading", { level: 1, name: lamp })).toBeVisible();
      const bounds = await page.locator("main img").first().boundingBox();
      await page.getByRole("switch").click();
      await expect(page.locator(".evening-photo")).toHaveCSS("opacity", "1");
      expect(await page.locator(".evening-photo").boundingBox()).toEqual(bounds);
      if (width <= 960) await page.getByRole("button", { name: "Открыть меню" }).click();
      await page.getByRole("banner").getByRole("link", { name: "Каталог" }).click();
      await expect(page).toHaveURL(/\/catalog$/);
      await page.getByRole("link", { name: `Подробнее о ${lamp}` }).click();
      await page.getByRole("article").getByRole("link", { name: "Заказать" }).click();
      await expect(page.getByRole("textbox", { name: /Комментарий/ })).toHaveValue(lamp);
    });
  }
}
