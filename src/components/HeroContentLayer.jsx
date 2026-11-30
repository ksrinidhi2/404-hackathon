import { OrnateButton } from './OrnateButton';
import './HeroContentLayer.css';

/**
 * HeroContentLayer
 * Staged vintage-serif typography, simplified Scene 1 CTA button,
 * and accessible jump-scare advisory + disable option before entering.
 */
export function HeroContentLayer({
  onEnterHotel,
  isEntering = false,
  isScareDisabled = false,
  onToggleScareDisabled,
}) {
  return (
    <main className="hero-content" aria-label="Hotel 404 — The Last Check-In">
      <div className="hero-content__stack">
        <h1 className="hero-content__code">404</h1>

        <p className="hero-content__subtitle">
          This is not the hotel you were looking for...
        </p>

        <div className="hero-content__actions">
          <OrnateButton
            onClick={onEnterHotel}
            disabled={isEntering}
            ariaLabel="Enter the Hotel"
            className="hero-content__enter-btn"
          >
            ENTER THE HOTEL
          </OrnateButton>

          <div
            className="hero-content__scare-advisory"
            role="region"
            aria-label="Experience notice and options"
          >
            <p className="hero-content__scare-warning" role="note">
              <span className="hero-content__scare-icon" aria-hidden="true">⚠️</span>
              <span>Notice: Contains psychological horror and a sudden supernatural scare.</span>
            </p>

            {onToggleScareDisabled && (
              <label className="hero-content__scare-toggle">
                <input
                  type="checkbox"
                  checked={isScareDisabled}
                  onChange={onToggleScareDisabled}
                  className="hero-content__scare-checkbox"
                />
                <span className="hero-content__scare-label">
                  Disable jump scare (Safe Ending)
                </span>
              </label>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
