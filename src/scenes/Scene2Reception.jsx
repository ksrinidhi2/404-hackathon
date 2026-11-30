import { useCallback, useEffect, useRef, useState } from 'react';
import { TopControlsLayer } from '../components/TopControlsLayer';
import { Scene2HallView } from '../components/Scene2HallView';
import { Scene2DialogueView } from '../components/Scene2DialogueView';
import { Scene2KeyView } from '../components/Scene2KeyView';
import './Scene2Reception.css';

const SUB_SCENES = Object.freeze({
  EYES_OPENING: '2a-hall',
  DIALOGUE: '2b-dialogue',
  ACCEPT_KEY: '2c-key',
});

/**
 * Scene2Reception
 * Scene 2 — The Mysterious Receptionist:
 * Coordinates Scene 2A (Eyes Opening), Scene 2B (Receptionist Dialogue),
 * and Scene 2C (Accept the Key) with smooth fade transitions.
 */
export function Scene2Reception({
  isSoundEnabled,
  onToggleSound,
  onReturnHome,
  onPlayTypeTick,
  onCollectKey,
  onCompleteScene2,
  isExitingToBlack = false,
}) {
  const [subScene, setSubScene] = useState(SUB_SCENES.EYES_OPENING);
  const [isCrossfading, setIsCrossfading] = useState(false);
  const crossfadeTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (crossfadeTimerRef.current !== null) {
        window.clearTimeout(crossfadeTimerRef.current);
      }
    };
  }, []);

  const transitionToSubScene = useCallback((nextSubScene) => {
    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const fadeMs = prefersReducedMotion ? 180 : 520;

    setIsCrossfading(true);
    if (crossfadeTimerRef.current !== null) {
      window.clearTimeout(crossfadeTimerRef.current);
    }

    crossfadeTimerRef.current = window.setTimeout(() => {
      setSubScene(nextSubScene);
      setIsCrossfading(false);
    }, fadeMs);
  }, []);

  const handleApproach = useCallback(() => {
    if (isCrossfading || isExitingToBlack) return;
    transitionToSubScene(SUB_SCENES.DIALOGUE);
  }, [isCrossfading, isExitingToBlack, transitionToSubScene]);

  const handleCompleteDialogue = useCallback(() => {
    if (isCrossfading || isExitingToBlack) return;
    transitionToSubScene(SUB_SCENES.ACCEPT_KEY);
  }, [isCrossfading, isExitingToBlack, transitionToSubScene]);

  return (
    <section
      className="scene-reception"
      aria-label="Scene 2: The Mysterious Receptionist"
    >
      <TopControlsLayer
        immediate
        onReturnHome={onReturnHome}
        isSoundEnabled={isSoundEnabled}
        onToggleSound={onToggleSound}
        disabled={isExitingToBlack}
      />

      {subScene === SUB_SCENES.EYES_OPENING && (
        <Scene2HallView
          onApproach={handleApproach}
          isTransitioning={isCrossfading}
        />
      )}

      {subScene === SUB_SCENES.DIALOGUE && (
        <Scene2DialogueView
          onPlayTypeTick={onPlayTypeTick}
          onCompleteDialogue={handleCompleteDialogue}
          isTransitioning={isCrossfading}
        />
      )}

      {subScene === SUB_SCENES.ACCEPT_KEY && (
        <Scene2KeyView
          onAcceptKey={onCollectKey}
          onFinishScene2={onCompleteScene2}
          isTransitioning={isCrossfading || isExitingToBlack}
        />
      )}

      <div
        className={`scene2-crossfade${
          isCrossfading ? ' scene2-crossfade--active' : ''
        }`}
        aria-hidden="true"
      />
    </section>
  );
}
