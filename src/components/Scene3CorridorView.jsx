import { useCallback, useEffect, useRef, useState } from 'react';
import { CandlelightLayer } from './CandlelightLayer';

const WHISPER_INTERVAL_MS = 8500;
const CAPTION_CYCLE_MS = 4800;
const LEAVE_FADE_MS = 650;

// Two-appearance schedule for the single corridor wall eye (no looping)
const EYE_FIRST_APPEAR_MS = 1500;
const EYE_VISIBLE_DURATION_MS = 2600; // ~0.75s fade-in + ~1.1s hold + ~0.75s fade-out
const EYE_SECOND_GAP_MS = 2000;

const CORRIDOR_WHISPERS = [
  'You are not walking alone...',
  'Another one...',
  "Don't trust the key...",
  'She almost made it...',
];

/**
 * Scene3CorridorView (Scene 3A — The Corridor)
 * Keeps the visitor inside the haunted corridor with a slow continuous
 * forward-walking illusion, a single realistic eye watching briefly twice from
 * the left inner wall shadow, repeating footsteps + occasional whispers when
 * sound is enabled, and a manual "Reach the Room" button.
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
  const [isEyeVisible, setIsEyeVisible] = useState(false);
  const stageRef = useRef(null);
  const rafRef = useRef(null);
  const leaveTimerRef = useRef(null);

  // Cycle haunting whispers naturally while walking down the corridor
  useEffect(() => {
    const captionTimer = window.setInterval(() => {
      setWhisperIndex((prev) => (prev + 1) % CORRIDOR_WHISPERS.length);
    }, CAPTION_CYCLE_MS);

    // Quietly preload bedroom assets
    ['/images/room-404-wide.png', '/images/object-guestbook-closeup.jpg'].forEach(
      (src) => {
        const img = new Image();
        img.src = src;
      }
    );

    return () => window.clearInterval(captionTimer);
  }, []);

  // Reveal the single shadow eye exactly twice per corridor visit, then stop
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion || isLeaving) {
      setIsEyeVisible(false);
      return undefined;
    }

    const firstEndAt = EYE_FIRST_APPEAR_MS + EYE_VISIBLE_DURATION_MS;
    const secondStartAt = firstEndAt + EYE_SECOND_GAP_MS;
    const secondEndAt = secondStartAt + EYE_VISIBLE_DURATION_MS;

    const timers = [
      window.setTimeout(() => setIsEyeVisible(true), EYE_FIRST_APPEAR_MS),
      window.setTimeout(() => setIsEyeVisible(false), firstEndAt),
      window.setTimeout(() => setIsEyeVisible(true), secondStartAt),
      window.setTimeout(() => setIsEyeVisible(false), secondEndAt),
    ];

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [isLeaving]);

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
    setIsEyeVisible(false);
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

          {/* Single pair of muted cat-like eyes watching briefly from the left wall shadow */}
          <div
            className={`corridor-shadow-eye${
              isEyeVisible ? ' corridor-shadow-eye--visible' : ''
            }`}
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 68 20"
              className="corridor-shadow-eye__svg"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <radialGradient id="corridorCatIrisLeft" cx="52%" cy="48%" r="54%">
                  <stop offset="0%" stopColor="#c49a52" />
                  <stop offset="55%" stopColor="#946f32" />
                  <stop offset="100%" stopColor="#3d2a0f" />
                </radialGradient>
                <radialGradient id="corridorCatIrisRight" cx="48%" cy="48%" r="54%">
                  <stop offset="0%" stopColor="#c49a52" />
                  <stop offset="55%" stopColor="#946f32" />
                  <stop offset="100%" stopColor="#3d2a0f" />
                </radialGradient>
                <clipPath id="corridorCatLeft">
                  <path d="M3 8.2 C9.5 4.8, 19.5 6.4, 25.5 11.4 C19.2 14.2, 9.2 12.8, 3 8.2 Z" />
                </clipPath>
                <clipPath id="corridorCatRight">
                  <path d="M65 8.2 C58.5 4.8, 48.5 6.4, 42.5 11.4 C48.8 14.2, 58.8 12.8, 65 8.2 Z" />
                </clipPath>
              </defs>

              <g clipPath="url(#corridorCatLeft)">
                <rect x="2" y="4" width="25" height="12" fill="url(#corridorCatIrisLeft)" />
                <g className="corridor-shadow-eye__iris-group">
                  <ellipse cx="14.5" cy="9.6" rx="1.65" ry="4.4" fill="#070504" />
                  <circle
                    cx="15.7"
                    cy="8.1"
                    r="0.7"
                    fill="rgba(238, 214, 162, 0.45)"
                  />
                </g>
              </g>

              <g clipPath="url(#corridorCatRight)">
                <rect x="41" y="4" width="25" height="12" fill="url(#corridorCatIrisRight)" />
                <g className="corridor-shadow-eye__iris-group">
                  <ellipse cx="53.5" cy="9.6" rx="1.65" ry="4.4" fill="#070504" />
                  <circle
                    cx="54.7"
                    cy="8.1"
                    r="0.7"
                    fill="rgba(238, 214, 162, 0.45)"
                  />
                </g>
              </g>
            </svg>
          </div>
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
