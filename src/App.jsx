import { useCallback, useEffect, useRef, useState } from 'react';
import { SCENES } from './constants/scenes';
import { INITIAL_BEDROOM_PROGRESS } from './constants/bedroomObjects';
import { useAmbientAudio } from './hooks/useAmbientAudio';
import { HomeSanctuary } from './scenes/HomeSanctuary';
import { Scene1Exterior } from './scenes/Scene1Exterior';
import { Scene2Reception } from './scenes/Scene2Reception';
import { Scene3Corridor } from './scenes/Scene3Corridor';
import { Scene4Bedroom } from './scenes/Scene4Bedroom';
import { TransitionCurtain } from './components/TransitionCurtain';

const TRANSITION_DURATION_MS = 1450;
const SCARE_PREF_KEY = 'hotel404_disable_scare_v1';

function getInitialScarePreference() {
  try {
    const saved = window.localStorage.getItem(SCARE_PREF_KEY);
    if (saved === 'true') return true;
  } catch {
    // Ignore storage access failure
  }
  return false;
}

function isHomePath() {
  if (typeof window === 'undefined') return false;
  return window.location.pathname === '/' || window.location.pathname === '';
}

export default function App() {
  const [onPeacefulHome, setOnPeacefulHome] = useState(() => isHomePath());
  const [escapedHomeNotice, setEscapedHomeNotice] = useState(false);

  const [currentScene, setCurrentScene] = useState(SCENES.EXTERIOR);
  const [isTransitioningToBlack, setIsTransitioningToBlack] = useState(false);
  const [hasRoom404Key, setHasRoom404Key] = useState(false);
  const [bedroomProgress, setBedroomProgress] = useState(() => ({
    ...INITIAL_BEDROOM_PROGRESS,
  }));
  const [sceneReplayKey, setSceneReplayKey] = useState(0);
  const [isScareDisabled, setIsScareDisabled] = useState(() =>
    getInitialScarePreference()
  );
  const transitionTimerRef = useRef(null);

  const handleToggleScareDisabled = useCallback(() => {
    setIsScareDisabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SCARE_PREF_KEY, next ? 'true' : 'false');
      } catch {}
      return next;
    });
  }, []);

  const {
    isSoundEnabled,
    toggleSound,
    startRainLoop,
    setRainVolume,
    stopRainLoop,
    playDistantThunder,
    playFloorboardCreak,
    playEnterTransition,
    playTypewriterTick,
    playKeyCollect,
    playCorridorFootsteps,
    stopCorridorAudio,
    playCorridorWhisper,
    playDoorUnlock,
    playDoorCreak,
    stopScene3Sfx,
    playDoorCloseLock,
    playDoorKnock,
    playReceptionBell,
    playPageTurn,
    playMirrorShimmer,
    playClockError,
    playDistortedClockTick,
    startNormalClockTick,
    stopNormalClockTick,
    playPowerDown,
    startTelephoneRing,
    stopTelephoneRing,
    playTelephoneTransmission,
    stopTelephoneTransmission,
    startTelephoneStatic,
    stopTelephoneStatic,
    playBoxUnlock,
    playMechanicalClick,
    startTapeHiss,
    stopTapeHiss,
    silenceAmbience,
    playKeySnap,
    playKeyRestored,
    playEndingLight,
    restoreBedroomAmbience,
    stopScene4Sfx,
  } = useAmbientAudio(onPeacefulHome ? SCENES.BEDROOM : currentScene);

  const clearTransitionTimer = useCallback(() => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setOnPeacefulHome(isHomePath());
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      clearTransitionTimer();
    };
  }, [clearTransitionTimer]);

  const handleEnterBrokenRoute = useCallback(
    (routePath = '/missing-wing/room-404') => {
      clearTransitionTimer();
      stopScene3Sfx();
      stopScene4Sfx();
      if (window.location.protocol !== 'file:') {
        window.history.pushState(null, '', routePath);
      }
      setEscapedHomeNotice(false);
      setHasRoom404Key(false);
      setBedroomProgress({ ...INITIAL_BEDROOM_PROGRESS });
      setCurrentScene(SCENES.EXTERIOR);
      setOnPeacefulHome(false);
      setSceneReplayKey((prev) => prev + 1);
    },
    [clearTransitionTimer, stopScene3Sfx, stopScene4Sfx]
  );

  const handleEnterHotel = useCallback(() => {
    if (isTransitioningToBlack || currentScene !== SCENES.EXTERIOR) return;

    setIsTransitioningToBlack(true);
    playEnterTransition();

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const delay = prefersReducedMotion ? 380 : TRANSITION_DURATION_MS;

    clearTransitionTimer();
    transitionTimerRef.current = window.setTimeout(() => {
      setIsTransitioningToBlack(false);
      setCurrentScene(SCENES.RECEPTION);
    }, delay);
  }, [
    clearTransitionTimer,
    currentScene,
    isTransitioningToBlack,
    playEnterTransition,
  ]);

  const handleCollectKey = useCallback(() => {
    setHasRoom404Key(true);
    playKeyCollect();
  }, [playKeyCollect]);

  const handleCompleteScene2 = useCallback(() => {
    if (isTransitioningToBlack || currentScene !== SCENES.RECEPTION) return;

    setIsTransitioningToBlack(true);

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const delay = prefersReducedMotion ? 380 : TRANSITION_DURATION_MS;

    clearTransitionTimer();
    transitionTimerRef.current = window.setTimeout(() => {
      setIsTransitioningToBlack(false);
      setCurrentScene(SCENES.CORRIDOR);
    }, delay);
  }, [clearTransitionTimer, currentScene, isTransitioningToBlack]);

  const handleCompleteScene3 = useCallback(() => {
    if (isTransitioningToBlack || currentScene !== SCENES.CORRIDOR) return;

    setIsTransitioningToBlack(true);

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const delay = prefersReducedMotion ? 380 : TRANSITION_DURATION_MS;

    clearTransitionTimer();
    transitionTimerRef.current = window.setTimeout(() => {
      setIsTransitioningToBlack(false);
      setCurrentScene(SCENES.BEDROOM);
    }, delay);
  }, [clearTransitionTimer, currentScene, isTransitioningToBlack]);

  const handleUpdateBedroomProgress = useCallback((patch) => {
    setBedroomProgress((prev) => ({ ...prev, ...patch }));
  }, []);

  const navigateHomeState = useCallback(
    (escaped = false) => {
      stopRainLoop();
      stopScene3Sfx();
      stopScene4Sfx();
      clearTransitionTimer();
      if (window.location.protocol !== 'file:') {
        window.history.pushState(null, '', '/');
      }
      setIsTransitioningToBlack(false);
      setHasRoom404Key(false);
      setBedroomProgress({ ...INITIAL_BEDROOM_PROGRESS });
      setCurrentScene(SCENES.EXTERIOR);
      setEscapedHomeNotice(escaped);
      setOnPeacefulHome(true);
      setSceneReplayKey((prev) => prev + 1);
    },
    [clearTransitionTimer, stopRainLoop, stopScene3Sfx, stopScene4Sfx]
  );

  const handleReturnHome = useCallback(() => {
    if (isTransitioningToBlack) return;
    setIsTransitioningToBlack(true);
    clearTransitionTimer();
    transitionTimerRef.current = window.setTimeout(() => {
      navigateHomeState(false);
    }, 520);
  }, [clearTransitionTimer, isTransitioningToBlack, navigateHomeState]);

  const handleGoHomeEscaped = useCallback(() => {
    navigateHomeState(true);
  }, [navigateHomeState]);

  if (onPeacefulHome) {
    return (
      <HomeSanctuary
        wasEscaped={escapedHomeNotice}
        onEnterBrokenRoute={handleEnterBrokenRoute}
        onClearEscapedBanner={() => setEscapedHomeNotice(false)}
      />
    );
  }

  return (
    <div className="app-shell" data-has-room-404-key={hasRoom404Key}>
      {currentScene === SCENES.EXTERIOR && (
        <Scene1Exterior
          key={sceneReplayKey}
          isEntering={isTransitioningToBlack}
          isSoundEnabled={isSoundEnabled}
          onToggleSound={toggleSound}
          onReturnHome={handleReturnHome}
          onEnterHotel={handleEnterHotel}
          onStartRain={startRainLoop}
          onStopRain={stopRainLoop}
          isScareDisabled={isScareDisabled}
          onToggleScareDisabled={handleToggleScareDisabled}
        />
      )}

      {currentScene === SCENES.RECEPTION && (
        <Scene2Reception
          isSoundEnabled={isSoundEnabled}
          onToggleSound={toggleSound}
          onReturnHome={handleReturnHome}
          onPlayTypeTick={playTypewriterTick}
          onPlayFootsteps={playCorridorFootsteps}
          onStopFootsteps={stopCorridorAudio}
          onCollectKey={handleCollectKey}
          onCompleteScene2={handleCompleteScene2}
          isExitingToBlack={isTransitioningToBlack}
        />
      )}

      {currentScene === SCENES.CORRIDOR && (
        <Scene3Corridor
          isSoundEnabled={isSoundEnabled}
          onToggleSound={toggleSound}
          onReturnHome={handleReturnHome}
          onPlayFootsteps={playCorridorFootsteps}
          onCleanupCorridorAudio={stopCorridorAudio}
          onPlayWhisper={playCorridorWhisper}
          onPlayUnlock={playDoorUnlock}
          onPlayCreak={playDoorCreak}
          onCleanupAudio={stopScene3Sfx}
          onCompleteScene3={handleCompleteScene3}
          isExitingToBlack={isTransitioningToBlack}
        />
      )}

      {currentScene === SCENES.BEDROOM && (
        <Scene4Bedroom
          isSoundEnabled={isSoundEnabled}
          onToggleSound={toggleSound}
          onReturnHome={handleReturnHome}
          onGoHomeComplete={handleGoHomeEscaped}
          isScareDisabled={isScareDisabled}
          onStartRain={startRainLoop}
          onSetRainVolume={setRainVolume}
          onStopRain={stopRainLoop}
          onPlayDistantThunder={playDistantThunder}
          onPlayFloorboardCreak={playFloorboardCreak}
          onPlayDoorCloseLock={playDoorCloseLock}
          onPlayDoorKnock={playDoorKnock}
          onPlayBell={playReceptionBell}
          onPlayPageTurn={playPageTurn}
          onPlayMirrorShimmer={playMirrorShimmer}
          onPlayClockError={playClockError}
          onPlayDistortedTick={playDistortedClockTick}
          onStartNormalClockTick={startNormalClockTick}
          onStopNormalClockTick={stopNormalClockTick}
          onPlayPowerDown={playPowerDown}
          onStartTelephoneRing={startTelephoneRing}
          onStopTelephoneRing={stopTelephoneRing}
          onPlayTelephoneTransmission={playTelephoneTransmission}
          onStopTelephoneTransmission={stopTelephoneTransmission}
          onStartTelephoneStatic={startTelephoneStatic}
          onStopTelephoneStatic={stopTelephoneStatic}
          onPlayBoxUnlock={playBoxUnlock}
          onPlayMechanicalClick={playMechanicalClick}
          onStartTapeHiss={startTapeHiss}
          onStopTapeHiss={stopTapeHiss}
          onSilenceAmbience={silenceAmbience}
          onPlayKeySnap={playKeySnap}
          onPlayKeyRestored={playKeyRestored}
          onPlayDoorUnlock={playDoorUnlock}
          onPlayDoorCreak={playDoorCreak}
          onPlayEndingLight={playEndingLight}
          onRestoreBedroomAmbience={restoreBedroomAmbience}
          onCleanupAudio={stopScene4Sfx}
          progress={bedroomProgress}
          onUpdateProgress={handleUpdateBedroomProgress}
        />
      )}

      <TransitionCurtain
        key={`curtain-${sceneReplayKey}`}
        isBlack={isTransitioningToBlack}
      />
    </div>
  );
}
