import Image from "next/image";

export function LightingPreview({ detail = false }: { detail?: boolean }) {
  return (
    <div className="lighting-preview">
      <Image
        src="/images/lamp-off.png"
        alt={detail ? "Детали решётки Shoji" : "Светильник Shoji с тонкой деревянной решёткой"}
        width={1024}
        height={1536}
        preload={!detail}
        unoptimized
      />
      <Image
        className="evening-photo"
        src="/images/lamp-on.png"
        alt=""
        width={1024}
        height={1536}
        preload={!detail}
        unoptimized
      />
    </div>
  );
}
