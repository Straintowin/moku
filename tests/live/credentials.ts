import type { Page } from "@playwright/test";

export function orderTestOrigin(baseURL: string): string {
  const url = new URL(baseURL);
  const local = url.protocol === "http:" && url.hostname === "127.0.0.1";
  const deployed = url.protocol === "https:" && !url.port && (
    url.hostname === "moku-ten.vercel.app"
    || url.hostname === "moku-git-codex-kt4-order-quality-moku8.vercel.app"
    || /^moku-[a-z0-9]{9}-moku8\.vercel\.app$/.test(url.hostname)
  );
  if ((!local && !deployed) || url.username || url.password) {
    throw new Error("Live order tests require an approved MOKU origin.");
  }
  return url.origin;
}

export async function submitTestCredentials(
  page: Page,
  origin: string,
  credentials: { email: string; password: string },
) {
  try {
    return await page.evaluate(({ origin, email, password }) => {
      if (window.location.origin !== origin) return false;
      const login = document.querySelector<HTMLInputElement>('input[name="email"]');
      const secret = document.querySelector<HTMLInputElement>('input[name="password"]');
      const form = login?.form;
      if (!login || !secret || !form || secret.form !== form || login.disabled || secret.disabled) return false;
      try {
        login.value = email;
        secret.value = password;
        form.requestSubmit();
        return true;
      } finally {
        login.value = "";
        secret.value = "";
      }
    }, { origin, ...credentials });
  } catch {
    // Playwright errors can include arguments. Keep the original error out of reports.
    throw new Error("Could not submit the MOKU test login.");
  }
}
