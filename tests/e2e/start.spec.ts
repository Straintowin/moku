import { expect, test } from "@playwright/test";

test("главная страница и навигация по разделам", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Shoji" })).toBeVisible();
  const navigation = page.getByRole("navigation", { name: "Основная навигация" });
  for (const [link, target] of [

    ["О бренде", "about"],
    ["Материалы", "materials"],
  ]) {
    await expect(navigation.getByRole("link", { name: link })).toHaveCount(0);
    await page.goto(`/#${target}`);
    await expect(page.locator(`#${target} h2`)).toBeInViewport();
  }

  await navigation.getByRole("link", { name: "Каталог" }).click();
  await expect(page).toHaveURL(/\/catalog$/);
  await expect(navigation.getByRole("link", { name: "Каталог" })).toHaveAttribute("aria-current", "location");
  await navigation.getByRole("link", { name: "Главная" }).click();
  await expect(page).toHaveURL("/");
  const index = page.getByRole("navigation", { name: "Модели коллекции" });
  await expect(index.getByRole("link")).toHaveCount(2);
  await index.getByRole("link", { name: "02 — Yuhi" }).click();
  await expect(page).toHaveURL(/#yuhi$/);
  await expect(index.getByRole("link", { name: "02 — Yuhi" })).toHaveAttribute("aria-current", "location");
  await expect(page.getByRole("heading", { name: "Yuhi", exact: true })).toBeInViewport();
  await index.getByRole("link", { name: "01 — Shoji" }).click();
  await expect(page).toHaveURL(/#shoji$/);
  await expect(index.getByRole("link", { name: "01 — Shoji" })).toHaveAttribute("aria-current", "location");
  await page.locator("#materials").evaluate(el => el.scrollIntoView());
  await expect(index).toHaveAttribute("data-visible", "false");
  await page.getByRole("link", { name: "MOKU — главная" }).click();
  await expect(page).toHaveURL("/");
});

test("освещение переключается с клавиатуры без смещения и сохраняется", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("switch");
  await expect(toggle).toHaveCount(1);
  await expect(toggle).not.toBeChecked();
  const photos = page.locator("#shoji img");
  await expect(photos).toHaveCount(2);
  await photos.evaluateAll((images) => Promise.all(images.map((img) => (img as HTMLImageElement).decode())));
  const day = photos.first();
  const night = photos.last();
  const bounds = await day.boundingBox();
  expect(bounds).not.toBeNull();
  expect(await night.boundingBox()).toEqual(bounds);
  await expect(night).toHaveCSS("opacity", "0");
  await expect(night).toHaveCSS("transition-duration", "0.8s");

  await toggle.press("Space");
  await expect(toggle).toBeChecked();
  await expect(night).toHaveCSS("opacity", "1");
  await expect(page.locator("#top")).toHaveCSS("background-color", "rgb(37, 30, 24)");
  expect(await night.boundingBox()).toEqual(bounds);
  expect(await day.boundingBox()).toEqual(bounds);

  await page.reload();
  await expect(toggle).toBeChecked();
  await expect(night).toHaveCSS("opacity", "1");
  await toggle.press("Enter");
  await expect(night).toHaveCSS("opacity", "0");
  await expect(page.locator("#top")).toHaveCSS("background-color", "rgb(242, 237, 227)");
});

test("переключатель ждёт гидратацию и принимает первый клик", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  let releaseScripts!: () => void;
  const scriptsReady = new Promise<void>((resolve) => { releaseScripts = resolve; });
  await page.route(/\/_next\/static\/.*\.js(?:\?|$)/, async (route) => {
    await scriptsReady;
    await route.continue();
  });

  const toggle = page.getByRole("switch");
  try {
    await page.goto("/catalog/shoji?light=day", { waitUntil: "commit" });
    await expect(toggle).toBeDisabled();
    await expect(page.locator(".evening-photo")).toHaveCSS("opacity", "0");
  } finally {
    releaseScripts();
  }

  await expect(toggle).toBeEnabled();
  await toggle.click();
  await expect(toggle).toBeChecked();
  await expect(page.locator(".evening-photo")).toHaveCSS("opacity", "1");
});

test("лампа и навигация помещаются на узких экранах", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const [width, height] of [[320, 568], [375, 812], [390, 844], [768, 1024], [820, 1180], [1024, 768], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.evaluate(() => document.fonts.ready);
    const logo = (await page.locator("header .wordmark").boundingBox())!;
    const toggle = (await page.getByRole("switch").boundingBox())!;
    expect(Math.abs(logo.x + logo.width / 2 - width / 2)).toBeLessThan(1);
    expect(logo.x + logo.width).toBeLessThanOrEqual(toggle.x);
    expect(toggle.x + toggle.width).toBeLessThanOrEqual((await page.locator(".account-nav").boundingBox())!.x);
    const lamp = await page.locator("#shoji .lighting-preview").boundingBox();
    const index = await page.locator(".section-index").boundingBox();
    const description = await page.locator("#shoji .hero-description p").boundingBox();
    expect(lamp!.x).toBeGreaterThanOrEqual(0);
    expect(lamp!.x + lamp!.width).toBeLessThanOrEqual(index!.x);
    if (width <= 768) {
      expect(description!.y).toBeGreaterThan(lamp!.y + lamp!.height);
    }
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole("link", { name: "Подробнее о Shoji", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Shoji", exact: true })).toBeInViewport();
  await expect(page.getByRole("switch")).toBeInViewport({ ratio: 1 });
  expect((await page.getByRole("banner").boundingBox())?.y).toBe(0);
  await page.getByRole("switch").click();
  await expect(page.locator(".evening-photo")).toHaveCSS("transition-duration", "0s");
  await expect(page.getByRole("switch")).toBeChecked();
});

test("форма на узком экране проверяет поля локально", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/order-preview");

  const name = page.getByLabel("Имя", { exact: true });
  const email = page.getByLabel("Электронная почта");
  const submit = page.getByRole("button", { name: "Проверить данные" });
  await submit.click();
  await expect(name).toBeFocused();
  await name.fill("Анна");
  await email.fill("anna");
  await submit.click();
  await expect(email).toBeFocused();
  await expect(page.getByRole("status")).toBeEmpty();
  await email.fill("anna@example.com");
  await submit.click();
  await expect(page.getByRole("status")).toHaveText("Поля заполнены корректно. Заказ не оформлен.");
  await expect(page).toHaveURL(/\/order-preview$/);
});

test("серверный маршрут доступен без ключей", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.ok()).toBe(true);
  expect(await response.json()).toMatchObject({ ok: true, layer: "server" });
});

test("выбор модели сохраняется при переходе к оформлению", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("main").locator("form")).toHaveCount(0);
  await page.getByRole("link", { name: "Заказать Shoji" }).press("Enter");
  await expect(page).toHaveURL(/\/order-preview\?lamp=shoji$/);
  await expect(page.getByRole("textbox", { name: /Комментарий/ })).toHaveValue("Shoji");
  await page.getByRole("textbox", { name: /Комментарий/ }).fill("Shoji для кабинета");
  await expect(page.getByRole("textbox", { name: /Комментарий/ })).toHaveValue("Shoji для кабинета");
});

test("мобильное меню закрывается четырьмя способами и блокирует прокрутку", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Открыть меню" });
  const menu = page.getByRole("dialog", { name: "Меню" });
  for (const action of ["escape", "close", "outside", "link"]) {
    await trigger.click();
    await expect(menu).toBeVisible();
    await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
    await expect(menu.getByRole("link")).toHaveCount(3);
    if (action === "escape") await page.keyboard.press("Escape");
    if (action === "close") await menu.getByRole("button").click();
    if (action === "outside") await page.mouse.click(380, 420);
    if (action === "link") await menu.getByRole("link", { name: /с ИИ/ }).click();
    await expect(menu).toBeHidden();
    await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
  }
  await expect(page).toHaveURL(/\/advisor$/);
});
