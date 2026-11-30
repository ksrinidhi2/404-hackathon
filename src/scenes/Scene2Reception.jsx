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

const BLINK_SWITCH_MS = 210;
const BLINK_TOTAL_MS = 460;

/**
 * Scene2Reception
 * Scene 2 — The Mysterious Receptionist:
 * Coordinates Scene 2A (Distant Hall & Approach Walk), a single natural blink
 * transition into Scene 2B (Receptionist Dialogue), and Scene 2C (Accept the Key).
 */
export function Scene2Reception({
  isSoundEnabled,
  onToggleSound,
  onReturnHome,
  onPlayTypeTick,
  onPlayFootsteps,
  onStopFootsteps,
  onCollectKey,
  onCompleteScene2,
  isExitingToBlack = false,
}) {
  const [subScene, setSubScene] = useState(SUB_SCENES.EYES_OPENING);
  const [isCrossfading, setIsCrossfading] = useState(false);
  const [isApproachBlinking, setIsApproachBlinking] = useState(false);
  const crossfadeTimerRef = useRef(null);
  const blinkSwitchTimerRef = useRef(null);
  const blinkEndTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (crossfadeTimerRef.current !== null) {
        window.clearTimeout(crossfadeTimerRef.current);
      }
      if (blinkSwitchTimerRef.current !== null) {
        window.clearTimeout(blinkSwitchTimerRef.current);
      }
      if (blinkEndTimerRef.current !== null) {
        window.clearTimeout(blinkEndTimerRef.current);
      }
      onStopFootsteps?.();
    };
  }, [onStopFootsteps]);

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

  // Single quick human blink at the end of the 2.5s walk to reveal Scene 2B dialogue
  const handleApproach = useCallback(() => {
    if (isCrossfading || isExitingToBlack || isApproachBlinking) return;

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      setSubScene(SUB_SCENES.DIALOGUE);
      return;
    }

    setIsApproachBlinking(true);

    if (blinkSwitchTimerRef.current !== null) {
      window.clearTimeout(blinkSwitchTimerRef.current);
    }
    if (blinkEndTimerRef.current !== null) {
      window.clearTimeout(blinkEndTimerRef.current);
    }

    blinkSwitchTimerRef.current = window.setTimeout(() => {
      setSubScene(SUB_SCENES.DIALOGUE);
    }, BLINK_SWITCH_MS);

    blinkEndTimerRef.current = window.setTimeout(() => {
      setIsApproachBlinking(false);
    }, BLINK_TOTAL_MS);
  }, [isApproachBlinking, isCrossfading, isExitingToBlack]);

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
          isSoundEnabled={isSoundEnabled}
          onPlayFootsteps={onPlayFootsteps}
          onStopFootsteps={onStopFootsteps}
          onApproach={handleApproach}
          isTransitioning={isCrossfading || isApproachBlinking}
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

      {isApproachBlinking && (
        <div className="scene2-blink" aria-hidden="true">
          <div className="scene2-blink__lid scene2-blink__lid--top" />
          <div className="scene2-blink__lid scene2-blink__lid--bottom" />
        </div>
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
