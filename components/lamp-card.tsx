export function LampCard({ title, shape }: { title: string; shape: string }) {
  return (
    <article className="lamp-card">
      <div className={`lamp-art ${shape}`} aria-hidden="true">
        <span className="lamp-shade" />
      </div>
      <div className="lamp-caption">
        <h3>{title}</h3>
        <p>Фото и характеристики появятся позже</p>
      </div>
    </article>
  );
}
