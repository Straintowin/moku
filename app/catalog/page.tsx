import { lamps } from "@/lib/lamps";
import { LampCard } from "@/components/lamp-card";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Коллекция светильников — MOKU" };

export default async function Catalog({ searchParams }: {
  searchParams: Promise<{ state?: string | string[] }>;
}) {
  const { state } = await searchParams;

  return (
    <SiteShell>
      <main className="frame content-section catalog-page">
        <p className="eyebrow">MOKU</p>
        <h1 className="catalog-title">Коллекция светильников</h1>
        {state === "loading" ? (
          <section className="catalog-state split-section" aria-busy="true">
            <div className="catalog-skeleton" aria-hidden="true" />
            <p role="status">Загружаем коллекцию…</p>
          </section>
        ) : state === "empty" ? (
          <section className="catalog-state editorial-copy">
            <h2>В коллекции пока нет светильников</h2>
            <p>Посмотрите Shoji на главной странице MOKU.</p>
            <Button asChild><a href="/#top">Посмотреть Shoji</a></Button>
          </section>
        ) : state === "error" ? (
          <section className="catalog-state editorial-copy">
            <h2>Коллекция недоступна</h2>
            <p role="alert">Не удалось загрузить светильники. Попробуйте открыть коллекцию снова.</p>
            <Button asChild><a href="/catalog">Повторить</a></Button>
          </section>
        ) : (
          <>
            <Button asChild className="mt-4">
              <a href="/advisor">Подобрать светильник с ИИ</a>
            </Button>
            <div className="catalog-grid">
              {lamps.map((lamp) => <LampCard key={lamp.slug} lamp={lamp} placement="catalog" />)}
            </div>
          </>
        )}
      </main>
    </SiteShell>
  );
}
