"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { advisorMaxLength } from "@/lib/advisor";

type Reply = { message: string; lamp?: { name: string; href: string } };
type State =
  | { status: "idle" | "loading" | "error" | "timeout" }
  | { status: "success"; reply: Reply };

export function LampAdvisor({ demo }: { demo?: "loading" | "error" | "timeout" }) {
  const [state, setState] = useState<State>({ status: demo ?? "idle" });
  const [ready, setReady] = useState(false);
  const loading = state.status === "loading";

  useEffect(() => { setReady(true); }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || loading || demo) return;
    const query = String(new FormData(event.currentTarget).get("query") ?? "").trim();
    if (!query) return;
    setState({ status: "loading" });
    const deadline = AbortSignal.timeout(16_000);
    try {
      const response = await fetch("/api/advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
        signal: deadline,
      });
      if (response.status === 504) setState({ status: "timeout" });
      else if (!response.ok) setState({ status: "error" });
      else setState({ status: "success", reply: await response.json() });
    } catch {
      setState({ status: deadline.aborted ? "timeout" : "error" });
    }
  }

  return (
    <form className="account-dialog-fields" method="post" onSubmit={submit}>
      {demo && <p>Демонстрация состояния. <a className="underline" href="/advisor">Вернуться к обычному запросу</a></p>}
      <label>
        Интерьер и предпочтения
        <textarea name="query" required maxLength={advisorMaxLength} rows={4} />
      </label>
      <Button type="submit" disabled={!ready || loading || !!demo}>Подобрать светильник</Button>
      {loading && <p role="status">Подбираем светильник…</p>}
      {state.status === "error" && <p role="alert">Помощник временно недоступен. Попробуйте ещё раз.</p>}
      {state.status === "timeout" && <p role="alert">Ответ занял слишком много времени. Попробуйте ещё раз.</p>}
      {state.status === "success" && (
        <div role="status">
          {state.reply.lamp && <a className="underline" href={state.reply.lamp.href}>{state.reply.lamp.name}</a>}
          <p>{state.reply.message}</p>
        </div>
      )}
    </form>
  );
}
