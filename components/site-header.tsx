"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export function SiteHeader() {
  const menu = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const [evening, setEvening] = useState<boolean | null>(null);

  useEffect(() => {
    setEvening(document.getElementById("top")?.dataset.light === "evening");
  }, []);

  useEffect(() => {
    const desktop = matchMedia("(min-width: 60.001rem)");
    const close = () => menu.current?.close();
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  const links = (
    <>
      <a href="/" aria-current={pathname === "/" ? "page" : undefined}>Главная</a>
      <a href="/catalog" aria-current={pathname.startsWith("/catalog") ? "location" : undefined}>Каталог</a>
    </>
  );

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
        <nav aria-label="Основная навигация">{links}</nav>
        <button className="menu-trigger" aria-label="Открыть меню" aria-haspopup="dialog" aria-controls="mobile-menu" onClick={() => menu.current?.showModal()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 7h20M2 17h20" /></svg>
        </button>
        <dialog id="mobile-menu" ref={menu} aria-label="Меню" onClick={event => {
          if (event.target === event.currentTarget && event.clientX > event.currentTarget.getBoundingClientRect().right) menu.current?.close();
        }}>
          <button aria-label="Закрыть меню" onClick={() => menu.current?.close()}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
          </button>
          <nav aria-label="Мобильная навигация" onClick={() => menu.current?.close()}>
            {links}
            <a href="/advisor" aria-current={pathname === "/advisor" ? "page" : undefined}>Подобрать светильник с ИИ</a>
          </nav>
        </dialog>
        <a className="wordmark" href="/" aria-label="MOKU — главная">MOKU</a>
        <div className="header-utilities">
          <button
            className="light-switch"
            type="button"
            role="switch"
            aria-label="Вечерний свет"
            aria-checked={evening ?? false}
            disabled={evening === null}
            onClick={toggleLight}
          >
            <span className="light-label">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="5" />
                <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.1 2.1m11.4 11.4 2.1 2.1m0-15.6-2.1 2.1M6.3 17.7l-2.1 2.1" />
              </svg>
            </span>
            <span className="switch-track" />
            <span className="light-label">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 2a10 10 0 1 1-12 14A10 10 0 0 0 15 2Z" />
              </svg>
            </span>
          </button>
          <a className="account-nav" href="/account" aria-current={pathname === "/account" ? "page" : undefined} aria-label="Профиль">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 22a8 8 0 0 1 16 0" />
            </svg>
          </a>
        </div>
      </div>
    </header>
  );
}
