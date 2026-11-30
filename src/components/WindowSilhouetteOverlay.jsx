import './WindowSilhouetteOverlay.css';

/**
 * WindowSilhouetteOverlay
 * Renders a recognizable human-like mysterious silhouette standing just outside
 * the leaded bedroom window behind glass, defined by cold silver moonlight rim
 * lighting against dark rain and blowing curtains.
 */
export function WindowSilhouetteOverlay() {
  return (
    <div className="window-silhouette" aria-hidden="true">
      {/* Dark humanoid body occlusion behind panes */}
      <div className="window-silhouette__shadow" />

      {/* Photorealistic cold-moonlight rim-lit silhouette composited over window panes */}
      <img
        src="/images/window-silhouette.jpg"
        alt=""
        className="window-silhouette__img"
        draggable="false"
      />
    </div>
  );
}
