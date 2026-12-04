export function HomeSkeleton() {
  return (
    <div className="ride-entry home-skeleton" role="status" aria-label="Cargando tu espacio">
      <div className="ride-search-entry" aria-hidden="true">
        <div className="sk sk-icon" />
        <div className="sk sk-title" />
      </div>
      <div className="home-places" aria-hidden="true">
        <h2><span className="sk sk-line" /></h2>
        <div className="home-places-grid">
          {[0, 1].map((place) => (
            <div className="home-place" key={place}>
              <span className="sk home-place-icon" />
              <div className="home-place-text">
                <span className="sk sk-line" />
                <span className="sk sk-line small" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="home-services-soon" aria-hidden="true">
        <div className="sk sk-chip wide" />
        <div className="sk sk-chip wide" />
      </div>
      <div className="promo-carousel" aria-hidden="true">
        <div className="promo-window">
          <div className="promo-banner">
            <div>
              <span className="sk sk-line" />
              <span className="sk sk-title" />
              <span className="sk sk-line small" />
            </div>
            <span className="sk promo-art" />
          </div>
        </div>
        <div className="promo-controls"><span className="sk" /></div>
      </div>
    </div>
  );
}
