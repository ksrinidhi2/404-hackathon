import './BackgroundLayer.css';

/**
 * BackgroundLayer
 * Renders the photorealistic Victorian Gothic hotel exterior with
 * subtle mouse parallax, window light flickering + occasional silhouette,
 * wet pavement reflections, slow CSS zoom-in, and cinematic vignette.
 */
export function BackgroundLayer({ isEntering = false }) {
  return (
    <div
      className={`background-layer${isEntering ? ' background-layer--entering' : ''}`}
      aria-hidden="true"
    >
      <div className="background-layer__parallax">
        <div className="background-layer__zoom">
          <picture>
            <source
              srcSet="/images/hotel-exterior-mobile.png"
              media="(max-width: 768px) and (orientation: portrait)"
            />
            <img
              src="/images/hotel-exterior.jpg"
              alt=""
              className="background-layer__image"
              draggable="false"
            />
          </picture>

          {/* Flickering warm candle glow & occasional standing figure in upper arched window */}
          <div className="background-layer__window-glow">
            <span className="background-layer__window-figure" />
          </div>

          {/* Wet stone courtyard shimmer */}
          <div className="background-layer__pavement-glint" />
        </div>
      </div>

      <div className="background-layer__vignette" />
      <div className="background-layer__scrim" />
    </div>
  );
}
