import { expect, test } from "@playwright/test";

test("главная страница и навигация", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Свет для тихих вечеров" })).toBeVisible();

  const navigation = page.getByRole("navigation", { name: "Основная навигация" });
  for (const [link, target] of [["Каталог", "catalog"], ["О бренде", "about"], ["Заявка", "inquiry"]]) {
    await navigation.getByRole("link", { name: link, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`#${target}$`));
  }
  await expect(page.getByRole("article")).toHaveCount(3);
});

test("форма на узком экране проверяет поля локально", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");

  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.getByRole("navigation", { name: "Основная навигация" }).getByRole("link", { name: "Заявка" }).click();

  const name = page.getByLabel("Имя", { exact: true });
  const email = page.getByLabel("Электронная почта");
  const submit = page.getByRole("button", { name: "Проверить заявку" });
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
