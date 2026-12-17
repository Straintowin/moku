import { lamps } from "@/lib/lamps";
import { InquiryCommentProvider } from "@/components/inquiry-comment";
import { InquiryForm } from "@/components/inquiry-form";
import { LampCard } from "@/components/lamp-card";
import { LightingPreview } from "@/components/lighting-preview";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";

export default async function Home({ searchParams }: {
  searchParams: Promise<{ light?: string | string[]; form?: string | string[]; lamp?: string | string[] }>;
}) {
  const { light, form, lamp } = await searchParams;
  const lightMode = light === "day" || light === "evening" ? light : undefined;
  const formExample = form === "error" || form === "success" ? form : undefined;
  return (
    <InquiryCommentProvider initialComment={lamps.find((item) => item.name === lamp)?.name}>
      <SiteShell light={lightMode}>
        <main>
          <section className="hero" aria-labelledby="hero-title">
            <div className="frame hero-inner">
              <div className="hero-title">
                <p className="eyebrow">Коллекция светильников</p>
                <h1 id="hero-title">Shoji</h1>
              </div>
              <div className="hero-description">
                <p>Светильник, вдохновлённый японскими бумажными перегородками и культурой мягкого света.</p>
                <Button asChild>
                  <a href="#catalog">Подробнее <span aria-hidden="true">↗</span></a>
                </Button>
              </div>
              <LightingPreview />
              <nav className="section-index" aria-label="Разделы страницы">
                <a href="#top" aria-label="01 — Shoji">01</a>
                <a href="#catalog" aria-label="02 — Коллекция">02</a>
                <a href="#about" aria-label="03 — О бренде">03</a>
                <a href="#inquiry" aria-label="04 — Заявка">04</a>
              </nav>
              <div className="hero-foot">
                <p>Свет <span>/</span> Дерево <span>/</span> Пространство</p>
                <a href="#catalog" aria-label="Прокрутить к коллекции">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2v19m-8-8 8 8 8-8" />
                  </svg>
                </a>
              </div>
            </div>
          </section>
          <section id="catalog" className="frame content-section" aria-labelledby="catalog-title">
            <h2 id="catalog-title">Коллекция светильников</h2>
            {lamps.map((item) => <LampCard key={item.slug} lamp={item} />)}
            <Button asChild variant="outline" className="catalog-entry">
              <a href="/catalog">Смотреть коллекцию</a>
            </Button>
          </section>
          <section id="about" className="frame content-section split-section" aria-labelledby="about-title">
            <h2 id="about-title">О бренде</h2>
            <p>
              MOKU — авторские светильники для дома. В японских интерьерах нас
              привлекает то, как меняется пространство в течение дня.
              К вечеру свет собирается в отдельных уголках — у кресла,
              на краю стола, у стены.
            </p>
          </section>
          <section id="materials" className="frame content-section split-section" aria-labelledby="materials-title">
            <h2 id="materials-title">Материалы</h2>
            <p>
              В основе нашей работы — естественная фактура дерева.
              В каждом предмете мы ищем равновесие между рисунком волокон,
              ритмом линий и мягкостью света.
            </p>
          </section>
          <section id="inquiry" className="frame content-section split-section" aria-labelledby="inquiry-title">
            <div className="editorial-copy">
              <h2 id="inquiry-title">Оставить заявку</h2>
              <p>Форма работает в демонстрационном режиме. Данные проверяются на устройстве.</p>
            </div>
            <InquiryForm example={formExample} />
          </section>
        </main>
      </SiteShell>
    </InquiryCommentProvider>
  );
}
