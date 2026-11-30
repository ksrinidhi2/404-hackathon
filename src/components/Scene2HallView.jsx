import { useEffect, useRef, useState } from 'react';
import { CandlelightLayer } from './CandlelightLayer';
import { EyesOpeningOverlay } from './EyesOpeningOverlay';

const APPROACH_DURATION_MS = 1300;
const APPROACH_REDUCED_MS = 280;

/**
 * Scene2HallView (Scene 2A — Distant Reception Hall & Approach)
 * Displays the wide-angle reception hall (/images/reception-hall-wide.png)
 * and smoothly walks forward into the original /images/reception-hall.jpg
 * framing with subtle head-bob and synchronized footsteps before entering
 * Scene 2B dialogue.
 */
export function Scene2HallView({
  isSoundEnabled = false,
  onPlayFootsteps,
  onStopFootsteps,
  onApproach,
  isTransitioning = false,
}) {
  const [isApproaching, setIsApproaching] = useState(false);
  const [hasWokenUp, setHasWokenUp] = useState(false);
  const approachTimerRef = useRef(null);
  const wakeTimerRef = useRef(null);

  // Preload reception hall & receptionist close-up images
  useEffect(() => {
    [
      '/images/reception-hall-wide.png',
      '/images/receptionist-closeup.jpg',
    ].forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    wakeTimerRef.current = window.setTimeout(
      () => {
        setHasWokenUp(true);
      },
      prefersReducedMotion ? 420 : 2750
    );

    return () => {
      if (wakeTimerRef.current !== null) {
        window.clearTimeout(wakeTimerRef.current);
      }
      if (approachTimerRef.current !== null) {
        window.clearTimeout(approachTimerRef.current);
      }
      onStopFootsteps?.();
    };
  }, [onStopFootsteps]);

  // Keep footsteps synchronized with Sound On/Off during the walk
  useEffect(() => {
    if (!isApproaching || !isSoundEnabled) {
      onStopFootsteps?.();
      return undefined;
    }

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (!prefersReducedMotion) {
      onPlayFootsteps?.();
    }

    return () => {
      onStopFootsteps?.();
    };
  }, [isApproaching, isSoundEnabled, onPlayFootsteps, onStopFootsteps]);

  const handleApproachClick = () => {
    if (isApproaching || isTransitioning) return;

    setIsApproaching(true);

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const walkMs = prefersReducedMotion
      ? APPROACH_REDUCED_MS
      : APPROACH_DURATION_MS;

    if (approachTimerRef.current !== null) {
      window.clearTimeout(approachTimerRef.current);
    }

    approachTimerRef.current = window.setTimeout(() => {
      onStopFootsteps?.();
      onApproach();
    }, walkMs);
  };

  return (
    <div
      className={`scene2-subscene scene2-hall${
        isApproaching ? ' scene2-hall--approaching' : ''
      }`}
    >
      <div className="scene2-bg-layer scene2-hall__camera" aria-hidden="true">
        <div className="scene2-hall__bob">
          <img
            src="/images/reception-hall-wide.png"
            alt=""
            className="scene2-bg-image scene2-hall__image--wide"
            draggable="false"
          />
        </div>
        <div className="scene2-vignette" />
      </div>

      <CandlelightLayer variant="hall" />
      {!hasWokenUp && <EyesOpeningOverlay isOpen />}

      <main
        className="scene2-hall__prompt"
        aria-label="Hotel 404 Reception Hall"
      >
        <p className="scene2-hall__awake-text">...You&apos;re awake.</p>
        <span className="scene2-hall__rule" aria-hidden="true" />

        <button
          type="button"
          className="scene2-approach-btn"
          onClick={handleApproachClick}
          disabled={isTransitioning || isApproaching}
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
