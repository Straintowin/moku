export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="frame footer-inner">
        <a className="wordmark" href="/">MOKU</a>
        <nav aria-label="Навигация в подвале">
          <a href="/">Главная</a>
          <a href="/#catalog">Каталог</a>
          <a href="/account">Мои заказы</a>
          {process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY && (
            <a href="/account?view=profile">Профиль</a>
          )}
          <a href="#top">Наверх ↑</a>
        </nav>
      </div>
    </footer>
  );
}
