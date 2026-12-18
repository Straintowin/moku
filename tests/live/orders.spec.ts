import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";

import { orderTestOrigin, submitTestCredentials } from "./credentials";

async function openYuhiOrder(page: Page, baseURL: string) {
  const origin = orderTestOrigin(baseURL);
  const email = process.env.MOKU_TEST_EMAIL;
  const password = process.env.MOKU_TEST_PASSWORD;
  if (!email || !password) throw new Error("Set the local test client credentials before running the live suite.");

  await page.goto("/");
  await page.getByRole("banner").getByRole("link", { name: "Каталог" }).click();
  await page.getByRole("link", { name: "Подробнее о Yuhi" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Yuhi" })).toBeVisible();
  await page.getByRole("link", { name: "Заказать", exact: false }).click();
  await expect(page.getByRole("button", { name: "Войти", exact: true })).toBeEnabled();
  if (!await submitTestCredentials(page, origin, { email, password })) {
    throw new Error("The login form is unavailable on the expected MOKU origin.");
  }
  const dialog = page.getByRole("dialog", { name: "Новый заказ" });
  await expect(dialog.getByRole("combobox", { name: "Светильник" })).toHaveValue("yuhi");
  return dialog;
}

test("оформляет Yuhi через Supabase и сохраняет карточку после перезагрузки", async ({ page, baseURL }) => {
  const comment = `Автотест КТ-4 ${randomUUID()}`;
  const card = page.getByRole("article").filter({ hasText: comment });
  const dialog = await openYuhiOrder(page, baseURL!);

  try {
    const name = dialog.getByRole("textbox", { name: "Имя", exact: true });
    if (await name.isVisible()) await name.fill("Клиент КТ-4");
    await dialog.getByRole("textbox", { name: /Комментарий/ }).fill(comment);
    await dialog.getByRole("button", { name: "Оформить заказ" }).click();
    await expect(page.getByText("Заказ оформлен и поступил на рассмотрение.")).toBeVisible();
    await expect(card.getByRole("heading", { name: "Yuhi" })).toBeVisible();
    await expect(card.getByText("Новая", { exact: true })).toBeVisible();
    await page.reload();
    await expect(card.getByText(comment, { exact: true })).toBeVisible();
    await expect(card.getByText("Новая", { exact: true })).toBeVisible();
  } finally {
    await page.goto("/account");
    await expect(page.getByRole("button", { name: "Новый заказ" })).toBeEnabled();
    if (await card.count()) {
      await card.getByRole("button", { name: "Удалить" }).click();
      await page.getByRole("button", { name: "Удалить заказ", exact: true }).click();
      await expect(page.getByText("Заказ удалён.")).toBeVisible();
      await expect(card).toHaveCount(0);
    }
  }
});

test("новый заказ из кабинета не наследует Yuhi из закрытой формы", async ({ page, baseURL }) => {
  const fromProduct = await openYuhiOrder(page, baseURL!);
  await fromProduct.getByRole("button", { name: "Отмена" }).click();
  await expect(page).toHaveURL(/\/account$/);
  await page.getByRole("button", { name: "Новый заказ" }).click();

  const blank = page.getByRole("dialog", { name: "Новый заказ" });
  const lamp = blank.getByRole("combobox", { name: "Светильник" });
  await expect(lamp).toHaveValue("");
  await blank.getByRole("button", { name: "Оформить заказ" }).click();
  await expect(lamp).toBeFocused();
  expect(await lamp.evaluate((input: HTMLSelectElement) => input.validity.valueMissing)).toBe(true);
  await expect(blank).toBeVisible();
});
