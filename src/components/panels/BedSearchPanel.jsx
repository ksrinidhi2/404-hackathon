import { useCallback, useEffect, useRef, useState } from 'react';
import './BedSearchPanel.css';

// Desktop/landscape coordinate space (image 1376×768)
const BOX_POS_DESKTOP = { x: 72.5, y: 62.5 };
// Mobile-portrait coordinate space (image 941×1672 — wooden box ~x:51%, y:57%)
const BOX_POS_MOBILE = { x: 51, y: 57 };

const ILLUMINATE_RADIUS_PCT = 18;

const UNDERBED_DUST = [
  { id: 1, x: '22%', y: '34%', s: '2px', d: '7s' },
  { id: 2, x: '44%', y: '66%', s: '2.5px', d: '8.5s' },
  { id: 3, x: '62%', y: '44%', s: '2px', d: '6.8s' },
  { id: 4, x: '78%', y: '48%', s: '3px', d: '9.2s' },
  { id: 5, x: '35%', y: '78%', s: '2px', d: '7.6s' },
];

function useMobilePortrait() {
  const mq =
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 768px) and (orientation: portrait)')
      : null;
  const [isMobilePortrait, setIsMobilePortrait] = useState(
    () => mq?.matches ?? false
  );
  useEffect(() => {
    if (!mq) return;
    const handler = (e) => setIsMobilePortrait(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return isMobilePortrait;
}

/**
 * BedSearchPanel
 * Continuous cinematic under-bed sequence:
 * Stage 2 (crouch): bedside bending perspective (/images/bedside-crouch.jpg)
 * Stage 3/4 (underbed): photorealistic under-bed close-up (/images/object-underbed-closeup.jpg)
 * where image, flashlight beam, and wooden box hitbox share the exact coordinate system.
 * On mobile portrait, uses /images/underbed-mobile.png (941×1672).
 */
export function BedSearchPanel({
  telephoneTransmissionReceived,
  onDiscoverBox,
  onBeginReverseReturn,
  onClose,
}) {
  const isMobilePortrait = useMobilePortrait();
  const BOX_POS = isMobilePortrait ? BOX_POS_MOBILE : BOX_POS_DESKTOP;

  // 'crouch' -> 'underbed' -> 'reversing'
  const [viewStage, setViewStage] = useState('crouch');
  const [beamPos, setBeamPos] = useState({ x: 64, y: 58 });
  const [hasIlluminatedBox, setHasIlluminatedBox] = useState(false);

  const stageRef = useRef(null);
  const returnRef = useRef(null);
  const stageTimerRef = useRef(null);
  const reverseTimerRef = useRef(null);

  // Advance crouch -> underbed smoothly (~0.98s crouch motion after initial bed zoom)
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    stageTimerRef.current = window.setTimeout(
      () => {
        setViewStage('underbed');
      },
      prefersReducedMotion ? 160 : 980
    );

    return () => {
      if (stageTimerRef.current !== null) {
        window.clearTimeout(stageTimerRef.current);
      }
      if (reverseTimerRef.current !== null) {
        window.clearTimeout(reverseTimerRef.current);
      }
    };
  }, []);

  const triggerSmoothClose = useCallback(() => {
    if (viewStage === 'reversing') return;
    setViewStage('reversing');
    onBeginReverseReturn?.();

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    reverseTimerRef.current = window.setTimeout(
      () => {
        onClose();
      },
      prefersReducedMotion ? 140 : 460
    );
  }, [onBeginReverseReturn, onClose, viewStage]);

  useEffect(() => {
    returnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        triggerSmoothClose();
        return;
      }

      if (viewStage !== 'underbed' || !telephoneTransmissionReceived) return;

      const step = 6;
      if (
        ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)
      ) {
        event.preventDefault();
        setBeamPos((prev) => {
          const next = {
            x:
              event.key === 'ArrowLeft'
                ? Math.max(4, prev.x - step)
                : event.key === 'ArrowRight'
                  ? Math.min(96, prev.x + step)
                  : prev.x,
            y:
              event.key === 'ArrowUp'
                ? Math.max(6, prev.y - step)
                : event.key === 'ArrowDown'
                  ? Math.min(94, prev.y + step)
                  : prev.y,
          };
          if (Math.hypot(next.x - BOX_POS.x, next.y - BOX_POS.y) <= ILLUMINATE_RADIUS_PCT) {
            setHasIlluminatedBox(true);
          }
          return next;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [BOX_POS, telephoneTransmissionReceived, triggerSmoothClose, viewStage]);

  const checkIllumination = useCallback((xPct, yPct) => {
    const dist = Math.hypot(xPct - BOX_POS.x, yPct - BOX_POS.y);
    if (dist <= ILLUMINATE_RADIUS_PCT) {
      setHasIlluminatedBox(true);
    }
  }, [BOX_POS]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateBeamFromClient = useCallback(
    (clientX, clientY) => {
      if (viewStage !== 'underbed') return;
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return;

      const xPct = Math.max(
        2,
        Math.min(98, ((clientX - rect.left) / rect.width) * 100)
      );
      const yPct = Math.max(
        2,
        Math.min(98, ((clientY - rect.top) / rect.height) * 100)
      );

      setBeamPos({ x: xPct, y: yPct });
      checkIllumination(xPct, yPct);
    },
    [checkIllumination, viewStage]
  );

  const handleKeyboardSweep = () => {
    setBeamPos({ x: BOX_POS.x, y: BOX_POS.y });
    setHasIlluminatedBox(true);
  };

  const handleBoxClick = (event) => {
    if (hasIlluminatedBox) {
      onDiscoverBox();
      return;
    }

    const rect = stageRef.current?.getBoundingClientRect();
    if (
      rect &&
      rect.width > 0 &&
      rect.height > 0 &&
      event.clientX > 0 &&
      event.clientY > 0
    ) {
      const xPct = ((event.clientX - rect.left) / rect.width) * 100;
      const yPct = ((event.clientY - rect.top) / rect.height) * 100;
      if (Math.hypot(xPct - BOX_POS.x, yPct - BOX_POS.y) <= ILLUMINATE_RADIUS_PCT) {
        setBeamPos({ x: xPct, y: yPct });
        setHasIlluminatedBox(true);
        onDiscoverBox();
      }
    }
  };

  return (
    <section
      className={`scene-closeup bed-search-scene bed-search-scene--${viewStage}`}
      role="dialog"
      aria-modal="true"
      aria-label="Crouching Beneath the Four-Poster Bed"
    >
      {/* Stage 2: Downward crouching camera perspective beside crimson blanket & floorboards */}
      <div className="bed-crouch-layer" aria-hidden="true">
        <img
          src="/images/bedside-crouch.jpg"
          alt=""
          className="bed-crouch-layer__img"
          draggable="false"
        />
        <div className="bed-crouch-layer__vignette" />
      </div>

      {/* Stage 3/4: Photorealistic under-bed view & full-screen flashlight arena */}
      <div
        className="underbed-fullscreen"
        onPointerMove={(e) => updateBeamFromClient(e.clientX, e.clientY)}
        onPointerDown={(e) => updateBeamFromClient(e.clientX, e.clientY)}
        onTouchMove={(e) => {
          if (e.touches[0]) {
            updateBeamFromClient(e.touches[0].clientX, e.touches[0].clientY);
          }
        }}
      >
        <div
          ref={stageRef}
          className={`underbed-stage${isMobilePortrait ? ' underbed-stage--mobile' : ''}`}
          style={{
            '--beam-x': `${beamPos.x}%`,
            '--beam-y': `${beamPos.y}%`,
          }}
        >
          <picture>
            <source
              srcSet="/images/underbed-mobile.png"
              media="(max-width: 768px) and (orientation: portrait)"
            />
            <img
              src="/images/object-underbed-closeup.jpg"
              alt="Dark hardwood floor and burgundy bed overhang beneath the four-poster bed"
              className="underbed-fullscreen__photo"
              draggable="false"
            />
          </picture>

          <div className="underbed-arena__dust" aria-hidden="true">
            {UNDERBED_DUST.map((m) => (
              <span
                key={m.id}
                className="underbed-arena__mote"
                style={{
                  left: m.x,
                  top: m.y,
                  width: m.s,
                  height: m.s,
                  animationDuration: m.d,
                }}
              />
            ))}
          </div>

          {/* Interactive wooden box region locked directly over the mahogany box in photo */}
          {telephoneTransmissionReceived && viewStage === 'underbed' && (
            <button
              type="button"
              className={`underbed-box-hotspot${
                isMobilePortrait ? ' underbed-box-hotspot--mobile-portrait' : ''
              }${hasIlluminatedBox ? ' underbed-box-hotspot--found' : ''}`}
              onClick={handleBoxClick}
              aria-label="Retrieve hidden locked wooden box"
            >
              <span className="underbed-box-hotspot__reticle" aria-hidden="true">
                <span className="underbed-box-hotspot__reticle-outer" />
                <span className="underbed-box-hotspot__reticle-ring" />
                <span className="underbed-box-hotspot__reticle-dot" />
              </span>
              <span className="underbed-box-hotspot__label">
                Inspect wooden box
              </span>
            </button>
          )}

          <div className="underbed-arena__darkness" aria-hidden="true" />
        </div>
      </div>

      {/* Subtle floating captions & accessible action controls */}
      {viewStage === 'underbed' && (
        <div className="bed-search-hud">
          {!telephoneTransmissionReceived ? (
            <p className="closeup-caption">
              Cold floorboards stretch into shadow beneath the crimson bedcover.
              Only dust shifts in the beam.
            </p>
          ) : (
            <>
              <p className="closeup-caption">
                {hasIlluminatedBox
                  ? 'A tarnished brass lock catches your light...'
                  : 'Something lies hidden beneath the bed. Sweep your light across the floorboards...'}
              </p>

              <button
                type="button"
                className="puzzle-secondary-btn"
                onClick={handleKeyboardSweep}
              >
                Shine Light on Shadows (Accessible)
              </button>
            </>
          )}
        </div>
      )}

      <button
        ref={returnRef}
        type="button"
        className="closeup-return-btn"
        onClick={triggerSmoothClose}
      >
        ← Return to Room
      </button>
    </section>
  );
}
