import { OrnateButton } from './OrnateButton';
import './HeroContentLayer.css';

/**
 * HeroContentLayer
 * Staged vintage-serif typography and simplified Scene 1 CTA button
 * layered cleanly above the hotel courtyard foreground.
 */
export function HeroContentLayer({ onEnterHotel, isEntering = false }) {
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
        </div>
      </div>
    </main>
  );
}
