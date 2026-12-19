import { Arrow } from "@/components/ui/arrow";
import { LightingPreview } from "@/components/lighting-preview";
import { Button } from "@/components/ui/button";
import { lamps, type Lamp } from "@/lib/lamps";

export function LampCard({ lamp = lamps[0], placement = "catalog" }: {
  lamp?: Lamp;
  placement?: "catalog" | "product";
}) {
  const product = placement === "product";
  const Heading = product ? "h1" : "h3";

  return (
    <article className="lamp-card split-section">
      <div className="product-photo">
        <LightingPreview lamp={lamp} preload={product} />
      </div>
      <div className="editorial-copy">
        <Heading className={product ? "catalog-title" : undefined}>{lamp.name}</Heading>
        <p>{lamp.description}</p>
        {!product && (
          <Button asChild variant="outline">
            <a href={`/catalog/${lamp.slug}`}>Подробнее о {lamp.name} <Arrow /></a>
          </Button>
        )}
        <Button asChild>
          <a href={`/account?order=1&lamp=${lamp.slug}`}>Заказать <Arrow /></a>
        </Button>
      </div>
    </article>
  );
}
