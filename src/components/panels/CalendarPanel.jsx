import { useEffect, useRef } from 'react';
import './CalendarPanel.css';

const APRIL_CELLS = [
  null, null, 1, 2, 3, 4, 5,
  6, 7, 8, 9, 10, 11, 12,
  13, 14, 15, 16, 17, 18, 19,
  20, 21, 22, 23, 24, 25, 26,
  27, 28, 29, 30, null, null, null,
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * CalendarPanel
 * Spatial close-up onto the yellowed APRIL parchment hanging on the emerald
 * paneling, with day 4 circled in faded burgundy ink and subtle paper flutter.
 */
export function CalendarPanel({ onDiscoverCode, onClose }) {
  const returnRef = useRef(null);

  useEffect(() => {
    returnRef.current?.focus();
    onDiscoverCode();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onDiscoverCode]);

  return (
    <section
      className="scene-closeup calendar-scene"
      role="dialog"
      aria-modal="true"
      aria-label="April Wall Calendar"
    >
      <div className="scene-closeup__bg" aria-hidden="true">
        <img
          src="/images/bedroom.jpg"
          alt=""
          className="scene-closeup__photo calendar-scene__photo"
          draggable="false"
        />
        <div className="scene-closeup__vignette" />
      </div>

      <div className="scene-closeup__stage calendar-scene__stage">
        <div className="april-parchment">
          <span className="april-parchment__pin" aria-hidden="true" />
          <div className="april-parchment__month">APRIL</div>
          <div className="april-parchment__weekdays">
            {WEEKDAYS.map((wd) => (
              <span key={wd}>{wd}</span>
            ))}
          </div>
          <div className="april-parchment__grid">
            {APRIL_CELLS.map((day, index) => (
              <div
                key={index}
                className={`april-parchment__cell${
                  day === 4 ? ' april-parchment__cell--circled' : ''
                }`}
              >
                {day ?? ''}
              </div>
            ))}
          </div>
          <p className="april-parchment__note">
            &ldquo;The day everything stopped.&rdquo;
          </p>
        </div>
      </div>

      <button
        ref={returnRef}
        type="button"
        className="closeup-return-btn"
        onClick={onClose}
      >
        ← Return to Room
      </button>
    </section>
  );
}
