import { useEffect, useState } from 'react';
import { OrnateButton } from '../OrnateButton';
import './DoorEndingPanel.css';

const DUST_MOTES = [
  { id: 'd1', x: '43%', y: '34%', size: '3px', delay: '0s', duration: '7.5s' },
  { id: 'd2', x: '47%', y: '52%', size: '2px', delay: '1.1s', duration: '8.4s' },
  { id: 'd3', x: '51%', y: '28%', size: '4px', delay: '2.4s', duration: '9.2s' },
  { id: 'd4', x: '40%', y: '66%', size: '2.5px', delay: '0.6s', duration: '8.8s' },
  { id: 'd5', x: '54%', y: '60%', size: '3px', delay: '3.2s', duration: '7.8s' },
  { id: 'd6', x: '45%', y: '74%', size: '2px', delay: '1.8s', duration: '9.6s' },
  { id: 'd7', x: '49%', y: '41%', size: '3.5px', delay: '4.1s', duration: '8.1s' },
  { id: 'd8', x: '37%', y: '49%', size: '2px', delay: '2.9s', duration: '10.2s' },
  { id: 'd9', x: '56%', y: '39%', size: '2.5px', delay: '0.4s', duration: '8.9s' },
  { id: 'd10', x: '44%', y: '62%', size: '3px', delay: '3.7s', duration: '7.2s' },
  { id: 'd11', x: '52%', y: '71%', size: '2px', delay: '1.5s', duration: '9.4s' },
  { id: 'd12', x: '48%', y: '22%', size: '2.5px', delay: '2.1s', duration: '8.6s' },
];

/**
 * DoorEndingPanel
 * Full-screen photorealistic cinematic Room 404 exit sequence.
 * Transitions from the closed antique exit door closeup -> metallic unlock SFX ->
 * wooden creak SFX -> open glowing doorway with volumetric golden-white light,
 * floating dust motes, directly overlaid serif dialogue, and bottom-centre choices.
 */
export function DoorEndingPanel({
  isExitingToLight,
  onPlayDoorUnlock,
  onPlayDoorCreak,
  onGoHome,
  onReturnToRoom,
}) {
  const [isDoorOpen, setIsDoorOpen] = useState(false);
  const [showFirstLine, setShowFirstLine] = useState(false);
  const [showSecondLine, setShowSecondLine] = useState(false);
  const [showChoices, setShowChoices] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const unlockDelay = prefersReducedMotion ? 160 : 420;
    const openDelay = prefersReducedMotion ? 520 : 1450;
    const firstLineDelay = prefersReducedMotion ? 850 : 2700;
    const secondLineDelay = prefersReducedMotion ? 1150 : 3850;
    const choicesDelay = prefersReducedMotion ? 1400 : 4550;

    const timers = [
      window.setTimeout(() => {
        onPlayDoorUnlock?.();
      }, unlockDelay),
      window.setTimeout(() => {
        onPlayDoorCreak?.();
        setIsDoorOpen(true);
      }, openDelay),
      window.setTimeout(() => {
        setShowFirstLine(true);
      }, firstLineDelay),
      window.setTimeout(() => {
        setShowSecondLine(true);
      }, secondLineDelay),
      window.setTimeout(() => {
        setShowChoices(true);
      }, choicesDelay),
    ];

    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
    };
  }, [onPlayDoorCreak, onPlayDoorUnlock]);

  const handleGoHomeClick = () => {
    if (!showChoices || isExitingToLight) return;
    onGoHome();
  };

  const handleReturnClick = () => {
    if (!showChoices || isExitingToLight) return;
    onReturnToRoom();
  };

  return (
    <section
      className={`door-cinematic${isDoorOpen ? ' door-cinematic--open' : ''}${
        isExitingToLight ? ' door-cinematic--entering-light' : ''
      }`}
      aria-label="Room 404 Open Exit Doorway"
    >
      <div className="door-cinematic__camera" aria-hidden="true">
        <img
          src="/images/door-closeup-closed.jpg"
          alt=""
          className="door-cinematic__img door-cinematic__img--closed"
          draggable="false"
        />
        <img
          src="/images/door-open-light.jpg"
          alt=""
          className="door-cinematic__img door-cinematic__img--open"
          draggable="false"
        />

        <div className="door-cinematic__volumetric" />

        <div className="door-cinematic__dust">
          {DUST_MOTES.map((mote) => (
            <span
              key={mote.id}
              className="door-cinematic__mote"
              style={{
                '--mote-x': mote.x,
                '--mote-y': mote.y,
                '--mote-size': mote.size,
                '--mote-delay': mote.delay,
                '--mote-duration': mote.duration,
              }}
            />
          ))}
        </div>

        <div className="door-cinematic__vignette" />
      </div>

      <div className="door-cinematic__overlay">
        <div
          className={`door-cinematic__narrative${
            isExitingToLight ? ' door-cinematic__narrative--hidden' : ''
          }`}
          aria-live="polite"
        >
          <p
            className={`door-cinematic__line door-cinematic__line--primary${
              showFirstLine ? ' door-cinematic__line--visible' : ''
            }`}
          >
            You found what the others couldn&apos;t.
          </p>
          <p
            className={`door-cinematic__line door-cinematic__line--question${
              showSecondLine ? ' door-cinematic__line--visible' : ''
            }`}
          >
            Did you want to go home?
          </p>
        </div>

        <div
          className={`door-cinematic__actions${
            showChoices && !isExitingToLight
              ? ' door-cinematic__actions--visible'
              : ''
          }`}
        >
          <OrnateButton
            onClick={handleGoHomeClick}
            ariaLabel="Go Home"
            disabled={!showChoices || isExitingToLight}
            className="door-ending__btn"
          >
            GO HOME
          </OrnateButton>
          <button
            type="button"
            className="door-ending__stay-btn"
            onClick={handleReturnClick}
            disabled={!showChoices || isExitingToLight}
          >
            RETURN TO THE ROOM
          </button>
        </div>
      </div>
    </section>
  );
}
