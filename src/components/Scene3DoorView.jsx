import { useEffect, useRef, useState } from 'react';
import { CandlelightLayer } from './CandlelightLayer';

/**
 * Scene3DoorView (Scene 3B — Room 404 Entrance)
 * Displays the closed Room 404 door with candlelight flicker,
 * a gently fading whisper on the right wall, and a bottom-center
 * "Go Inside" double-chevron button.
 */
export function Scene3DoorView({
  onPlayUnlock,
  onPlayCreak,
  onCleanupAudio,
  onEnterRoom,
  isExitingToBlack = false,
}) {
  const [isOpeningDoor, setIsOpeningDoor] = useState(false);
  const creakTimerRef = useRef(null);
  const transitionTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (creakTimerRef.current !== null) {
        window.clearTimeout(creakTimerRef.current);
      }
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      onCleanupAudio();
    };
  }, [onCleanupAudio]);

  const handleGoInside = () => {
    if (isOpeningDoor || isExitingToBlack) return;

    setIsOpeningDoor(true);
    onPlayUnlock();

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    creakTimerRef.current = window.setTimeout(() => {
      onPlayCreak();
    }, prefersReducedMotion ? 120 : 380);

    transitionTimerRef.current = window.setTimeout(() => {
      onEnterRoom();
    }, prefersReducedMotion ? 320 : 850);
  };

  return (
    <div className="scene3-subscene scene3-door-view">
      <div className="scene3-bg-layer" aria-hidden="true">
        <img
          src="/images/room-404-door.jpg"
          alt=""
          className="scene3-bg-image scene3-door__image"
          draggable="false"
        />
        <div className="scene3-vignette scene3-vignette--door" />
      </div>

      <CandlelightLayer variant="door" />

      <main className="scene3-door__stage" aria-label="Room 404 Entrance">
        <aside className="scene3-door__whisper" aria-label="Faint whisper">
          <span className="scene3-door__smoke" aria-hidden="true" />
          <p className="scene3-door__whisper-text">
            ...Make sure to check the Guestbook...
          </p>
        </aside>

        <div className="scene3-door__cta-wrap">
          <button
            type="button"
            className="scene3-enter-btn"
            onClick={handleGoInside}
            disabled={isOpeningDoor || isExitingToBlack}
            aria-label="Go Inside Room 404"
          >
            <span className="scene3-enter-btn__chevrons" aria-hidden="true">
              <svg
                viewBox="0 0 28 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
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
            <span className="scene3-enter-btn__label">Go Inside</span>
          </button>
        </div>
      </main>
    </div>
  );
}
