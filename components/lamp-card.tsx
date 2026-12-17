import { LightingPreview } from "@/components/lighting-preview";
import { InquiryLink } from "@/components/inquiry-comment";

export function LampCard() {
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
        <InquiryLink lampName="Shoji" />
      </div>
    </article>
  );
}
