import { SiteShell } from "@/components/site-shell";
import { LampAdvisor } from "@/components/lamp-advisor";

export const metadata = { title: "Помощник по выбору светильника — MOKU" };

export default function AdvisorPage() {
  return (
    <SiteShell catalog>
      <main className="frame account-page">
        <section className="account-auth">
          <h1>Помощник по выбору светильника</h1>
          <p>Опишите интерьер и желаемый свет. Не вводите личные данные.</p>
          <LampAdvisor />
        </section>
      </main>
    </SiteShell>
  );
}
