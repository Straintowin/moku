import { InquiryForm } from "@/components/inquiry-form";
import { SiteShell } from "@/components/site-shell";
import { lamps } from "@/lib/lamps";

export default async function OrderPreview({ searchParams }: {
  searchParams: Promise<{ form?: string | string[]; lamp?: string | string[] }>;
}) {
  const { form, lamp } = await searchParams;
  const selected = lamps.find((model) => model.slug === lamp);
  return (
    <SiteShell catalog>
      <main className="frame account-page">
        <section className="account-auth">
          <h1>Проверка данных заказа</h1>
          <p>Демонстрационная форма. Данные проверяются в браузере.</p>
          <InquiryForm initialComment={selected?.name} example={form === "error" || form === "success" ? form : undefined} />
        </section>
      </main>
    </SiteShell>
  );
}
