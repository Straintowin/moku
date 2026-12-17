"use client";

import { useEffect, useState } from "react";

export function SiteHeader({ catalog = false }: { catalog?: boolean }) {
  const home = catalog ? "/" : "";
  const [evening, setEvening] = useState(false);

  useEffect(() => {
    setEvening(document.getElementById("top")?.dataset.light === "evening");
  }, []);

  function toggleLight() {
    const mode = evening ? "day" : "evening";
    document.getElementById("top")!.dataset.light = mode;
    setEvening(!evening);
    try {
      localStorage.setItem("moku-light", mode);
    } catch {
      // Private browsing can disable storage. The switch still works on this page.
    }
  }

  return (
    <header className="site-header">
      <div className="frame header-inner">
        <nav aria-label="Основная навигация">
          <a href={catalog ? "/catalog" : "#catalog"}>Коллекция</a>
          <a href={`${home}#about`}>О бренде</a>
          <a href={`${home}#materials`}>Материалы</a>
        </nav>
        <a className="wordmark" href={`${home}#top`} aria-label="MOKU — главная">MOKU</a>
        <button
          className="light-switch"
          type="button"
          role="switch"
          aria-label="Вечерний свет"
          aria-checked={evening}
          onClick={toggleLight}
        >
          <span className="light-label">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="5" />
              <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.1 2.1m11.4 11.4 2.1 2.1m0-15.6-2.1 2.1M6.3 17.7l-2.1 2.1" />
            </svg>
            <span>Дневной свет</span>
          </span>
          <span className="switch-track" />
          <span className="light-label">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 2a10 10 0 1 1-12 14A10 10 0 0 0 15 2Z" />
            </svg>
            <span>Вечерний свет</span>
          </span>
        </button>
      </div>
    </header>
  );
}
