import { useCallback, useEffect, useRef, useState } from 'react';
import { CandlelightLayer } from './CandlelightLayer';
import { WatchingEyes } from './WatchingEyes';

const WHISPER_INTERVAL_MS = 8500;
const CAPTION_CYCLE_MS = 4800;
const LEAVE_FADE_MS = 650;

const CORRIDOR_WHISPERS = [
  'You are not walking alone...',
  'Another one...',
  "Don't trust the key...",
  'She almost made it...',
];

/**
 * Scene3CorridorView (Scene 3A — The Corridor)
 * Keeps the visitor inside the haunted corridor with a slow continuous
 * forward-walking illusion, 6 pairs of glowing staggered watching eyes
 * (with subtle cursor tracking), repeating footsteps + occasional whispers
 * when sound is enabled, and a manual "Reach the Room" button.
 */
export function Scene3CorridorView({
  isSoundEnabled,
  onPlayFootsteps,
  onPlayWhisper,
  onCleanupCorridorAudio,
  onReachRoom,
}) {
  const [isLeaving, setIsLeaving] = useState(false);
  const [whisperIndex, setWhisperIndex] = useState(0);
  const stageRef = useRef(null);
  const rafRef = useRef(null);
  const leaveTimerRef = useRef(null);

  // Cycle haunting whispers naturally while walking down the corridor
  useEffect(() => {
    const captionTimer = window.setInterval(() => {
      setWhisperIndex((prev) => (prev + 1) % CORRIDOR_WHISPERS.length);
    }, CAPTION_CYCLE_MS);

    // Quietly preload bedroom assets
    ['/images/bedroom.jpg', '/images/object-guestbook-closeup.jpg'].forEach(
      (src) => {
        const img = new Image();
        img.src = src;
      }
    );

    return () => window.clearInterval(captionTimer);
  }, []);

  // Sync repeating footsteps and occasional whispers with sound state
  useEffect(() => {
    if (isLeaving || !isSoundEnabled) {
      onCleanupCorridorAudio();
      return undefined;
    }

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    onPlayFootsteps();

    const initialWhisperTimer = window.setTimeout(() => {
      if (!prefersReducedMotion) {
        onPlayWhisper();
      }
    }, 1800);

    const whisperInterval = window.setInterval(() => {
      if (!prefersReducedMotion) {
        onPlayWhisper();
      }
    }, WHISPER_INTERVAL_MS);

    return () => {
      window.clearTimeout(initialWhisperTimer);
      window.clearInterval(whisperInterval);
      onCleanupCorridorAudio();
    };
  }, [
    isLeaving,
    isSoundEnabled,
    onCleanupCorridorAudio,
    onPlayFootsteps,
    onPlayWhisper,
  ]);

  // Clean up leaving timer on unmount
  useEffect(() => {
    return () => {
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      onCleanupCorridorAudio();
    };
  }, [onCleanupCorridorAudio]);

  // Subtle cursor tracking via CSS custom properties (zero React re-renders)
  const handlePointerMove = useCallback((event) => {
    const el = stageRef.current;
    if (!el) return;

    const { clientX, clientY } = event;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
    }

    rafRef.current = window.requestAnimationFrame(() => {
      const normX = (clientX / window.innerWidth) * 2 - 1;
      const normY = (clientY / window.innerHeight) * 2 - 1;
      el.style.setProperty('--eye-x', normX.toFixed(3));
      el.style.setProperty('--eye-y', normY.toFixed(3));
      rafRef.current = null;
    });
  }, []);

  const handleReachRoomClick = () => {
    if (isLeaving) return;

    setIsLeaving(true);
    onCleanupCorridorAudio();

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    leaveTimerRef.current = window.setTimeout(
      () => {
        onReachRoom();
      },
      prefersReducedMotion ? 220 : LEAVE_FADE_MS
    );
  };

  return (
    <div
      ref={stageRef}
      className={`scene3-subscene scene3-corridor-view${
        isLeaving ? ' scene3-corridor-view--leaving' : ''
      }`}
      onPointerMove={handlePointerMove}
      aria-label="The Haunted Corridor"
    >
      <div className="scene3-corridor__zoom">
        <div className="scene3-corridor__walk">
          <div className="scene3-bg-layer" aria-hidden="true">
            <img
              src="/images/corridor.jpg"
              alt=""
              className="scene3-bg-image scene3-corridor__image"
              draggable="false"
            />
            <div className="scene3-vignette scene3-vignette--corridor" />
            <div className="scene3-corridor__shadows" />
          </div>

          <CandlelightLayer variant="hall" />
          <WatchingEyes />
        </div>
      </div>

      <main className="scene3-corridor__hud">
        <p key={whisperIndex} className="scene3-corridor__caption" aria-live="polite">
          {CORRIDOR_WHISPERS[whisperIndex]}
        </p>

        <button
          type="button"
          className="scene3-enter-btn scene3-corridor__reach-btn"
          onClick={handleReachRoomClick}
          disabled={isLeaving}
          aria-label="Reach the Room"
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
          <span className="scene3-enter-btn__label">Reach the Room</span>
        </button>
      </main>

      <div
        className={`scene3-corridor__fade-out${
          isLeaving ? ' scene3-corridor__fade-out--active' : ''
        }`}
        aria-hidden="true"
      />
    </div>
  );
}
