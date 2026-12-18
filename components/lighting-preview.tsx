import { lamps, type Lamp } from "@/lib/lamps";
import Image from "next/image";

export function LightingPreview({ detail = false, lamp = lamps[0], preload = !detail }: { detail?: boolean; lamp?: Lamp; preload?: boolean }) {
  return (
    <div className={`lighting-preview ${lamp.slug}`}>
      <Image
        src={`/images/${lamp.photo}-off.png`}
        alt={detail && lamp.slug === "shoji" ? "Детали решётки Shoji" : lamp.alt}
        width={1024}
        height={1536}
        preload={preload}
        unoptimized
      />
      <Image
        className="evening-photo"
        src={`/images/${lamp.photo}-on.png`}
        alt=""
        width={1024}
        height={1536}
        preload={preload}
        unoptimized
      />
    </div>
  );
}
