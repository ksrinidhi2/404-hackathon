import { useEffect, useRef, useState } from 'react';
import './ClockPanel.css';

/**
 * ClockPanel
 * Full-screen close-up pushing into the antique mahogany wall clock in Room 404.
 * Hands sit at 4:04 until key restoration (or 4:05 ticking once clockRestored=true).
 * Selecting 4:04 or 4:06 shakes and strains the hands, plays distorted ticking,
 * abruptly stops all sound, and triggers the bedroom blackout.
 */
export function ClockPanel({
  mirrorClueDiscovered,
  clockActivated,
  clockRestored = false,
  onPlayClockError,
  onPlayDistortedTick,
  onTriggerBlackout,
  onClose,
}) {
  const [statusMessage, setStatusMessage] = useState('');
  const [isTriggering, setIsTriggering] = useState(false);
  const returnRef = useRef(null);
  const blackoutTimerRef = useRef(null);
  const cutoffTimerRef = useRef(null);

  useEffect(() => {
    returnRef.current?.focus();
    return () => {
      if (blackoutTimerRef.current !== null) {
        window.clearTimeout(blackoutTimerRef.current);
      }
      if (cutoffTimerRef.current !== null) {
        window.clearTimeout(cutoffTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isTriggering) {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTriggering, onClose]);

  const handleSelectTime = () => {
    if (isTriggering || clockActivated || clockRestored) return;

    setIsTriggering(true);
    setStatusMessage('Time does not obey you here.');
    onPlayDistortedTick?.();

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    cutoffTimerRef.current = window.setTimeout(() => {
      onPlayClockError?.();
    }, prefersReducedMotion ? 200 : 1220);

    blackoutTimerRef.current = window.setTimeout(
      () => {
        onTriggerBlackout();
      },
      prefersReducedMotion ? 600 : 1950
    );
  };

  const displayTime = clockRestored ? '04 : 05' : '04 : 04';
  const minuteAngle = clockRestored ? 30 : 24;
  const hourAngle = clockRestored ? 122.5 : 122;

  return (
    <section
      className="scene-closeup clock-scene"
      role="dialog"
      aria-modal="true"
      aria-label="Antique Mahogany Wall Clock"
    >
      <div className="scene-closeup__bg" aria-hidden="true">
        <img
          src="/images/bedroom.jpg"
          alt=""
          className="scene-closeup__photo clock-scene__photo"
          draggable="false"
        />
        <div className="scene-closeup__vignette" />
      </div>

      <div className="scene-closeup__stage clock-scene__stage">
        <div className="clock-cabinet">
          <div
            className={`clock-face${isTriggering ? ' clock-face--shudder' : ''}`}
            aria-label={`Antique clock showing ${clockRestored ? '4:05' : '4:04'}`}
          >
            <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
              <circle
                cx="100"
                cy="100"
                r="92"
                fill="#19130f"
                stroke="#c9a66b"
                strokeWidth="4"
              />
              <circle
                cx="100"
                cy="100"
                r="82"
                fill="#ece1cc"
                stroke="#7b5c30"
                strokeWidth="2"
              />

              {Array.from({ length: 60 }, (_, idx) => {
                const angle = idx * 6;
                const isHour = idx % 5 === 0;
                return (
                  <line
                    key={idx}
                    x1="100"
                    y1={isHour ? '22' : '24'}
                    x2="100"
                    y2={isHour ? '31' : '28'}
                    stroke={idx === 4 ? '#7a121e' : '#2b1b12'}
                    strokeWidth={isHour ? '2.2' : '1'}
                    transform={`rotate(${angle} 100 100)`}
                  />
                );
              })}

              {[
                ['XII', 100, 44],
                ['I', 131, 51],
                ['II', 152, 72],
                ['III', 160, 105],
                ['IV', 150, 136],
                ['V', 129, 157],
                ['VI', 100, 165],
                ['VII', 71, 157],
                ['VIII', 50, 136],
                ['IX', 40, 105],
                ['X', 50, 72],
                ['XI', 71, 51],
              ].map(([label, x, y]) => (
                <text
                  key={label}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontFamily="Georgia, serif"
                  fontSize="12"
                  fontWeight="700"
                  fill={label === 'IV' ? '#6d121d' : '#24160e'}
                >
                  {label}
                </text>
              ))}

              {/* Hour hand */}
              <line
                className="clock-hand-hour"
                x1="100"
                y1="106"
                x2="100"
                y2="54"
                stroke="#1f140d"
                strokeWidth="4.6"
                strokeLinecap="round"
                transform={`rotate(${hourAngle} 100 100)`}
              />

              {/* Minute hand (lunges toward 4:05 when straining, then snaps back) */}
              <g
                className={
                  isTriggering ? 'clock-minute-struggle' : undefined
                }
              >
                <line
                  x1="100"
                  y1="108"
                  x2="100"
                  y2="34"
                  stroke="#2a1a10"
                  strokeWidth="3"
                  strokeLinecap="round"
                  transform={`rotate(${minuteAngle} 100 100)`}
                />
              </g>

              <circle cx="100" cy="100" r="5" fill="#8b6d3f" stroke="#24160e" />
            </svg>
          </div>

          <div
            className={`clock-pendulum-housing${
              clockRestored ? ' clock-pendulum-housing--running' : ''
            }`}
            aria-hidden="true"
          >
            <div className="clock-pendulum-swing">
              <span className="clock-pendulum-rod" />
              <span className="clock-pendulum-bob" />
            </div>
          </div>
        </div>

        <p className="clock-readout">{displayTime}</p>

        {clockRestored ? (
          <p className="closeup-caption">
            The escapement ticks softly once more. Time remembers where it belongs.
          </p>
        ) : !mirrorClueDiscovered ? (
          <p className="closeup-caption">
            The brass hands stand frozen at 4:04. Look closer elsewhere before
            disturbing the clock.
          </p>
        ) : clockActivated ? (
          <p className="closeup-caption">
            Time does not obey you here. The hands remain locked at 4:04.
          </p>
        ) : (
          <div className="clock-puzzle">
            <p className="closeup-caption">
              Time stopped on the day she tried to leave.
              <br />
              Move me one minute forward. Give this room a future.
            </p>

            {statusMessage ? (
              <p className="clock-error-msg" role="alert">
                {statusMessage}
              </p>
            ) : (
              <div className="clock-choices">
                <button
                  type="button"
                  className="clock-choice-btn"
                  onClick={handleSelectTime}
                >
                  4:04
                </button>
                <button
                  type="button"
                  className="clock-choice-btn"
                  onClick={handleSelectTime}
                >
                  4:06
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {!isTriggering && (
        <button
          ref={returnRef}
          type="button"
          className="closeup-return-btn"
          onClick={onClose}
        >
          ← Return to Room
        </button>
      )}
    </section>
  );
}
