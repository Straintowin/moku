import { SiteShell } from "@/components/site-shell";
import { LampAdvisor } from "@/components/lamp-advisor";

export const metadata = { title: "Помощник по выбору светильника — MOKU" };

export default async function AdvisorPage({ searchParams }: {
  searchParams: Promise<{ llm?: string | string[] }>;
}) {
  const { llm } = await searchParams;
  const demo = llm === "loading" || llm === "error" || llm === "timeout" ? llm : undefined;
  return (
    <SiteShell catalog>
      <main className="frame account-page">
        <section className="account-auth">
          <h1>Помощник по выбору светильника</h1>
          <p>Опишите интерьер и желаемый свет. Не вводите личные данные.</p>
          <LampAdvisor demo={demo} />
        </section>
      </main>
    </SiteShell>
  );
}
