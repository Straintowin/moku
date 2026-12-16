export function SiteHeader() {
  return (
    <header className="site-header" id="top">
      <div className="frame header-inner">
        <a className="wordmark" href="#top" aria-label="MOKU — главная">MOKU</a>
        <nav aria-label="Основная навигация">
          <a href="#catalog">Каталог</a>
          <a href="#about">О бренде</a>
          <a href="#inquiry">Заявка</a>
        </nav>
      </div>
    </header>
  );
}
