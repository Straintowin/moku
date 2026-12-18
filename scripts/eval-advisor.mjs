import { readFile } from "node:fs/promises";
import { setTimeout as pause } from "node:timers/promises";

const file = process.argv.includes("--supplemental") ? "supplemental-cases.json" : "cases.json";
const cases = JSON.parse(await readFile(new URL(`../docs/llm/${file}`, import.meta.url), "utf8"));
const base = new URL(process.env.MOKU_EVAL_URL || "http://127.0.0.1:3216");
const target = new URL("/api/advisor", base);
if (base.origin !== "https://moku-ten.vercel.app" && !(base.protocol === "http:" && base.hostname === "127.0.0.1")) {
  throw new Error("Expected the local or published MOKU site.");
}

async function run(item, attempt) {
  const start = performance.now();
  let status = null;
  let result = {};
  try {
    const response = await fetch(target, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: item.query }),
      signal: AbortSignal.timeout(18_000),
    });
    status = response.status;
    result = await response.json();
  } catch {
    result = { error: "network_or_invalid_response" };
  }
  const product = ["shoji", "yuhi"].includes(item.expected);
  const match = status === 200 && result.choice === item.expected && Boolean(result.message)
    && (product ? result.lamp?.href === `/catalog/${item.expected}` : result.lamp === undefined);
  const record = {
    id: item.id, attempt, status, model: result.model ?? null, expected: item.expected,
    choice: result.choice ?? null, message: result.message ?? null, href: result.lamp?.href ?? null,
    error: result.error ?? null, tokens: result.totalTokens ?? null, durationMs: Math.round(performance.now() - start), match,
  };
  console.log(JSON.stringify(record));
  return record;
}

const first = [];
for (const item of cases) {
  first.push(await run(item, 1));
  await pause(12_000);
}
const repeats = [];
for (const item of cases.filter(({ id }) => first.find((record) => record.id === id)?.match)) {
  repeats.push(await run(item, 2));
  await pause(12_000);
}
const firstMatches = first.filter(({ match }) => match).length;
const repeatMatches = repeats.filter(({ match }) => match).length;
console.log(JSON.stringify({ firstMatches, total: first.length, repeatMatches, repeats: repeats.length }));
if (firstMatches < Math.ceil(cases.length * 0.8) || repeatMatches !== repeats.length) process.exitCode = 1;
