export function EditorialHero() {
  return (
    <section id="home" className="editorial-hero">
      <div className="manga-panel relative overflow-hidden">
        <div className="screentone" aria-hidden="true" />
        <div className="relative z-10">
          <span
            className="jp-accent mb-3 inline-block text-xs tracking-[0.14em] text-[var(--primary)]"
            aria-hidden="true"
          >
            自己紹介
          </span>
          <h1>
            WEB DEVELOPMENT &amp; DESIGN FOR HUMANS WHO SHIP*
          </h1>
          <p className="hero-subtitle">
            * Coded &amp; Designed by Hand, Backed by Coffee &amp; Instinct
          </p>
        </div>
      </div>
    </section>
  );
}
