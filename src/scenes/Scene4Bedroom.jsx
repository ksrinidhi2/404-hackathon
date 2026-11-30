import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BEDROOM_HOTSPOTS } from '../constants/bedroomObjects';
import {
  appendVoluntaryReturnEntry,
  markGuestCheckedOut,
} from '../utils/guestbookStorage';
import { TopControlsLayer } from '../components/TopControlsLayer';
import { RoomAtmosphereLayer } from '../components/RoomAtmosphereLayer';

import { ClockWallOverlay } from '../components/ClockWallOverlay';
import { PortraitEyesOverlay } from '../components/PortraitEyesOverlay';
import { WindowSilhouetteOverlay } from '../components/WindowSilhouetteOverlay';
import { RoomHotspotsOverlay } from '../components/RoomHotspot';

import { InteractionPanel } from '../components/InteractionPanel';
import { GuestbookPanel } from '../components/panels/GuestbookPanel';
import { MirrorPanel } from '../components/panels/MirrorPanel';
import { ClockPanel } from '../components/panels/ClockPanel';
import { TelephonePanel } from '../components/panels/TelephonePanel';
import { BedSearchPanel } from '../components/panels/BedSearchPanel';
import { LockedBoxPanel } from '../components/panels/LockedBoxPanel';
import { CalendarPanel } from '../components/panels/CalendarPanel';
import { KeyPuzzlePanel } from '../components/panels/KeyPuzzlePanel';
import { DoorEndingPanel } from '../components/panels/DoorEndingPanel';
import '../components/panels/PanelsCommon.css';
import './Scene4Bedroom.css';
import { ProceduralGhost } from '../components/ProceduralGhost';
import { playCinematicScareAudio } from '../utils/horrorAudio';

const WELCOME_HIDE_MS = 4000;
const BELL_MESSAGE_MS = 2800;
const LOCKED_DOOR_MESSAGE_MS = 3200;
const RETURN_STAY_MS = 3400;
const GO_HOME_DELAY_MS = 7400;
const GO_HOME_REDUCED_MS = 1800;
const IDLE_WHISPER_DELAY_MS = 19000;
const DOOR_KNOCK_INTERVAL_MS = 28000;
const THUNDER_INTERVAL_MS = 31000;
const FLOORBOARD_INTERVAL_MS = 23500;

function getGuidedHotspotId(progress, isBlackoutActive) {
  if (isBlackoutActive) return 'telephone';
  if (!progress.guestbookRead) return 'guestbook';
  if (!progress.mirrorClueDiscovered) return 'mirror';
  if (!progress.clockActivated) return 'clock';
  if (!progress.telephoneTransmissionReceived) return 'telephone';
  if (!progress.hiddenBoxDiscovered) return 'bed';
  if (!progress.calendarCodeDiscovered) return 'calendar';
  if (!progress.keyRestored) return 'bed';
  return 'door';
}

function getContextualHint(progress, isBlackoutActive) {
  if (isBlackoutActive) {
    return 'The rotary telephone is ringing in the darkness. Answer it.';
  }
  if (!progress.guestbookRead) {
    return 'Begin with the Guestbook resting open on the desk.';
  }
  if (!progress.mirrorClueDiscovered) {
    return 'A warning in the Guestbook urges you to wipe clean the oval mirror.';
  }
  if (!progress.clockActivated) {
    return 'The mirror spoke of hands that cannot touch and a face that cannot see.';
  }
  if (!progress.telephoneTransmissionReceived) {
    return 'Answer the rotary telephone to hear Evelyn’s interrupted call.';
  }
  if (!progress.hiddenBoxDiscovered) {
    return 'The caller told you to crouch down and search beneath the bed.';
  }
  if (!progress.calendarCodeDiscovered) {
    return '"The day everything stopped." Check the April calendar on the wall.';
  }
  if (!progress.boxUnlocked) {
    return 'The circled date on the April calendar unlocks the brass combination dials (0404).';
  }
  if (!progress.keyRestored) {
    return 'Open the wooden box beneath the bed, hear Evelyn’s tape, unfold her note, and restore the key.';
  }
  return 'The clock ticks at 4:05. Try the exit door (or answer the final call on the telephone).';
}

/**
 * Scene4Bedroom
 * Scene 4 — The Main Interactive Living Bedroom (Room 404).
 * Replaces yellow hotspot dots with invisible object silhouettes, features a
 * continuous cinematic bed crouch sequence, visible window storm silhouette,
 * continuous lighting/rain/thunder/floorboard atmosphere, and realistic blinking portrait eyes.
 */
export function Scene4Bedroom({
  isSoundEnabled,
  onToggleSound,
  onReturnHome,
  onGoHomeComplete,
  onStartRain,
  onSetRainVolume,
  onStopRain,
  onPlayDistantThunder,
  onPlayFloorboardCreak,
  onPlayDoorCloseLock,
  onPlayDoorKnock,
  onPlayBell,
  onPlayPageTurn,
  onPlayMirrorShimmer,
  onPlayClockError,
  onPlayDistortedTick,
  onStartNormalClockTick,
  onStopNormalClockTick,
  onPlayPowerDown,
  onStartTelephoneRing,
  onStopTelephoneRing,
  onPlayTelephoneTransmission,
  onStopTelephoneTransmission,
  onStartTelephoneStatic,
  onStopTelephoneStatic,
  onPlayBoxUnlock,
  onPlayMechanicalClick,
  onStartTapeHiss,
  onStopTapeHiss,
  onSilenceAmbience,
  onPlayKeySnap,
  onPlayKeyRestored,
  onPlayDoorUnlock,
  onPlayDoorCreak,
  onPlayEndingLight,
  onRestoreBedroomAmbience,
  onCleanupAudio,
  progress,
  onUpdateProgress,
  isScareDisabled = false,
}) {
  const [showWelcome, setShowWelcome] = useState(true);
  const [isEntryFlickering, setIsEntryFlickering] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  });
  const [isLampDimmed, setIsLampDimmed] = useState(false);
  const [isBlackoutActive, setIsBlackoutActive] = useState(false);
  const [bellMessageVisible, setBellMessageVisible] = useState(false);
  const [isBellStriking, setIsBellStriking] = useState(false);
  const [lockedDoorVisible, setLockedDoorVisible] = useState(false);
  const [doorKnockPulse, setDoorKnockPulse] = useState(false);
  const [isDoorZooming, setIsDoorZooming] = useState(false);
  const [isBedZooming, setIsBedZooming] = useState(false);
  const [activePanel, setActivePanel] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [showAllObjects, setShowAllObjects] = useState(false);
  const [reduceEffects, setReduceEffects] = useState(false);
  const [isPortraitGlowing, setIsPortraitGlowing] = useState(false);
  const [showSwipeHint, setShowSwipeHint] = useState(true);
  const [phoneDirection, setPhoneDirection] = useState(null);

  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [fadeCheckoutCopy, setFadeCheckoutCopy] = useState(false);
  const [showGhostScare, setShowGhostScare] = useState(false);
  const [isCheckoutBlackout, setIsCheckoutBlackout] = useState(false);
  const [returnStayOverlay, setReturnStayOverlay] = useState(false);

  const stageRef = useRef(null);
  const viewportRef = useRef(null);
  const rafRef = useRef(null);
  const welcomeTimerRef = useRef(null);
  const entryFlickerTimerRef = useRef(null);
  const portraitGlowTimerRef = useRef(null);
  const portraitGlowEndTimerRef = useRef(null);
  const hasPortraitGlowTriggeredRef = useRef(false);
  const bellTimerRef = useRef(null);
  const bellStrikeTimerRef = useRef(null);
  const lockedDoorTimerRef = useRef(null);
  const doorZoomTimerRef = useRef(null);
  const bedZoomTimerRef = useRef(null);
  const idleTimerRef = useRef(null);
  const knockPulseTimerRef = useRef(null);
  const stayTimerRef = useRef(null);
  const checkoutTimerRef = useRef(null);
  const copyFadeTimerRef = useRef(null);
  const ghostTimerRef = useRef(null);
  const blackoutTimerRef = useRef(null);
  const scareAudioRef = useRef(null);
  const hasRedirectedRef = useRef(false);
  const lastFocusedHotspotRef = useRef(null);

  const isFinalCallRinging = Boolean(
    progress.clockRestored &&
      progress.keyRestored &&
      !progress.finalCallAnswered &&
      !isBlackoutActive
  );

  const isPhoneRingingNow = isBlackoutActive || isFinalCallRinging;
  const isDialoguePanelOpen =
    activePanel === 'telephone' || activePanel === 'locked-box';

  useEffect(() => {
    onPlayDoorCloseLock();

    welcomeTimerRef.current = window.setTimeout(() => {
      setShowWelcome(false);
    }, WELCOME_HIDE_MS);

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    entryFlickerTimerRef.current = window.setTimeout(
      () => {
        setIsEntryFlickering(false);
        setIsLampDimmed(true);
      },
      prefersReducedMotion ? 450 : 1850
    );

    return () => {
      [
        welcomeTimerRef,
        entryFlickerTimerRef,
        portraitGlowTimerRef,
        portraitGlowEndTimerRef,
        bellTimerRef,
        bellStrikeTimerRef,
        lockedDoorTimerRef,
        doorZoomTimerRef,
        bedZoomTimerRef,
        idleTimerRef,
        knockPulseTimerRef,
        stayTimerRef,
        checkoutTimerRef,
        copyFadeTimerRef,
        ghostTimerRef,
        blackoutTimerRef,
      ].forEach((ref) => {
        if (ref.current !== null) window.clearTimeout(ref.current);
      });
      if (scareAudioRef.current) {
        scareAudioRef.current.stop();
        scareAudioRef.current = null;
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      onStopRain?.();
      onCleanupAudio();
    };
  }, [onCleanupAudio, onPlayDoorCloseLock, onStopRain]);

  // Continuous rain loop in bedroom; auto-duck during phone & tape dialogue
  useEffect(() => {
    if (!isSoundEnabled || isCheckingOut) {
      onStopRain?.();
      return undefined;
    }

    onStartRain?.(isDialoguePanelOpen ? 0.06 : 0.22);
    return undefined;
  }, [isCheckingOut, isDialoguePanelOpen, isSoundEnabled, onStartRain, onStopRain]);

  useEffect(() => {
    if (isSoundEnabled && !isCheckingOut) {
      onSetRainVolume?.(isDialoguePanelOpen ? 0.06 : 0.22);
    }
  }, [isCheckingOut, isDialoguePanelOpen, isSoundEnabled, onSetRainVolume]);

  // Synchronize ringing telephone during blackout OR optional final call
  useEffect(() => {
    if (isPhoneRingingNow && activePanel !== 'telephone' && isSoundEnabled) {
      onStartTelephoneRing();
    } else {
      onStopTelephoneRing();
    }
  }, [
    activePanel,
    isPhoneRingingNow,
    isSoundEnabled,
    onStartTelephoneRing,
    onStopTelephoneRing,
  ]);

  // Synchronize ticking pendulum sound once clock wakes at 4:05
  useEffect(() => {
    if (progress.clockRestored && isSoundEnabled && !isCheckingOut) {
      onStartNormalClockTick();
    } else {
      onStopNormalClockTick();
    }
  }, [
    isCheckingOut,
    isSoundEnabled,
    onStartNormalClockTick,
    onStopNormalClockTick,
    progress.clockRestored,
  ]);

  // Occasional subtle distant thunder & floorboard creaks while exploring
  useEffect(() => {
    if (
      !isSoundEnabled ||
      isDialoguePanelOpen ||
      isBlackoutActive ||
      isCheckingOut ||
      reduceEffects
    ) {
      return undefined;
    }

    const thunderTimer = window.setInterval(() => {
      onPlayDistantThunder?.();
    }, THUNDER_INTERVAL_MS);

    const floorboardTimer = window.setInterval(() => {
      if (activePanel === null) {
        onPlayFloorboardCreak?.();
      }
    }, FLOORBOARD_INTERVAL_MS);

    return () => {
      window.clearInterval(thunderTimer);
      window.clearInterval(floorboardTimer);
    };
  }, [
    activePanel,
    isBlackoutActive,
    isCheckingOut,
    isDialoguePanelOpen,
    isSoundEnabled,
    onPlayDistantThunder,
    onPlayFloorboardCreak,
    reduceEffects,
  ]);

  // Occasional subtle door knocking behind locked exit door
  useEffect(() => {
    if (
      progress.doorUnlocked ||
      activePanel !== null ||
      isBlackoutActive ||
      isCheckingOut
    ) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      setDoorKnockPulse(true);
      onPlayDoorKnock?.();
      if (knockPulseTimerRef.current !== null) {
        window.clearTimeout(knockPulseTimerRef.current);
      }
      knockPulseTimerRef.current = window.setTimeout(() => {
        setDoorKnockPulse(false);
      }, 1300);
    }, DOOR_KNOCK_INTERVAL_MS);

    return () => window.clearInterval(interval);
  }, [
    activePanel,
    isBlackoutActive,
    isCheckingOut,
    onPlayDoorKnock,
    progress.doorUnlocked,
  ]);

  // Inactivity whisper ("Still here?")
  const resetIdleWhisperTimer = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
    }
    if (activePanel !== null || isCheckingOut || returnStayOverlay) return;

    idleTimerRef.current = window.setTimeout(() => {
      setBellMessageVisible(true);
      if (bellTimerRef.current !== null) {
        window.clearTimeout(bellTimerRef.current);
      }
      bellTimerRef.current = window.setTimeout(() => {
        setBellMessageVisible(false);
      }, BELL_MESSAGE_MS);
    }, IDLE_WHISPER_DELAY_MS);
  }, [activePanel, isCheckingOut, returnStayOverlay]);

  useEffect(() => {
    resetIdleWhisperTimer();
    return () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
    };
  }, [resetIdleWhisperTimer]);

  const guidedHotspotId = useMemo(
    () => getGuidedHotspotId(progress, isBlackoutActive),
    [isBlackoutActive, progress]
  );

  const contextualHint = useMemo(
    () => getContextualHint(progress, isBlackoutActive),
    [isBlackoutActive, progress]
  );

  const handleStagePointerMove = useCallback(
    (event) => {
      resetIdleWhisperTimer();
      const el = stageRef.current;
      if (!el) return;
      const { clientX, clientY } = event;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      rafRef.current = window.requestAnimationFrame(() => {
        const nx = (clientX / window.innerWidth) * 2 - 1;
        const ny = (clientY / window.innerHeight) * 2 - 1;
        el.style.setProperty('--room-eye-x', nx.toFixed(3));
        el.style.setProperty('--room-eye-y', ny.toFixed(3));
        rafRef.current = null;
      });
    },
    [resetIdleWhisperTimer]
  );

  // Gradually return portrait eyes to center when cursor leaves room stage
  const handleStagePointerLeave = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty('--room-eye-x', '0');
    el.style.setProperty('--room-eye-y', '0');
  }, []);

  const handleClosePanel = useCallback(() => {
    setIsBedZooming(false);
    setActivePanel(null);
    const triggerEl = lastFocusedHotspotRef.current;
    if (triggerEl && typeof triggerEl.focus === 'function') {
      window.requestAnimationFrame(() => {
        triggerEl.focus();
      });
    }
  }, []);

  const handleSelectHotspot = useCallback(
    (hotspot) => {
      resetIdleWhisperTimer();
      if (isBlackoutActive && hotspot.id !== 'telephone') return;
      if (isCheckingOut || isDoorZooming || isBedZooming) return;

      if (hotspot.interactionType === 'toggle-lamp') {
        onPlayMechanicalClick?.();
        const switchingOn = isLampDimmed;
        setIsLampDimmed((prev) => !prev);

        if (switchingOn && !hasPortraitGlowTriggeredRef.current && !reduceEffects) {
          const prefersReducedMotion = window.matchMedia?.(
            '(prefers-reduced-motion: reduce)'
          ).matches;
          if (!prefersReducedMotion) {
            hasPortraitGlowTriggeredRef.current = true;
            portraitGlowTimerRef.current = window.setTimeout(() => {
              setIsPortraitGlowing(true);
            }, 5000);
            portraitGlowEndTimerRef.current = window.setTimeout(() => {
              setIsPortraitGlowing(false);
            }, 5400);
          }
        }
        return;
      }

      if (hotspot.interactionType === 'ring-bell') {
        onPlayBell();
        setShowWelcome(false);
        setLockedDoorVisible(false);
        setBellMessageVisible(true);
        setIsBellStriking(true);

        if (bellStrikeTimerRef.current !== null) {
          window.clearTimeout(bellStrikeTimerRef.current);
        }
        bellStrikeTimerRef.current = window.setTimeout(() => {
          setIsBellStriking(false);
        }, 620);

        if (bellTimerRef.current !== null) {
          window.clearTimeout(bellTimerRef.current);
        }
        bellTimerRef.current = window.setTimeout(() => {
          setBellMessageVisible(false);
        }, BELL_MESSAGE_MS);
        return;
      }

      lastFocusedHotspotRef.current = document.activeElement;
      setShowHint(false);

      if (hotspot.id === 'door') {
        if (!progress.doorUnlocked) {
          setShowWelcome(false);
          setBellMessageVisible(false);
          setLockedDoorVisible(true);

          if (lockedDoorTimerRef.current !== null) {
            window.clearTimeout(lockedDoorTimerRef.current);
          }
          lockedDoorTimerRef.current = window.setTimeout(() => {
            setLockedDoorVisible(false);
          }, LOCKED_DOOR_MESSAGE_MS);
          return;
        }

        setShowWelcome(false);
        setBellMessageVisible(false);
        setLockedDoorVisible(false);
        setIsDoorZooming(true);

        const prefersReducedMotion = window.matchMedia?.(
          '(prefers-reduced-motion: reduce)'
        ).matches;

        if (doorZoomTimerRef.current !== null) {
          window.clearTimeout(doorZoomTimerRef.current);
        }
        doorZoomTimerRef.current = window.setTimeout(
          () => {
            setActivePanel('door');
          },
          prefersReducedMotion ? 160 : 620
        );
        return;
      }

      if (hotspot.id === 'bed') {
        if (progress.hiddenBoxDiscovered && !progress.keyRestored) {
          setActivePanel('locked-box');
          return;
        }

        // Stage 1: Smoothly zoom towards the actual bed in Room 404 before crouching
        setShowWelcome(false);
        setBellMessageVisible(false);
        setLockedDoorVisible(false);
        setIsBedZooming(true);

        const prefersReducedMotion = window.matchMedia?.(
          '(prefers-reduced-motion: reduce)'
        ).matches;

        if (bedZoomTimerRef.current !== null) {
          window.clearTimeout(bedZoomTimerRef.current);
        }
        bedZoomTimerRef.current = window.setTimeout(
          () => {
            setActivePanel('bed-search');
          },
          prefersReducedMotion ? 150 : 720
        );
        return;
      }

      setActivePanel(hotspot.id);
    },
    [
      isBedZooming,
      isBlackoutActive,
      isLampDimmed,
      reduceEffects,
      isCheckingOut,
      isDoorZooming,
      onPlayBell,
      onPlayMechanicalClick,
      progress.doorUnlocked,
      progress.hiddenBoxDiscovered,
      progress.keyRestored,
      resetIdleWhisperTimer,
    ]
  );

  // Progression callbacks
  const handleGuestbookRead = useCallback(() => {
    onUpdateProgress({ guestbookRead: true });
  }, [onUpdateProgress]);

  const handleMirrorClue = useCallback(() => {
    onUpdateProgress({ mirrorClueDiscovered: true });
  }, [onUpdateProgress]);

  const handleTriggerBlackout = useCallback(() => {
    setActivePanel(null);
    setShowWelcome(false);
    setBellMessageVisible(false);
    onUpdateProgress({ clockActivated: true });
    setIsBlackoutActive(true);
    onPlayPowerDown();
  }, [onPlayPowerDown, onUpdateProgress]);

  const handleCompleteTransmission = useCallback(() => {
    onStopTelephoneRing();
    onUpdateProgress({ telephoneTransmissionReceived: true });
    setIsBlackoutActive(false);
    setIsLampDimmed(true);
    onRestoreBedroomAmbience();
  }, [onRestoreBedroomAmbience, onStopTelephoneRing, onUpdateProgress]);

  const handleCompleteFinalCall = useCallback(() => {
    onStopTelephoneRing();
    onUpdateProgress({ finalCallAnswered: true });
  }, [onStopTelephoneRing, onUpdateProgress]);

  const handleDiscoverBox = useCallback(() => {
    setIsBedZooming(false);
    onUpdateProgress({ hiddenBoxDiscovered: true });
    setActivePanel('locked-box');
  }, [onUpdateProgress]);

  const handleBeginBedReverseReturn = useCallback(() => {
    setIsBedZooming(false);
  }, []);

  const handleCalendarDiscover = useCallback(() => {
    onUpdateProgress({ calendarCodeDiscovered: true });
  }, [onUpdateProgress]);

  const handleBoxUnlocked = useCallback(() => {
    onUpdateProgress({ boxUnlocked: true });
  }, [onUpdateProgress]);

  const handleRecordingComplete = useCallback(() => {
    onUpdateProgress({ recordingHeard: true });
  }, [onUpdateProgress]);

  const handleNoteUnfolded = useCallback(() => {
    onUpdateProgress({ noteUnfolded: true });
  }, [onUpdateProgress]);

  const handleKeyRestored = useCallback(() => {
    onUpdateProgress({
      keyRestored: true,
      clockRestored: true,
      doorUnlocked: true,
    });
  }, [onUpdateProgress]);

  const clearCheckoutTimers = useCallback(() => {
    if (checkoutTimerRef.current !== null) {
      window.clearTimeout(checkoutTimerRef.current);
      checkoutTimerRef.current = null;
    }
    if (copyFadeTimerRef.current !== null) {
      window.clearTimeout(copyFadeTimerRef.current);
      copyFadeTimerRef.current = null;
    }
    if (ghostTimerRef.current !== null) {
      window.clearTimeout(ghostTimerRef.current);
      ghostTimerRef.current = null;
    }
    if (blackoutTimerRef.current !== null) {
      window.clearTimeout(blackoutTimerRef.current);
      blackoutTimerRef.current = null;
    }
    if (scareAudioRef.current) {
      scareAudioRef.current.stop();
      scareAudioRef.current = null;
    }
  }, []);

  const handleGoHomeEnding = useCallback(() => {
    if (isCheckingOut) return;
    setIsCheckingOut(true);
    hasRedirectedRef.current = false;
    markGuestCheckedOut();
    onSilenceAmbience?.();
    onStopNormalClockTick?.();

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    clearCheckoutTimers();

    // 1. Accessibility: skip scare entirely when reduced motion is enabled
    if (prefersReducedMotion) {
      checkoutTimerRef.current = window.setTimeout(() => {
        if (!hasRedirectedRef.current) {
          hasRedirectedRef.current = true;
          onGoHomeComplete();
        }
      }, GO_HOME_REDUCED_MS);
      return;
    }

    // 2. Accessibility: visitor selected Safe Mode before entering hotel
    if (isScareDisabled) {
      checkoutTimerRef.current = window.setTimeout(() => {
        if (!hasRedirectedRef.current) {
          hasRedirectedRef.current = true;
          onGoHomeComplete();
        }
      }, GO_HOME_DELAY_MS);
      return;
    }

    // 3. Cinematic Horror Sequence:
    // Messages 1, 2, 3 appear sequentially (0.9s, 3.0s, 5.0s)
    // At 6.8s: fade text into complete darkness
    copyFadeTimerRef.current = window.setTimeout(() => {
      setFadeCheckoutCopy(true);
    }, 6800);

    // At 7.6s (brief darkness hold): reveal ghost figure & synchronized Web Audio effect
    ghostTimerRef.current = window.setTimeout(() => {
      setShowGhostScare(true);
      scareAudioRef.current = playCinematicScareAudio(isSoundEnabled);
    }, 7600);

    // At 9.0s: fade back to complete darkness (ghost sequence is ~1.5s)
    blackoutTimerRef.current = window.setTimeout(() => {
      setIsCheckoutBlackout(true);
    }, 9000);

    // At 9.25s: automatically redirect to homepage
    checkoutTimerRef.current = window.setTimeout(() => {
      if (!hasRedirectedRef.current) {
        hasRedirectedRef.current = true;
        onGoHomeComplete();
      }
    }, 9250);
  }, [
    clearCheckoutTimers,
    isCheckingOut,
    isScareDisabled,
    isSoundEnabled,
    onGoHomeComplete,
    onSilenceAmbience,
    onStopNormalClockTick,
  ]);

  const handleSkipCheckout = useCallback(() => {
    clearCheckoutTimers();
    if (!hasRedirectedRef.current) {
      hasRedirectedRef.current = true;
      onGoHomeComplete();
    }
  }, [clearCheckoutTimers, onGoHomeComplete]);

  const handleReturnToRoomEnding = useCallback(() => {
    setActivePanel(null);
    setIsDoorZooming(false);
    onStopNormalClockTick();
    onUpdateProgress({ clockRestored: false });
    appendVoluntaryReturnEntry();
    onPlayDoorCloseLock();
    setReturnStayOverlay(true);

    if (stayTimerRef.current !== null) {
      window.clearTimeout(stayTimerRef.current);
    }
    stayTimerRef.current = window.setTimeout(() => {
      setReturnStayOverlay(false);
    }, RETURN_STAY_MS);
  }, [onPlayDoorCloseLock, onStopNormalClockTick, onUpdateProgress]);

  const updatePhoneDirection = useCallback(() => {
    if (!isPhoneRingingNow || activePanel === 'telephone') {
      setPhoneDirection(null);
      return;
    }

    const viewport = viewportRef.current;
    const phoneEl = viewport?.querySelector('[data-hotspot-id="telephone"]');
    if (!viewport || !phoneEl) {
      setPhoneDirection(null);
      return;
    }

    // Only show directional indicator in mobile horizontal panoramic view
    if (viewport.scrollWidth <= viewport.clientWidth + 4) {
      setPhoneDirection(null);
      return;
    }

    const viewRect = viewport.getBoundingClientRect();
    const phoneRect = phoneEl.getBoundingClientRect();
    const edgeMargin = 24;

    if (phoneRect.right < viewRect.left + edgeMargin) {
      setPhoneDirection('left');
    } else if (phoneRect.left > viewRect.right - edgeMargin) {
      setPhoneDirection('right');
    } else {
      setPhoneDirection(null);
    }
  }, [activePanel, isPhoneRingingNow]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(updatePhoneDirection);
    window.addEventListener('resize', updatePhoneDirection);
    window.addEventListener('orientationchange', updatePhoneDirection);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updatePhoneDirection);
      window.removeEventListener('orientationchange', updatePhoneDirection);
    };
  }, [updatePhoneDirection]);

  const handleViewportScroll = useCallback(() => {
    if (showSwipeHint) setShowSwipeHint(false);
    updatePhoneDirection();
  }, [showSwipeHint, updatePhoneDirection]);

  const activeSimpleHotspot =
    activePanel === 'portrait'
      ? BEDROOM_HOTSPOTS.find((h) => h.id === 'portrait')
      : null;

  return (
    <section
      className={`scene-bedroom${isLampDimmed ? ' scene-bedroom--dimmed' : ''}${
        isBlackoutActive ? ' scene-bedroom--blackout' : ''
      }${progress.clockRestored ? ' scene-bedroom--restored' : ''}${
        isDoorZooming ? ' scene-bedroom--door-zoom' : ''
      }${isBedZooming ? ' scene-bedroom--bed-zoom' : ''}${
        reduceEffects ? ' scene-bedroom--reduced' : ''
      }`}
      aria-label="Scene 4: Room 404 Bedroom"
    >
      <TopControlsLayer
        immediate
        onReturnHome={onReturnHome}
        isSoundEnabled={isSoundEnabled}
        onToggleSound={onToggleSound}
        disabled={isCheckingOut}
      />

      <main
        ref={stageRef}
        className="bedroom-stage"
        onPointerMove={handleStagePointerMove}
        onPointerLeave={handleStagePointerLeave}
        aria-label="Explore Room 404"
      >
        <div ref={viewportRef} className="bedroom-viewport" onScroll={handleViewportScroll}>
          <div className="bedroom-canvas">
            <img
              src="/images/room-404-wide.png"
              alt="Victorian Gothic interior of Room 404 with a guestbook, rotary telephone, bell, vanity mirror, wall clock, calendar, bed, portrait, bedside lamp, and exit door"
              className="bedroom-canvas__image"
              draggable="false"
            />


            <ClockWallOverlay clockRestored={progress.clockRestored} />
            <WindowSilhouetteOverlay />
            <PortraitEyesOverlay
              frozen={progress.clockRestored}
              isGlowing={isPortraitGlowing && !reduceEffects}
            />

            <RoomAtmosphereLayer
              isLampDimmed={isLampDimmed}
              isEntryFlickering={isEntryFlickering && !reduceEffects}
              isBlackoutActive={isBlackoutActive}
              isRoomRestored={progress.clockRestored}
              doorKnockPulse={doorKnockPulse}
            />

            <RoomHotspotsOverlay
              hotspots={BEDROOM_HOTSPOTS}
              guidedHotspotId={guidedHotspotId}
              showAllObjects={showAllObjects}
              isLampDimmed={isLampDimmed}
              isPhoneRingingNow={isPhoneRingingNow}
              isBellStriking={isBellStriking}
              isBlackoutActive={isBlackoutActive}
              onSelect={handleSelectHotspot}
            />
          </div>
        </div>

        {/* Entrance whisper */}
        <div
          className={`bedroom-caption${
            showWelcome ? ' bedroom-caption--visible' : ''
          }`}
          aria-live="polite"
        >
          <p className="bedroom-caption__text">
            Make yourself comfortable. You might be here for a while...
          </p>
        </div>

        {/* Reception bell & inactivity whisper */}
        <div
          className={`bedroom-bell-whisper${
            bellMessageVisible ? ' bedroom-bell-whisper--visible' : ''
          }`}
          aria-live="polite"
        >
          <p className="bedroom-bell-whisper__text">Still here?</p>
        </div>

        {/* Locked exit door whisper */}
        <div
          className={`bedroom-caption bedroom-locked-whisper${
            lockedDoorVisible ? ' bedroom-caption--visible' : ''
          }`}
          aria-live="polite"
        >
          <p className="bedroom-caption__text">
            The door is locked. Something is missing...
          </p>
        </div>

        {/* Subtle exploration, object discovery, and atmosphere controls */}
        {!isCheckingOut &&
          !returnStayOverlay &&
          !isDoorZooming &&
          !isBedZooming &&
          activePanel === null && (
            <div className="bedroom-hint-wrap">
              <div className="bedroom-assist-row">
                <button
                  type="button"
                  className="bedroom-hint-btn"
                  onClick={() => setShowHint((prev) => !prev)}
                  aria-expanded={showHint}
                >
                  {showHint ? 'Hide Hint' : 'Hint'}
                </button>
                <button
                  type="button"
                  className={`bedroom-hint-btn${
                    showAllObjects ? ' bedroom-hint-btn--active' : ''
                  }`}
                  onClick={() => setShowAllObjects((prev) => !prev)}
                  aria-pressed={showAllObjects}
                >
                  {showAllObjects
                    ? 'Hide Interactive Objects'
                    : 'Show Interactive Objects'}
                </button>
              </div>
              {showHint && (
                <p className="bedroom-hint-bubble" role="status">
                  {contextualHint}
                </p>
              )}
            </div>
          )}

        {showSwipeHint && !showWelcome && !isBlackoutActive && (
          <p className="bedroom-mobile-hint" aria-hidden="true">
            Swipe horizontally to explore Room 404 →
          </p>
        )}

        {phoneDirection && (
          <div
            className={`bedroom-phone-arrow bedroom-phone-arrow--${phoneDirection}`}
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d={phoneDirection === 'left' ? 'M15 5L8 12L15 19' : 'M9 5L16 12L9 19'}
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}
      </main>

      {activePanel === 'guestbook' && (
        <GuestbookPanel
          onReadComplete={handleGuestbookRead}
          onPlayPageTurn={onPlayPageTurn}
          onClose={handleClosePanel}
        />
      )}

      {activePanel === 'mirror' && (
        <MirrorPanel
          guestbookRead={progress.guestbookRead}
          onClueDiscovered={handleMirrorClue}
          onPlayShimmer={onPlayMirrorShimmer}
          onClose={handleClosePanel}
        />
      )}

      {activePanel === 'clock' && (
        <ClockPanel
          mirrorClueDiscovered={progress.mirrorClueDiscovered}
          clockActivated={progress.clockActivated}
          clockRestored={progress.clockRestored}
          onPlayClockError={onPlayClockError}
          onPlayDistortedTick={onPlayDistortedTick}
          onTriggerBlackout={handleTriggerBlackout}
          onClose={handleClosePanel}
        />
      )}

      {activePanel === 'telephone' && (
        <TelephonePanel
          isBlackoutActive={isBlackoutActive}
          transmissionReceived={progress.telephoneTransmissionReceived}
          isFinalCallActive={isFinalCallRinging}
          finalCallAnswered={progress.finalCallAnswered}
          onPlayTransmission={onPlayTelephoneTransmission}
          onStopTransmission={onStopTelephoneTransmission}
          onStartStatic={onStartTelephoneStatic}
          onStopStatic={onStopTelephoneStatic}
          onCompleteTransmission={handleCompleteTransmission}
          onCompleteFinalCall={handleCompleteFinalCall}
          onClose={handleClosePanel}
        />
      )}

      {activePanel === 'bed-search' && (
        <BedSearchPanel
          telephoneTransmissionReceived={
            progress.telephoneTransmissionReceived
          }
          onDiscoverBox={handleDiscoverBox}
          onBeginReverseReturn={handleBeginBedReverseReturn}
          onClose={handleClosePanel}
        />
      )}

      {activePanel === 'locked-box' && (
        <LockedBoxPanel
          boxUnlocked={progress.boxUnlocked}
          recordingHeard={progress.recordingHeard}
          noteUnfolded={progress.noteUnfolded}
          keyRestored={progress.keyRestored}
          onPlayUnlock={onPlayBoxUnlock}
          onPlayMechanicalClick={onPlayMechanicalClick}
          onPlayPageTurn={onPlayPageTurn}
          onStartTapeHiss={onStartTapeHiss}
          onStopTapeHiss={onStopTapeHiss}
          onSilenceAmbience={onSilenceAmbience}
          onRestoreAmbience={onRestoreBedroomAmbience}
          onBoxUnlocked={handleBoxUnlocked}
          onRecordingComplete={handleRecordingComplete}
          onNoteUnfolded={handleNoteUnfolded}
          onOpenKeyPuzzle={() => setActivePanel('key-puzzle')}
          onClose={handleClosePanel}
        />
      )}

      {activePanel === 'calendar' && (
        <CalendarPanel
          onDiscoverCode={handleCalendarDiscover}
          onClose={handleClosePanel}
        />
      )}

      {activePanel === 'key-puzzle' && (
        <KeyPuzzlePanel
          onPlaySnap={onPlayKeySnap}
          onPlayRestored={onPlayKeyRestored}
          onKeyRestored={handleKeyRestored}
          onClose={handleClosePanel}
        />
      )}

      {activePanel === 'door' && (
        <DoorEndingPanel
          isExitingToLight={isCheckingOut}
          onPlayDoorUnlock={onPlayDoorUnlock}
          onPlayDoorCreak={onPlayDoorCreak}
          onGoHome={handleGoHomeEnding}
          onReturnToRoom={handleReturnToRoomEnding}
        />
      )}

      {activeSimpleHotspot && (
        <InteractionPanel
          hotspot={activeSimpleHotspot}
          progress={progress}
          onClose={handleClosePanel}
        />
      )}

      {/* Ending 1: Return to the Room brief darkness + eyes + "We knew you'd stay." */}
      {returnStayOverlay && (
        <div
          className="bedroom-stay-overlay"
          role="status"
          aria-live="polite"
        >
          <p className="bedroom-stay-overlay__text">We knew you&apos;d stay.</p>
        </div>
      )}

      {/* Ending 2: Go Home cinematic dark fade + sequential parting lines */}
      {isCheckingOut && (
        <div
          className={`bedroom-checkout-overlay${
            isCheckoutBlackout ? ' bedroom-checkout-overlay--blackout' : ''
          }`}
          role="status"
          aria-live="polite"
        >
          <div
            className={`bedroom-checkout-overlay__copy${
              fadeCheckoutCopy ? ' bedroom-checkout-overlay__copy--faded' : ''
            }`}
          >
            <p className="bedroom-checkout-overlay__line bedroom-checkout-overlay__line--1">
              Did you really think you found your way back?
            </p>
            <p className="bedroom-checkout-overlay__line bedroom-checkout-overlay__line--2">
              You may leave the hotel.
            </p>
            <p className="bedroom-checkout-overlay__line bedroom-checkout-overlay__line--3">
              But the hotel never leaves you.
            </p>
          </div>

          {/* Procedural Vector Ghost Jump Scare */}
          {showGhostScare && !isScareDisabled && (
            <ProceduralGhost />
          )}

          <button
            type="button"
            className="bedroom-checkout-overlay__skip"
            onClick={handleSkipCheckout}
            aria-label="Skip ending sequence"
          >
            Skip »
          </button>
        </div>
      )}
    </section>
  );
}
