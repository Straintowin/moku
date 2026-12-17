import { LightingPreview } from "@/components/lighting-preview";
import { Button } from "@/components/ui/button";
import { InquiryLink } from "@/components/inquiry-comment";

export function LampCard({ standalone = false }: { standalone?: boolean }) {
  return (
    <article className="lamp-card split-section">
      <div className="detail-photo">
        <LightingPreview detail />
      </div>
      <div className="editorial-copy">
        <h3>Shoji</h3>
        <p>
          В японском доме перегородки сёдзи рассеивают дневной свет.
          В светильнике Shoji этот эффект повторяет тонкая решётка.
          Её линии делят свет на прямоугольники разной высоты.
        </p>
        {standalone ? (
          <Button asChild>
            <a href="/?lamp=Shoji#inquiry">Оставить заявку <span aria-hidden="true">↗</span></a>
          </Button>
        ) : <InquiryLink lampName="Shoji" />}
      </div>
    </article>
  );
}
