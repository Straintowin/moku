import { expect, test } from "@playwright/test";

test("кнопка ИИ на главной полностью видна без прокрутки", async ({ page }) => {
  for (const [width, height] of [[320, 568], [375, 667], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const button = page.getByRole("link", { name: "Подобрать светильник с ИИ", exact: true });
    await expect(button).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await button.click();
    await expect(page).toHaveURL(/\/advisor$/);
  }
});

test("показывает загрузку, ошибку, тайм-аут и результат при повторе", async ({ page }) => {
  let answer: (status: number, body: object) => void = () => {};
  await page.route("**/api/advisor", async (route) => {
    await new Promise<void>((resolve, reject) => {
      answer = (status, json) => { route.fulfill({ status, json }).then(resolve, reject); };
    });
  });

  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Каталог" }).click();
  await expect(page).toHaveURL(/\/catalog$/);
  const advisorLink = page.getByRole("link", { name: "Подобрать светильник с ИИ" });
  await expect(advisorLink).toHaveAttribute("href", "/advisor");
  await advisorLink.click();
  await expect(page).toHaveURL(/\/advisor$/);
  const description = page.getByRole("textbox", { name: "Интерьер и предпочтения" });
  const submit = page.getByRole("button", { name: "Подобрать светильник" });
  await description.fill("Высокий напольный светильник");
  for (const [status, message] of [[502, "Помощник временно недоступен."], [504, "Ответ занял слишком много времени."]] as const) {
    const request = page.waitForRequest("**/api/advisor");
    await submit.click();
    await request;
    await expect(page.getByRole("status")).toHaveText("Подбираем светильник…");
    await expect(submit).toBeDisabled();
    answer(status, { error: status === 504 ? "timeout" : "unavailable" });
    await expect(page.locator("form").getByRole("alert")).toContainText(message);
    await expect(description).toHaveValue("Высокий напольный светильник");
  }
  const request = page.waitForRequest("**/api/advisor");
  await submit.click();
  await request;
  await expect(page.getByRole("status")).toHaveText("Подбираем светильник…");
  answer(200, { message: "Напольный светильник.", lamp: { name: "Yuhi", href: "/catalog/yuhi" } });
  await expect(page.getByRole("status").getByRole("link", { name: "Yuhi" })).toHaveAttribute("href", "/catalog/yuhi");
});

test("показывает три воспроизводимых состояния по URL без обращения к модели", async ({ page }) => {
  let requests = 0;
  page.on("request", (request) => {
    if (request.url().includes("/api/advisor")) requests += 1;
  });
  for (const [state, text] of [
    ["loading", "Подбираем светильник…"],
    ["error", "Помощник временно недоступен."],
    ["timeout", "Ответ занял слишком много времени."],
  ]) {
    await page.goto(`/advisor?llm=${state}`);
    const form = page.locator("form");
    await expect(form.getByText(text, { exact: false })).toBeVisible();
    await expect(form.getByRole("button", { name: "Подобрать светильник" })).toBeDisabled();
    await form.getByRole("link", { name: "Вернуться к обычному запросу" }).click();
    await expect(page).toHaveURL(/\/advisor$/);
    await expect(page.locator("form").getByRole("button", { name: "Подобрать светильник" })).toBeEnabled();
  }
  expect(requests).toBe(0);
});

test("блокирует отправку до подключения обработчика формы", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await context.newPage();
    await page.goto("/advisor");
    await expect(page.locator("form")).toHaveAttribute("method", "post");
    await expect(page.getByRole("button", { name: "Подобрать светильник" })).toBeDisabled();
  } finally {
    await context.close();
  }
});
