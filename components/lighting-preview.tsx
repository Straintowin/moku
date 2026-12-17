import { lamps, type Lamp } from "@/lib/lamps";
import Image from "next/image";

export function LightingPreview({ detail = false, lamp = lamps[0] }: { detail?: boolean; lamp?: Lamp }) {
  return (
    <div className={`lighting-preview ${lamp.slug}`}>
      <Image
        src={`/images/${lamp.photo}-off.png`}
        alt={detail ? "Детали решётки Shoji" : lamp.alt}
        width={1024}
        height={1536}
        preload={!detail}
        unoptimized
      />
      <Image
        className="evening-photo"
        src={`/images/${lamp.photo}-on.png`}
        alt=""
        width={1024}
        height={1536}
        preload={!detail}
        unoptimized
      />
    </div>
  );
}
