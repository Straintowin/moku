"use client";

import { useEffect, useRef, useState } from "react";

export function CollectionIndex({ models }: { models: { slug: string; name: string }[] }) {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const sections = models.map(({ slug }) => document.getElementById(slug));
    const collection = document.getElementById("catalog");
    const nav = ref.current;
    if (!collection || !nav) return;
    let frame = 0;
    function update() {
      frame = 0;
      const header = document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0;
      const center = (window.innerHeight + header) / 2;
      const bounds = collection!.getBoundingClientRect();
      setVisible(bounds.top <= center && bounds.bottom > center);
      const index = sections.findIndex((section) => {
        const rect = section?.getBoundingClientRect();
        return rect && rect.top <= center && rect.bottom > center;
      });
      if (index >= 0) setActive(index);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [models]);

  return (
    <div className="collection-index-track">
      <nav ref={ref} className="section-index collection-index" aria-label="Модели коллекции" data-visible={visible}>
        {models.map((model, index) => {
          const number = String(index + 1).padStart(2, "0");
          return (
            <a key={model.slug} href={`#${model.slug}`} aria-label={`${number} — ${model.name}`}
              aria-current={active === index ? "location" : undefined} tabIndex={visible ? undefined : -1}>
              {number}
            </a>
          );
        })}
      </nav>
    </div>
  );
}
