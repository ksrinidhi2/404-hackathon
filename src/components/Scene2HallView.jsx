import { useEffect, useState } from 'react';
import { CandlelightLayer } from './CandlelightLayer';
import { EyesOpeningOverlay } from './EyesOpeningOverlay';

/**
 * Scene2HallView (Scene 2A — Eyes Opening)
 * Wakes the visitor inside the reception hall with parting black eyelids,
 * gradual focus reveal, "...You're awake.", golden upward double-chevron,
 * and "Approach the Receptionist" action.
 */
export function Scene2HallView({ onApproach, isTransitioning = false }) {
  const [isEyesOpen, setIsEyesOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsEyesOpen(true);
    }, 120);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      className={`scene2-subscene scene2-hall${
        isEyesOpen ? ' scene2-hall--awake' : ''
      }`}
    >
      <div className="scene2-bg-layer" aria-hidden="true">
        <img
          src="/images/reception-hall.jpg"
          alt=""
          className="scene2-bg-image scene2-hall__image"
          draggable="false"
        />
        <div className="scene2-vignette" />
      </div>

      <CandlelightLayer variant="hall" />
      <EyesOpeningOverlay isOpen={isEyesOpen} />

      <main
        className="scene2-hall__prompt"
        aria-label="Hotel 404 Reception Hall"
      >
        <p className="scene2-hall__awake-text">...You&apos;re awake.</p>
        <span className="scene2-hall__rule" aria-hidden="true" />

        <button
          type="button"
          className="scene2-approach-btn"
          onClick={onApproach}
          disabled={isTransitioning}
          aria-label="Approach the Receptionist"
        >
          <span className="scene2-approach-btn__chevrons" aria-hidden="true">
            <svg viewBox="0 0 28 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M6 13.5L14 5.5L22 13.5"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M6 20.5L14 12.5L22 20.5"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.78"
              />
            </svg>
          </span>
          <span className="scene2-approach-btn__label">
            Approach the Receptionist
          </span>
        </button>
      </main>
    </div>
  );
}
