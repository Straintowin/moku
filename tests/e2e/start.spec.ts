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
    await navigation.getByRole("link", { name: link }).click();
    await expect(page).toHaveURL(new RegExp(`#${target}$`));
    await expect(page.locator(`#${target} h2`)).toBeInViewport();
  }

  await navigation.getByRole("link", { name: "Каталог" }).click();
  await expect(page).toHaveURL(/\/catalog$/);
  await page.getByRole("link", { name: "MOKU — главная" }).click();
  await expect(page).toHaveURL("/");
  const index = page.getByRole("navigation", { name: "Разделы страницы" });
  for (const [position, target] of ["top", "catalog", "about", "inquiry"].entries()) {
    await index.getByRole("link").nth(position).click();
    await expect(page).toHaveURL(new RegExp(`#${target}$`));
  }
  await page.getByRole("link", { name: "Прокрутить к коллекции" }).click();
  await expect(page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Shoji", exact: true }) }).getByRole("heading", { name: "Shoji" })).toBeVisible();
  await expect(page).toHaveURL(/#catalog$/);
});

test("освещение переключается с клавиатуры без смещения и сохраняется", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("switch");
  await expect(toggle).toHaveCount(1);
  await expect(toggle).not.toBeChecked();
  const photos = page.locator(".hero img");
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

test("лампа и навигация помещаются на узких экранах", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [820, 1180], [1024, 768]]) {
    await page.setViewportSize({ width, height });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const lamp = await page.locator(".hero .lighting-preview").boundingBox();
    const index = await page.locator(".section-index").boundingBox();
    const description = await page.locator(".hero-description p").boundingBox();
    expect(lamp!.x).toBeGreaterThanOrEqual(0);
    expect(lamp!.x + lamp!.width).toBeLessThanOrEqual(index!.x);
    if (width <= 768) {
      expect(index!.y + index!.height).toBeLessThan(description!.y);
    }
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole("link", { name: "Подробнее", exact: true }).click();
  await page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Shoji", exact: true }) }).getByRole("link", { name: "Оставить заявку" }).click();
  await expect(page.getByRole("heading", { name: "Оставить заявку" })).toBeInViewport();
  await expect(page.getByRole("switch")).toBeInViewport({ ratio: 1 });
  expect((await page.getByRole("banner").boundingBox())?.y).toBe(0);
  await page.getByRole("switch").click();
  await expect(page.locator(".hero .evening-photo")).toHaveCSS("transition-duration", "0s");
  await expect(page.getByRole("switch")).toBeChecked();
});

test("форма на узком экране проверяет поля локально", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("link", { name: "04 — Заявка" }).click();
  await expect(page).toHaveURL(/#inquiry$/);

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
  await expect(page.getByRole("status")).toHaveText("Поля заполнены корректно. Заявка не отправлена.");
  await expect(page).toHaveURL(/#inquiry$/);
});

test("серверный маршрут доступен без ключей", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.ok()).toBe(true);
  expect(await response.json()).toMatchObject({ ok: true, layer: "server" });
});

test("переход из карточки Shoji заполняет только пустой комментарий", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const catalogLink = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Shoji", exact: true }) }).getByRole("link", { name: "Оставить заявку" });
  const comment = page.getByRole("textbox", { name: /Комментарий/ });

  await page.getByRole("link", { name: "04 — Заявка" }).click();
  await expect(comment).toHaveValue("");

  await catalogLink.click();
  await expect(page).toHaveURL(/#inquiry$/);
  await expect(page.getByRole("heading", { name: "Оставить заявку" })).toBeInViewport();
  await expect(comment).toHaveValue("Shoji");

  await comment.fill("Shoji для кабинета");
  await catalogLink.click();
  await expect(comment).toHaveValue("Shoji для кабинета");

  await comment.clear();
  await expect(comment).toHaveValue("");
  await page.getByRole("navigation", { name: "Навигация в подвале" })
    .getByRole("link", { name: "Оставить заявку" }).click();
  await expect(comment).toHaveValue("");

  await page.getByRole("link", { name: "Подробнее", exact: true }).click();
  await catalogLink.press("Enter");
  await expect(page).toHaveURL(/#inquiry$/);
  await expect(comment).toHaveValue("Shoji");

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
  await expect(page.getByRole("status")).toHaveText("Поля заполнены корректно. Заявка не отправлена.");
  await expect(comment).toHaveValue("Shoji");
});
