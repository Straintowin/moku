import { Arrow } from "@/components/ui/arrow";
import { redirect } from "next/navigation";
import { lamps } from "@/lib/lamps";
import { CollectionIndex } from "@/components/collection-index";
import { LightingPreview } from "@/components/lighting-preview";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";

export default async function Home({ searchParams }: {
  searchParams: Promise<{ light?: string | string[]; form?: string | string[]; lamp?: string | string[] }>;
}) {
  const { light, form, lamp } = await searchParams;
  const selected = lamps.find((item) => item.name === lamp);
  if (form === "error" || form === "success") redirect(`/order-preview?form=${form}`);
  if (selected) redirect(`/account?order=1&lamp=${selected.slug}`);
  const lightMode = light === "day" || light === "evening" ? light : undefined;

  return (
    <SiteShell light={lightMode}>
      <main>
        <section id="catalog" className="collection-sequence" aria-label="Коллекция светильников">
          {lamps.map((item, index) => {
            const Title = index === 0 ? "h1" : "h2";
            return (
              <section key={item.slug} id={item.slug} className="hero collection-model" aria-labelledby={`title-${item.slug}`}>
                <div className="frame hero-inner">
                  <div className="hero-title">
                    <p className="eyebrow">{String(index + 1).padStart(2, "0")} / Коллекция светильников</p>
                    <Title id={`title-${item.slug}`} className="collection-model-title">{item.name}</Title>
                    {index === 0 && (
                      <Button asChild className="mt-4 font-editorial">
                        <a href="/advisor"><span aria-hidden="true">✦</span> Подобрать светильник с ИИ</a>
                      </Button>
                    )}
                  </div>
                  <div className="hero-description">
                    <p>{index === 0 ? "Светильник, вдохновлённый японскими бумажными перегородками и культурой мягкого света." : item.description}</p>
                    <div className="hero-actions">
                      <Button asChild>
                        <a href={`/catalog/${item.slug}`} aria-label={`Подробнее о ${item.name}`}>Подробнее <Arrow /></a>
                      </Button>
                      <Button asChild variant="outline">
                        <a href={`/account?order=1&lamp=${item.slug}`} aria-label={`Заказать ${item.name}`}>Заказать</a>
                      </Button>
                    </div>
                  </div>
                  <LightingPreview lamp={item} preload={index === 0} />
                  {index === 0 && (
                    <div className="hero-foot"><p>Свет <span>/</span> Дерево <span>/</span> Пространство</p></div>
                  )}
                </div>
              </section>
            );
          })}
          <CollectionIndex models={lamps.map(({ slug, name }) => ({ slug, name }))} />
        </section>
        <section id="about" className="frame content-section split-section" aria-labelledby="about-title">
          <h2 id="about-title">О бренде</h2>
          <p>MOKU создаёт интерьерные светильники, вдохновлённые японской эстетикой и простыми формами. Днём видны линии и фактура предмета. Вечером мягкий свет собирает пространство вокруг него.</p>
        </section>
        <section id="materials" className="frame content-section split-section" aria-labelledby="materials-title">
          <h2 id="materials-title">Материалы</h2>
          <p>В Shoji ритм деревянной решётки меняется вместе со светом. В Yuhi горизонтальные линии подчёркивают изгиб абажура. Днём читается фактура, вечером становится заметнее рисунок света.</p>
        </section>
      </main>
    </SiteShell>
  );
}
