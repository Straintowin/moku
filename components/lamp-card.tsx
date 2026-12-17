import { LightingPreview } from "@/components/lighting-preview";
import { Button } from "@/components/ui/button";
import { InquiryLink } from "@/components/inquiry-comment";
import { lamps, type Lamp } from "@/lib/lamps";

export function LampCard({ lamp = lamps[0], placement = "home" }: {
  lamp?: Lamp;
  placement?: "home" | "catalog" | "product";
}) {
  const product = placement === "product";
  const Heading = product ? "h1" : "h3";
  const detail = !product && lamp.slug === "shoji";

  return (
    <article className="lamp-card split-section">
      <div className={detail ? "detail-photo" : "product-photo"}>
        <LightingPreview lamp={lamp} detail={detail} />
      </div>
      <div className="editorial-copy">
        <Heading className={product ? "catalog-title" : undefined}>{lamp.name}</Heading>
        <p>{lamp.description}</p>
        {!product && (
          <a className="underline" href={`/catalog/${lamp.slug}`}>Подробнее о {lamp.name}</a>
        )}
        {placement === "home" ? <InquiryLink lampName={lamp.name} /> : (
          <Button asChild>
            <a href={`/?lamp=${lamp.name}#inquiry`}>Оставить заявку <span aria-hidden="true">↗</span></a>
          </Button>
        )}
      </div>
    </article>
  );
}
