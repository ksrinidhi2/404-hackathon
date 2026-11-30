import { useEffect, useRef, useState } from 'react';
import './TelephonePanel.css';

const TRANSMISSION_SCRIPT = [
  { atMs: 300, text: 'Hello? Can you hear me?', staticLevel: 0 },
  { atMs: 2100, text: "You're in Room 404, aren't you?", staticLevel: 0 },
  { atMs: 4200, text: "Listen. This isn't an ordinary hotel.", staticLevel: 1 },
  { atMs: 6500, text: 'The key he gave you is useless.', staticLevel: 1 },
  { atMs: 8800, text: 'I left something for the next guest.', staticLevel: 2 },
  {
    atMs: 11200,
    text: "It's hidden where the moon never reaches.",
    staticLevel: 2,
  },
  {
    atMs: 13600,
    text: 'Look beneath the... be... beeee... ddd...',
    staticLevel: 3,
  },
];

const TRANSMISSION_END_MS = 16100;

const FINAL_CALL_SCRIPT = [
  { atMs: 350, text: 'You did it.' },
  { atMs: 2200, text: 'I can hear the clock again.' },
  { atMs: 4400, text: 'Thank you.' },
  { atMs: 6300, text: 'Now go. Before the hotel remembers you.' },
];

const FINAL_CALL_END_MS = 8600;

/**
 * TelephonePanel
 * Full-screen close-up pushing into the antique rotary telephone in Room 404.
 * Animates lifting the brass handset when answered, plays Evelyn's interrupted
 * blackout call with rising static -> SIGNAL LOST, and later Evelyn's optional
 * post-restoration final call.
 */
export function TelephonePanel({
  isBlackoutActive,
  transmissionReceived,
  isFinalCallActive = false,
  finalCallAnswered = false,
  onPlayTransmission,
  onStopTransmission,
  onStartStatic,
  onStopStatic,
  onCompleteTransmission,
  onCompleteFinalCall,
  onClose,
}) {
  const isFinalMode =
    isFinalCallActive || (finalCallAnswered && transmissionReceived && !isBlackoutActive);

  const [revealedCount, setRevealedCount] = useState(() =>
    isFinalMode
      ? finalCallAnswered
        ? FINAL_CALL_SCRIPT.length
        : 0
      : transmissionReceived
        ? TRANSMISSION_SCRIPT.length
        : 0
  );
  const [isLost, setIsLost] = useState(
    () => Boolean(transmissionReceived && !isBlackoutActive && !isFinalMode)
  );
  const [finalDone, setFinalDone] = useState(() => Boolean(finalCallAnswered));
  const [handsetLifted, setHandsetLifted] = useState(() =>
    Boolean(isBlackoutActive || isFinalCallActive || transmissionReceived)
  );

  const returnRef = useRef(null);
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && (!isBlackoutActive || isLost)) {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBlackoutActive, isLost, onClose]);

  useEffect(() => {
    returnRef.current?.focus();

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (isFinalCallActive && !finalCallAnswered) {
      setHandsetLifted(true);
      onPlayTransmission?.();

      if (prefersReducedMotion) {
        setRevealedCount(FINAL_CALL_SCRIPT.length);
        const t = window.setTimeout(() => {
          setFinalDone(true);
          onCompleteFinalCall?.();
        }, 1200);
        timersRef.current.push(t);
      } else {
        FINAL_CALL_SCRIPT.forEach((line, index) => {
          const id = window.setTimeout(() => {
            setRevealedCount(index + 1);
          }, line.atMs);
          timersRef.current.push(id);
        });

        const endTimer = window.setTimeout(() => {
          setFinalDone(true);
          onCompleteFinalCall?.();
        }, FINAL_CALL_END_MS);
        timersRef.current.push(endTimer);
      }
    } else if (isBlackoutActive && !transmissionReceived) {
      setHandsetLifted(true);
      onPlayTransmission?.();
      onStartStatic?.();

      if (prefersReducedMotion) {
        setRevealedCount(TRANSMISSION_SCRIPT.length);
        const endTimer = window.setTimeout(() => {
          onStopStatic?.();
          setIsLost(true);
          onCompleteTransmission?.();
        }, 1600);
        timersRef.current.push(endTimer);
      } else {
        TRANSMISSION_SCRIPT.forEach((line, index) => {
          const id = window.setTimeout(() => {
            setRevealedCount(index + 1);
          }, line.atMs);
          timersRef.current.push(id);
        });

        const endTimer = window.setTimeout(() => {
          onStopStatic?.();
          setIsLost(true);
          onCompleteTransmission?.();
        }, TRANSMISSION_END_MS);
        timersRef.current.push(endTimer);
      }
    }

    return () => {
      clearTimers();
      onStopTransmission?.();
      onStopStatic?.();
    };
  }, [
    finalCallAnswered,
    isBlackoutActive,
    isFinalCallActive,
    onCompleteFinalCall,
    onCompleteTransmission,
    onPlayTransmission,
    onStartStatic,
    onStopStatic,
    onStopTransmission,
    transmissionReceived,
  ]);

  const handleFinishEarly = () => {
    clearTimers();
    onStopTransmission?.();
    onStopStatic?.();
    if (isFinalCallActive && !finalCallAnswered) {
      setRevealedCount(FINAL_CALL_SCRIPT.length);
      setFinalDone(true);
      onCompleteFinalCall?.();
    } else {
      setRevealedCount(TRANSMISSION_SCRIPT.length);
      setIsLost(true);
      if (!transmissionReceived) {
        onCompleteTransmission?.();
      }
    }
  };

  const activeScript = isFinalMode ? FINAL_CALL_SCRIPT : TRANSMISSION_SCRIPT;
  const activeStatic =
    !isFinalMode && revealedCount > 0
      ? TRANSMISSION_SCRIPT[revealedCount - 1]?.staticLevel ?? 0
      : 0;

  return (
    <section
      className={`scene-closeup telephone-scene telephone-scene--static-${activeStatic}${
        handsetLifted ? ' telephone-scene--lifted' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Antique Rotary Telephone Receiver"
    >
      <div className="scene-closeup__bg" aria-hidden="true">
        <img
          src="/images/bedroom.jpg"
          alt=""
          className="scene-closeup__photo telephone-scene__photo"
          draggable="false"
        />
        <div className="scene-closeup__vignette" />
      </div>

      <div className="scene-closeup__stage telephone-scene__stage">
        {!isBlackoutActive && !transmissionReceived && !isFinalMode ? (
          <p className="closeup-caption">
            The rotary receiver stays cold and silent. Only static lingers inside.
          </p>
        ) : (
          <div className="telephone-subtitles" aria-live="polite">
            <div className="telephone-subtitles__lines">
              {activeScript.slice(0, revealedCount).map((line, index) => (
                <p
                  key={line.text}
                  className={`telephone-subtitles__line${
                    index === revealedCount - 1
                      ? ' telephone-subtitles__line--active'
                      : ''
                  }`}
                >
                  &ldquo;{line.text}&rdquo;
                </p>
              ))}
            </div>

            {!isFinalMode && !isLost && (
              <div className="telephone-controls">
                <p className="telephone-listening">
                  {activeStatic >= 2
                    ? 'Static overwhelms the line...'
                    : 'Listening to the receiver...'}
                </p>
                <button
                  type="button"
                  className="puzzle-secondary-btn"
                  onClick={handleFinishEarly}
                >
                  Skip Call
                </button>
              </div>
            )}

            {isFinalMode && !finalDone && (
              <div className="telephone-controls">
                <button
                  type="button"
                  className="puzzle-secondary-btn"
                  onClick={handleFinishEarly}
                >
                  Continue
                </button>
              </div>
            )}

            {!isFinalMode && isLost && (
              <p className="telephone-lost-banner" role="status">
                SIGNAL LOST
              </p>
            )}

            {isFinalMode && finalDone && (
              <p className="closeup-caption">
                The receiver goes quietly silent. The exit waits for you.
              </p>
            )}
          </div>
        )}
      </div>

      {(!isBlackoutActive || isLost) && (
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
