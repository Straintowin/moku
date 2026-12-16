import { InquiryForm } from "@/components/inquiry-form";
import { LampCard } from "@/components/lamp-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";

const previews = [
  { title: "Настольный светильник", shape: "table-lamp" },
  { title: "Подвесной светильник", shape: "pendant-lamp" },
  { title: "Напольный светильник", shape: "floor-lamp" },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="frame hero-inner">
            <div className="hero-copy">
              <p className="eyebrow">Авторское освещение</p>
              <h1 id="hero-title">Свет для тихих вечеров</h1>
              <p>Светильники MOKU вдохновлены японской эстетикой и красотой натуральных материалов.</p>
              <Button asChild size="lg"><a href="#catalog">Смотреть каталог <span aria-hidden="true">↘</span></a></Button>
            </div>
            <div className="lamp-art hero-lamp" aria-hidden="true">
              <span className="lamp-shade" />
            </div>
          </div>
        </section>

        <section id="catalog" className="frame content-section" aria-labelledby="catalog-title">
          <h2 id="catalog-title">Каталог светильников</h2>
          <div className="catalog-grid">
            {previews.map((preview) => <LampCard key={preview.shape} {...preview} />)}
          </div>
        </section>

        <section id="about" className="about" aria-labelledby="about-title">
          <div className="frame content-section split-section">
            <h2 id="about-title">Философия MOKU</h2>
            <p>Нас вдохновляют простые формы, естественная фактура и мягкие тени. Мы создаём светильники для повседневных пространств, где хочется замедлиться и побыть дома.</p>
          </div>
        </section>

        <section id="inquiry" className="frame content-section split-section" aria-labelledby="inquiry-title">
          <div>
            <h2 id="inquiry-title">Оставить заявку</h2>
            <p>Пока форма работает в демонстрационном режиме. Данные проверяются на устройстве.</p>
          </div>
          <InquiryForm />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
