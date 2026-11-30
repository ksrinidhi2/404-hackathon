import { useCallback, useEffect, useRef, useState } from 'react';
import { CandlelightLayer } from './CandlelightLayer';
import { DialogueBox } from './DialogueBox';
import { useTypewriter } from '../hooks/useTypewriter';

const DIALOGUE_LINES = [
  "Ah... you're finally awake.",
  'Another lost page. Another lost guest.',
  'Welcome to Hotel 404.',
  'Would you like a room?',
  'I knew you would.',
];

/**
 * Scene2DialogueView (Scene 2B — Receptionist Dialogue)
 * Adds living receptionist presence (gentle breathing, subtle cursor parallax,
 * warm/cool lighting shift, and natural pauses) paired with the antique
 * right-side dialogue sequence leading into Scene 2C.
 */
export function Scene2DialogueView({
  onPlayTypeTick,
  onCompleteDialogue,
  isTransitioning = false,
}) {
  const [step, setStep] = useState(0);
  const [hasSkippedToFinal, setHasSkippedToFinal] = useState(false);
  const currentLine = DIALOGUE_LINES[step] ?? '';
  const isShowingFinalImmediate = hasSkippedToFinal && step === 3;
  const containerRef = useRef(null);
  const rafRef = useRef(null);

  const { displayedText, isComplete, revealAll } = useTypewriter(
    isShowingFinalImmediate ? '' : currentLine,
    {
      speedMs: 32,
      startDelayMs: step === 0 ? 450 : 240,
      onTick: isShowingFinalImmediate ? undefined : onPlayTypeTick,
    }
  );

  const shownText = isShowingFinalImmediate ? currentLine : displayedText;
  const lineComplete = isShowingFinalImmediate || isComplete;

  // Preload upcoming corridor & bedroom assets silently
  useEffect(() => {
    ['/images/corridor.jpg', '/images/room-404-door.jpg'].forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  // Automatically transition to Scene 2C shortly after "I knew you would."
  useEffect(() => {
    if (step !== 4 || !isComplete) return undefined;

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const holdMs = prefersReducedMotion ? 900 : 1650;

    const timer = window.setTimeout(() => {
      onCompleteDialogue();
    }, holdMs);

    return () => window.clearTimeout(timer);
  }, [step, isComplete, onCompleteDialogue]);

  const handlePointerMove = useCallback((event) => {
    const el = containerRef.current;
    if (!el) return;
    const { clientX, clientY } = event;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = window.requestAnimationFrame(() => {
      const nx = (clientX / window.innerWidth) * 2 - 1;
      const ny = (clientY / window.innerHeight) * 2 - 1;
      el.style.setProperty('--rec-x', nx.toFixed(3));
      el.style.setProperty('--rec-y', ny.toFixed(3));
      rafRef.current = null;
    });
  }, []);

  const handleNext = (event) => {
    event.stopPropagation();
    if (isTransitioning) return;

    if (step < 3) {
      setStep((prev) => prev + 1);
    }
  };

  const handleChooseYes = (event) => {
    event.stopPropagation();
    if (isTransitioning || step !== 3) return;
    setHasSkippedToFinal(false);
    setStep(4);
  };

  const handleSkipDialogue = (event) => {
    event.stopPropagation();
    if (isTransitioning || step >= 3) return;
    setHasSkippedToFinal(true);
    setStep(3);
  };

  const handleBoxClick = () => {
    if (!lineComplete) {
      revealAll();
    }
  };

  return (
    <div
      ref={containerRef}
      className={`scene2-subscene scene2-dialogue scene2-dialogue--step-${step}`}
      onPointerMove={handlePointerMove}
    >
      <div className="scene2-bg-layer scene2-dialogue__camera" aria-hidden="true">
        <div className="scene2-dialogue__breathe">
          <img
            src="/images/receptionist-closeup.jpg"
            alt=""
            className="scene2-bg-image scene2-dialogue__image"
            draggable="false"
          />
        </div>
        <div className="scene2-dialogue__face-light" />
        <div className="scene2-vignette" />
      </div>

      <CandlelightLayer variant="closeup" />

      <main
        className="scene2-panel-stage"
        aria-label="Conversation with the Hotel 404 Receptionist"
      >
        <DialogueBox
          speaker="Receptionist"
          className="scene2-dialogue__box"
          onClick={handleBoxClick}
        >
          <p className="scene2-dialogue__text" aria-live="polite">
            {shownText}
            {!lineComplete && (
              <span className="scene2-dialogue__cursor" aria-hidden="true" />
            )}
          </p>

          {step < 3 && (
            <div className="scene2-dialogue__footer">
              <button
                type="button"
                className="scene2-next-btn"
                onClick={handleNext}
                disabled={isTransitioning}
              >
                <span>Next</span>
                <span className="scene2-next-btn__arrows" aria-hidden="true">
                  »
                </span>
              </button>

              <button
                type="button"
                className="scene2-skip-btn"
                onClick={handleSkipDialogue}
                disabled={isTransitioning}
              >
                SKIP DIALOGUE »
              </button>
            </div>
          )}

          {step === 3 && lineComplete && (
            <div className="scene2-choices">
              <div className="scene2-choices__buttons">
                <button
                  type="button"
                  className="scene2-choice-btn"
                  onClick={handleChooseYes}
                  disabled={isTransitioning}
                >
                  YES
                </button>
                <button
                  type="button"
                  className="scene2-choice-btn"
                  onClick={handleChooseYes}
                  disabled={isTransitioning}
                >
                  YES
                </button>
              </div>
              <p className="scene2-choices__whisper">
                How lovely of you to think you have a choice.
              </p>
            </div>
          )}
        </DialogueBox>
      </main>
    </div>
  );
}
