"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export function SiteHeader({ catalog = false }: { catalog?: boolean }) {
  const home = catalog ? "/" : "";
  const pathname = usePathname();
  const [section, setSection] = useState("");
  const [profile, setProfile] = useState(false);
  const [evening, setEvening] = useState<boolean | null>(null);

  useEffect(() => {
    setEvening(document.getElementById("top")?.dataset.light === "evening");
  }, []);

  useEffect(() => {
    const update = () => {
      setSection(window.location.hash);
      setProfile(new URLSearchParams(window.location.search).get("view") === "profile");
    };
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, [pathname]);

  const collectionActive = pathname.startsWith("/catalog")
    || (pathname === "/" && ["#catalog", "#shoji", "#yuhi"].includes(section));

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
          <a href="/" aria-current={pathname === "/" && !collectionActive && section !== "#about" && section !== "#materials" ? "page" : undefined}>Главная</a>
          <a href="/#catalog" aria-current={collectionActive ? "location" : undefined}>Каталог</a>
          <a href={`${home}#about`} aria-current={pathname === "/" && section === "#about" ? "location" : undefined}>О бренде</a>
          <a href={`${home}#materials`} aria-current={pathname === "/" && section === "#materials" ? "location" : undefined}>Материалы</a>
        </nav>
        <a className="wordmark" href="/" aria-label="MOKU — главная">MOKU</a>
        <div className="header-utilities">
          <nav className="account-links" aria-label="Заказы и профиль">
            <a href="/account" aria-current={pathname === "/account" && !profile ? "page" : undefined}>Мои заказы</a>
            <a className="account-nav" href="/account?view=profile" aria-current={pathname === "/account" && profile ? "page" : undefined} aria-label="Профиль">
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 22a8 8 0 0 1 16 0" />
              </svg>
            </a>
          </nav>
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
      </div>
    </header>
  );
}
