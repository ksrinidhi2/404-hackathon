import { useCallback, useEffect, useRef, useState } from 'react';
import { SCENES } from '../constants/scenes';

const AMBIENT_TRACKS = {
  [SCENES.EXTERIOR]: '/audio/ambient-wind.wav',
  [SCENES.RECEPTION]: '/audio/reception-ambience.wav',
  [SCENES.CORRIDOR]: '/audio/reception-ambience.wav',
  [SCENES.BEDROOM]: '/audio/bedroom-ambience.wav',
};

const SFX_PATHS = {
  rainExterior: '/audio/rain-exterior.wav',
  distantThunder: '/audio/distant-thunder.wav',
  floorboardCreak: '/audio/floorboard-creak.wav',
  transition: '/audio/enter-transition.wav',
  key: '/audio/key-collect.wav',
  footsteps: '/audio/corridor-footsteps.wav',
  whisper: '/audio/corridor-whisper.wav',
  unlock: '/audio/door-unlock.wav',
  creak: '/audio/door-creak.wav',
  doorCloseLock: '/audio/door-close-lock.wav',
  doorKnock: '/audio/door-knock.wav',
  bell: '/audio/reception-bell.wav',
  pageTurn: '/audio/page-turn.wav',
  mirrorShimmer: '/audio/mirror-shimmer.wav',
  clockError: '/audio/clock-chime-error.wav',
  clockTickNormal: '/audio/clock-tick-normal.wav',
  clockTickDistorted: '/audio/clock-tick-distorted.wav',
  powerDown: '/audio/power-down.wav',
  telephoneRing: '/audio/telephone-ring.wav',
  telephoneTransmission: '/audio/telephone-transmission.wav',
  telephoneStatic: '/audio/telephone-static.wav',
  boxUnlock: '/audio/box-unlock.wav',
  mechanicalClick: '/audio/mechanical-click.wav',
  recorderTapeHiss: '/audio/recorder-tape-hiss.wav',
  keySnap: '/audio/key-snap.wav',
  keyRestored: '/audio/key-restored.wav',
  endingLight: '/audio/ending-light.wav',
  endingPeaceful: '/audio/ending-peaceful.wav',
};

const TYPE_SFX_SRC = '/audio/typewriter-tick.wav';
const TARGET_AMBIENT_VOLUME = 0.42;
const SOUND_PREF_KEY = 'hotel404_sound_enabled_v1';

function getInitialSoundPreference() {
  try {
    const saved = window.localStorage.getItem(SOUND_PREF_KEY);
    if (saved === 'false') return false;
  } catch {
    // Ignore storage access failures
  }
  return true;
}

function saveSoundPreference(enabled) {
  try {
    window.localStorage.setItem(SOUND_PREF_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage access failures
  }
}

/**
 * Manages optional ambient audio and sound effects across all scenes.
 * Sound is ON by default for first-time visitors (respecting saved mute
 * preferences and unlocking cleanly on the first user gesture).
 */
export function useAmbientAudio(currentScene = SCENES.EXTERIOR) {
  const [isSoundEnabled, setIsSoundEnabled] = useState(() =>
    getInitialSoundPreference()
  );
  const ambientPoolRef = useRef({});
  const activeAmbientKeyRef = useRef(SCENES.EXTERIOR);
  const sfxPoolRef = useRef({});
  const tickPoolRef = useRef([]);
  const tickIndexRef = useRef(0);
  const fadeTimerRef = useRef(null);

  const clearFadeTimer = useCallback(() => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  const getAmbientForScene = useCallback((sceneKey) => {
    const resolvedKey = AMBIENT_TRACKS[sceneKey] ? sceneKey : SCENES.EXTERIOR;
    const trackSrc = AMBIENT_TRACKS[resolvedKey];
    if (!ambientPoolRef.current[trackSrc]) {
      const audio = new Audio(trackSrc);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      ambientPoolRef.current[trackSrc] = audio;
    }
    return { audio: ambientPoolRef.current[trackSrc], key: resolvedKey, trackSrc };
  }, []);

  const getSfx = useCallback((name) => {
    if (!sfxPoolRef.current[name]) {
      const audio = new Audio(SFX_PATHS[name]);
      audio.preload = 'auto';
      if (
        name === 'rainExterior' ||
        name === 'footsteps' ||
        name === 'telephoneRing' ||
        name === 'clockTickNormal' ||
        name === 'recorderTapeHiss' ||
        name === 'telephoneStatic'
      ) {
        audio.loop = true;
      }
      audio.volume =
        name === 'whisper'
          ? 0.42
          : name === 'rainExterior'
            ? 0.34
            : name === 'footsteps'
              ? 0.46
              : name === 'clockTickNormal'
                ? 0.24
                : name === 'recorderTapeHiss'
                  ? 0.32
                  : name === 'telephoneStatic'
                    ? 0.28
                    : name === 'telephoneTransmission'
                      ? 0.65
                      : 0.56;
      sfxPoolRef.current[name] = audio;
    }
    return sfxPoolRef.current[name];
  }, []);

  const ensureTickPool = useCallback(() => {
    if (tickPoolRef.current.length === 0) {
      tickPoolRef.current = Array.from({ length: 3 }, () => {
        const tick = new Audio(TYPE_SFX_SRC);
        tick.preload = 'auto';
        tick.volume = 0.22;
        return tick;
      });
    }
  }, []);

  const fadeVolume = useCallback(
    (audio, targetVolume, durationMs, onComplete) => {
      clearFadeTimer();
      const startVolume = audio.volume;
      const steps = 20;
      const stepMs = Math.max(16, durationMs / steps);
      let currentStep = 0;

      fadeTimerRef.current = window.setInterval(() => {
        currentStep += 1;
        const progress = Math.min(1, currentStep / steps);
        audio.volume = Math.max(
          0,
          Math.min(1, startVolume + (targetVolume - startVolume) * progress)
        );

        if (progress >= 1) {
          clearFadeTimer();
          if (onComplete) onComplete();
        }
      }, stepMs);
    },
    [clearFadeTimer]
  );

  // Unlock ambient audio on first valid user interaction when sound is enabled by default
  useEffect(() => {
    if (!isSoundEnabled) return undefined;

    const unlockAudio = () => {
      const targetKey = AMBIENT_TRACKS[currentScene]
        ? currentScene
        : activeAmbientKeyRef.current;
      const { audio } = getAmbientForScene(targetKey);
      if (audio.paused) {
        audio.volume = 0;
        audio
          .play()
          .then(() => {
            fadeVolume(audio, TARGET_AMBIENT_VOLUME, 900);
          })
          .catch(() => {});
      }
    };

    window.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
    window.addEventListener('keydown', unlockAudio, { once: true });

    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, [currentScene, fadeVolume, getAmbientForScene, isSoundEnabled]);

  // Switch or recover ambient track when scene changes while sound is enabled
  useEffect(() => {
    const targetKey = AMBIENT_TRACKS[currentScene]
      ? currentScene
      : activeAmbientKeyRef.current;

    const prevSrc = AMBIENT_TRACKS[activeAmbientKeyRef.current];
    const nextSrc = AMBIENT_TRACKS[targetKey];
    activeAmbientKeyRef.current = targetKey;

    if (prevSrc === nextSrc) {
      const activeAudio = ambientPoolRef.current[nextSrc];
      if (isSoundEnabled && activeAudio && !activeAudio.paused) {
        fadeVolume(activeAudio, TARGET_AMBIENT_VOLUME, 900);
      }
      return;
    }

    const prevAudio = ambientPoolRef.current[prevSrc];
    if (!isSoundEnabled) {
      if (prevAudio && !prevAudio.paused) {
        prevAudio.pause();
        prevAudio.volume = 0;
      }
      return;
    }

    if (prevAudio && !prevAudio.paused) {
      prevAudio.pause();
      prevAudio.volume = 0;
    }

    const { audio: nextAudio } = getAmbientForScene(targetKey);
    nextAudio.volume = 0;
    nextAudio
      .play()
      .then(() => {
        fadeVolume(nextAudio, TARGET_AMBIENT_VOLUME, 1000);
      })
      .catch(() => {});
  }, [currentScene, fadeVolume, getAmbientForScene, isSoundEnabled]);

  const stopSfxByNames = useCallback((names) => {
    names.forEach((name) => {
      const audio = sfxPoolRef.current[name];
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    });
  }, []);

  const toggleSound = useCallback(async () => {
    const sceneKey = AMBIENT_TRACKS[currentScene]
      ? currentScene
      : SCENES.EXTERIOR;
    const { audio: ambient, key } = getAmbientForScene(sceneKey);
    activeAmbientKeyRef.current = key;

    if (!isSoundEnabled) {
      try {
        ambient.volume = 0;
        await ambient.play();
        setIsSoundEnabled(true);
        saveSoundPreference(true);
        fadeVolume(ambient, TARGET_AMBIENT_VOLUME, 900);
      } catch {
        setIsSoundEnabled(false);
        saveSoundPreference(false);
      }
    } else {
      setIsSoundEnabled(false);
      saveSoundPreference(false);
      stopSfxByNames([
        'rainExterior',
        'footsteps',
        'whisper',
        'clockTickNormal',
        'telephoneRing',
        'telephoneTransmission',
        'telephoneStatic',
        'recorderTapeHiss',
      ]);
      fadeVolume(ambient, 0, 500, () => {
        ambient.pause();
      });
    }
  }, [
    currentScene,
    fadeVolume,
    getAmbientForScene,
    isSoundEnabled,
    stopSfxByNames,
  ]);

  const playOneShot = useCallback(
    (name) => {
      if (!isSoundEnabled) return;
      const audio = getSfx(name);
      audio.currentTime = 0;
      audio.play().catch(() => {});
    },
    [getSfx, isSoundEnabled]
  );

  const startLoopingSfx = useCallback(
    (name) => {
      if (!isSoundEnabled) return;
      const audio = getSfx(name);
      if (audio.paused) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      }
    },
    [getSfx, isSoundEnabled]
  );

  const startRainLoop = useCallback(
    (volume = 0.28) => {
      if (!isSoundEnabled) return;
      const audio = getSfx('rainExterior');
      audio.volume = volume;
      if (audio.paused) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      }
    },
    [getSfx, isSoundEnabled]
  );
  const setRainVolume = useCallback(
    (volume = 0.22) => {
      const audio = sfxPoolRef.current.rainExterior;
      if (audio) {
        audio.volume = Math.max(0, Math.min(1, volume));
      }
    },
    []
  );
  const stopRainLoop = useCallback(
    () => stopSfxByNames(['rainExterior']),
    [stopSfxByNames]
  );
  const playDistantThunder = useCallback(
    () => playOneShot('distantThunder'),
    [playOneShot]
  );
  const playFloorboardCreak = useCallback(
    () => playOneShot('floorboardCreak'),
    [playOneShot]
  );

  const playEnterTransition = useCallback(() => {
    if (!isSoundEnabled) return;
    stopSfxByNames(['rainExterior']);
    playOneShot('transition');
    const activeSrc = AMBIENT_TRACKS[activeAmbientKeyRef.current];
    const activeAmbient = ambientPoolRef.current[activeSrc];
    if (activeAmbient && !activeAmbient.paused) {
      fadeVolume(activeAmbient, 0.12, 1200);
    }
  }, [fadeVolume, isSoundEnabled, playOneShot, stopSfxByNames]);

  const playTypewriterTick = useCallback(() => {
    if (!isSoundEnabled) return;
    ensureTickPool();
    const pool = tickPoolRef.current;
    if (!pool.length) return;
    const tick = pool[tickIndexRef.current % pool.length];
    tickIndexRef.current += 1;
    tick.currentTime = 0;
    tick.play().catch(() => {});
  }, [ensureTickPool, isSoundEnabled]);

  const playKeyCollect = useCallback(() => {
    if (!isSoundEnabled) return;
    playOneShot('key');
    const activeSrc = AMBIENT_TRACKS[activeAmbientKeyRef.current];
    const activeAmbient = ambientPoolRef.current[activeSrc];
    if (activeAmbient && !activeAmbient.paused) {
      fadeVolume(activeAmbient, 0.14, 1500);
    }
  }, [fadeVolume, isSoundEnabled, playOneShot]);

  const playCorridorFootsteps = useCallback(
    () => startLoopingSfx('footsteps'),
    [startLoopingSfx]
  );
  const stopCorridorAudio = useCallback(
    () => stopSfxByNames(['footsteps', 'whisper']),
    [stopSfxByNames]
  );
  const playCorridorWhisper = useCallback(
    () => playOneShot('whisper'),
    [playOneShot]
  );
  const playDoorUnlock = useCallback(
    () => playOneShot('unlock'),
    [playOneShot]
  );
  const playDoorCreak = useCallback(
    () => playOneShot('creak'),
    [playOneShot]
  );
  const stopScene3Sfx = useCallback(
    () => stopSfxByNames(['footsteps', 'whisper', 'unlock', 'creak']),
    [stopSfxByNames]
  );

  const playDoorCloseLock = useCallback(
    () => playOneShot('doorCloseLock'),
    [playOneShot]
  );
  const playDoorKnock = useCallback(
    () => playOneShot('doorKnock'),
    [playOneShot]
  );
  const playReceptionBell = useCallback(
    () => playOneShot('bell'),
    [playOneShot]
  );
  const playPageTurn = useCallback(
    () => playOneShot('pageTurn'),
    [playOneShot]
  );
  const playMirrorShimmer = useCallback(
    () => playOneShot('mirrorShimmer'),
    [playOneShot]
  );
  const playClockError = useCallback(
    () => playOneShot('clockError'),
    [playOneShot]
  );
  const playDistortedClockTick = useCallback(
    () => playOneShot('clockTickDistorted'),
    [playOneShot]
  );
  const startNormalClockTick = useCallback(
    () => startLoopingSfx('clockTickNormal'),
    [startLoopingSfx]
  );
  const stopNormalClockTick = useCallback(
    () => stopSfxByNames(['clockTickNormal']),
    [stopSfxByNames]
  );
  const playPowerDown = useCallback(() => {
    if (!isSoundEnabled) return;
    playOneShot('powerDown');
    const activeSrc = AMBIENT_TRACKS[activeAmbientKeyRef.current];
    const activeAmbient = ambientPoolRef.current[activeSrc];
    if (activeAmbient && !activeAmbient.paused) {
      fadeVolume(activeAmbient, 0.08, 800);
    }
  }, [fadeVolume, isSoundEnabled, playOneShot]);

  const startTelephoneRing = useCallback(
    () => startLoopingSfx('telephoneRing'),
    [startLoopingSfx]
  );
  const stopTelephoneRing = useCallback(
    () => stopSfxByNames(['telephoneRing']),
    [stopSfxByNames]
  );
  const playTelephoneTransmission = useCallback(() => {
    stopSfxByNames(['telephoneRing', 'telephoneStatic']);
    playOneShot('telephoneTransmission');
  }, [playOneShot, stopSfxByNames]);
  const stopTelephoneTransmission = useCallback(
    () => stopSfxByNames(['telephoneTransmission', 'telephoneStatic']),
    [stopSfxByNames]
  );
  const startTelephoneStatic = useCallback(
    () => startLoopingSfx('telephoneStatic'),
    [startLoopingSfx]
  );
  const stopTelephoneStatic = useCallback(
    () => stopSfxByNames(['telephoneStatic']),
    [stopSfxByNames]
  );
  const playBoxUnlock = useCallback(
    () => playOneShot('boxUnlock'),
    [playOneShot]
  );
  const playMechanicalClick = useCallback(
    () => playOneShot('mechanicalClick'),
    [playOneShot]
  );
  const startTapeHiss = useCallback(
    () => startLoopingSfx('recorderTapeHiss'),
    [startLoopingSfx]
  );
  const stopTapeHiss = useCallback(
    () => stopSfxByNames(['recorderTapeHiss']),
    [stopSfxByNames]
  );
  const silenceAmbience = useCallback(() => {
    const activeSrc = AMBIENT_TRACKS[activeAmbientKeyRef.current];
    const activeAmbient = ambientPoolRef.current[activeSrc];
    if (activeAmbient && !activeAmbient.paused) {
      fadeVolume(activeAmbient, 0, 700);
    }
  }, [fadeVolume]);
  const playKeySnap = useCallback(() => playOneShot('keySnap'), [playOneShot]);
  const playKeyRestored = useCallback(
    () => playOneShot('keyRestored'),
    [playOneShot]
  );
  const playEndingLight = useCallback(() => {
    if (!isSoundEnabled) return;
    stopSfxByNames(['clockTickNormal']);
    playOneShot('endingLight');
    playOneShot('endingPeaceful');
    const activeSrc = AMBIENT_TRACKS[activeAmbientKeyRef.current];
    const activeAmbient = ambientPoolRef.current[activeSrc];
    if (activeAmbient && !activeAmbient.paused) {
      fadeVolume(activeAmbient, 0, 1200);
    }
  }, [fadeVolume, isSoundEnabled, playOneShot, stopSfxByNames]);

  const restoreBedroomAmbience = useCallback(() => {
    const activeSrc = AMBIENT_TRACKS[SCENES.BEDROOM];
    const activeAmbient = ambientPoolRef.current[activeSrc];
    if (isSoundEnabled && activeAmbient && !activeAmbient.paused) {
      fadeVolume(activeAmbient, TARGET_AMBIENT_VOLUME, 900);
    }
  }, [fadeVolume, isSoundEnabled]);

  const stopScene4Sfx = useCallback(
    () =>
      stopSfxByNames([
        'rainExterior',
        'distantThunder',
        'floorboardCreak',
        'unlock',
        'creak',
        'doorCloseLock',
        'doorKnock',
        'bell',
        'pageTurn',
        'mirrorShimmer',
        'clockError',
        'clockTickNormal',
        'clockTickDistorted',
        'powerDown',
        'telephoneRing',
        'telephoneTransmission',
        'telephoneStatic',
        'boxUnlock',
        'mechanicalClick',
        'recorderTapeHiss',
        'keySnap',
        'keyRestored',
        'endingLight',
        'endingPeaceful',
      ]),
    [stopSfxByNames]
  );

  const stopAllAudio = useCallback(() => {
    clearFadeTimer();
    Object.values(ambientPoolRef.current).forEach((audio) => {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = 0;
    });
    Object.values(sfxPoolRef.current).forEach((audio) => {
      audio.pause();
      audio.currentTime = 0;
    });
  }, [clearFadeTimer]);

  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, [stopAllAudio]);

  return {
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
  };
}
