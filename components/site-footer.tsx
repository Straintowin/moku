export function SiteFooter({ catalog = false }: { catalog?: boolean }) {
  const home = catalog ? "/" : "";
  return (
    <footer className="site-footer">
      <div className="frame footer-inner">
        <a className="wordmark" href={`${home}#top`}>MOKU</a>
        <nav aria-label="Навигация в подвале">
          <a href={catalog ? "/catalog" : "#catalog"}>Коллекция</a>
          <a href={`${home}#inquiry`}>Оставить заявку</a>
          <a href="#top">Наверх ↑</a>
        </nav>
      </div>
    </footer>
  );
}
