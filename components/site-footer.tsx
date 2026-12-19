export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="frame footer-inner">
        <a className="wordmark" href="/">MOKU</a>
        <span>Авторское интерьерное освещение</span>
        <small>© {new Date().getFullYear()} MOKU</small>
      </div>
    </footer>
  );
}
