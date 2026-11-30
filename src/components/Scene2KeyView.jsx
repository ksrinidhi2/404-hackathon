import { useEffect, useRef, useState } from 'react';
import { CandlelightLayer } from './CandlelightLayer';
import { DialogueBox } from './DialogueBox';
import { OrnateButton } from './OrnateButton';

/**
 * Scene2KeyView (Scene 2C — Accept the Key)
 * Displays the mysterious hand offering the Room 404 key with a right-side
 * ornate panel prompting "Accept Room 404?".
 */
export function Scene2KeyView({
  onAcceptKey,
  onFinishScene2,
  isTransitioning = false,
}) {
  const [hasAccepted, setHasAccepted] = useState(false);
  const finishTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current);
      }
    };
  }, []);

  const handleAccept = () => {
    if (hasAccepted || isTransitioning) return;

    setHasAccepted(true);
    onAcceptKey();

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const lingerMs = prefersReducedMotion ? 700 : 1850;

    finishTimerRef.current = window.setTimeout(() => {
      onFinishScene2();
    }, lingerMs);
  };

  return (
    <div className="scene2-subscene scene2-key">
      <div className="scene2-bg-layer" aria-hidden="true">
        <picture>
          <source
            srcSet="/images/room-key-mobile.png"
            media="(max-width: 768px) and (orientation: portrait)"
          />
          <img
            src="/images/room-key-hand.jpg"
            alt=""
            className="scene2-bg-image scene2-key__image"
            draggable="false"
          />
        </picture>
        <div className="scene2-vignette" />
      </div>

      <CandlelightLayer variant="key" />

      <main
        className="scene2-panel-stage"
        aria-label="Accept Room 404 Key"
      >
        <DialogueBox className="scene2-key__box">
          {!hasAccepted ? (
            <div className="scene2-key__prompt">
              <h2 className="scene2-key__heading">Accept Room 404?</h2>
              <OrnateButton
                onClick={handleAccept}
                disabled={isTransitioning}
                ariaLabel="Accept Room 404"
                className="scene2-key__accept-btn"
              >
                Accept
              </OrnateButton>
            </div>
          ) : (
            <div className="scene2-key__accepted" aria-live="polite">
              <p className="scene2-key__stay-text">
                Keep it close. You won&apos;t be needing the way back.
              </p>
            </div>
          )}
        </DialogueBox>
      </main>
    </div>
  );
}
