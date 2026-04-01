export default function PlaceholderPage({ title }) {
  return (
    <section className="contentPanel">
      <div className="moduleHeader">
        <h1 className="contentPageTitle">{title}</h1>
      </div>

      <div className="emptyModule">
        <h2>Módulo em construção</h2>
        <p>Esta área será desenvolvida depois.</p>
      </div>
    </section>
  );
}