import { useEffect, useRef } from 'react';
import './InteractionPanel.css';

/**
 * InteractionPanel
 * Full-screen spatial camera focus for observing the Victorian oil portrait
 * in Room 404 without a generic rectangular popup modal.
 */
export function InteractionPanel({ hotspot, progress, onClose }) {
  const returnRef = useRef(null);

  useEffect(() => {
    if (!hotspot) return undefined;

    returnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hotspot, onClose]);

  if (!hotspot) return null;

  const isRestored = Boolean(progress?.clockRestored);

  return (
    <section
      className="scene-closeup portrait-scene"
      role="dialog"
      aria-modal="true"
      aria-label="Framed Oil Portrait"
      data-object-id={hotspot.id}
    >
      <div className="scene-closeup__bg" aria-hidden="true">
        <img
          src="/images/bedroom.jpg"
          alt=""
          className="scene-closeup__photo portrait-scene__photo"
          draggable="false"
        />
        <div className="scene-closeup__vignette" />
      </div>

      <div className="scene-closeup__stage portrait-scene__stage">
        <p className="closeup-caption portrait-scene__whisper">
          {isRestored
            ? 'The painted gaze now rests still inside its gilded frame, no longer tracking your steps.'
            : 'Through darkened oils and candlelight, the painted eyes seem quietly aware of where you stand.'}
        </p>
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
