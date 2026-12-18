import { expect, test } from "@playwright/test";
import { orderTestOrigin, submitTestCredentials } from "../live/credentials";

const credentials = { email: "synthetic@example.invalid", password: "SYNTHETIC-CANARY" };

test("rejects unapproved origins and does not fill credentials after a redirect", async ({ page }) => {
  expect(() => orderTestOrigin("https://moku-ten.vercel.app.example.invalid")).toThrow("approved MOKU origin");
  expect(() => orderTestOrigin("https://token@example.invalid")).toThrow("approved MOKU origin");
  await page.route("https://example.invalid/", (route) => route.fulfill({
    contentType: "text/html",
    body: '<form><input name="email"><input name="password" type="password"></form>',
  }));
  await page.goto("https://example.invalid/");
  expect(await submitTestCredentials(page, "https://moku-ten.vercel.app", credentials)).toBe(false);
  await expect(page.locator('input[name="email"]')).toHaveValue("");
  await expect(page.locator('input[name="password"]')).toHaveValue("");
});

test("submits dummy credentials then clears the fields and sanitizes browser errors", async ({ page }) => {
  await page.route("https://moku-ten.vercel.app/test-login", (route) => route.fulfill({
    contentType: "text/html",
    body: `<form onsubmit="event.preventDefault(); this.dataset.valid =
      this.elements.email.value === 'synthetic@example.invalid' &&
      this.elements.password.value === 'SYNTHETIC-CANARY'">
      <input name="email"><input name="password" type="password"></form>`,
  }));
  await page.goto("https://moku-ten.vercel.app/test-login");
  expect(await submitTestCredentials(page, orderTestOrigin(page.url()), credentials)).toBe(true);
  await expect(page.locator("form")).toHaveAttribute("data-valid", "true");
  await expect(page.locator('input[name="email"]')).toHaveValue("");
  await expect(page.locator('input[name="password"]')).toHaveValue("");

  const other = await page.context().newPage();
  await other.close();
  await expect(submitTestCredentials(other, orderTestOrigin(page.url()), credentials))
    .rejects.toThrow(/^Could not submit the MOKU test login\.$/);
});
