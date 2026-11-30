import { useCallback, useEffect, useRef, useState } from 'react';
import { OrnateButton } from '../OrnateButton';
import './LockedBoxPanel.css';

const CORRECT_CODE = '0404';

const EVELYN_RECORDING_STEPS = [
  { text: '[Recording begins. Tape hiss.]', stageNote: true, pauseAfterMs: 1800 },
  {
    text: '"If you\'re hearing this... then someone finally found my box."',
    pauseAfterMs: 2500,
  },
  { text: '"My name is Evelyn."', pauseAfterMs: 1700 },
  {
    text: '"I came here looking for a page that no longer existed."',
    pauseAfterMs: 2200,
  },
  { text: '"Just like you."', pauseAfterMs: 1900 },
  {
    text: '"At first, I thought this was an ordinary hotel. A strange one, perhaps."',
    pauseAfterMs: 2500,
  },
  {
    text: '"But every morning, the calendar said April fourth."',
    pauseAfterMs: 2200,
  },
  {
    text: '"Every clock stopped at four minutes past four."',
    pauseAfterMs: 2100,
  },
  {
    text: '"And every guest who tried to leave was given another room."',
    pauseAfterMs: 2500,
  },
  { text: '[Brief pause.]', stageNote: true, pauseAfterMs: 1700 },
  { text: '"That\'s when I understood."', pauseAfterMs: 1800 },
  {
    text: '"This hotel isn\'t a place on any map."',
    pauseAfterMs: 2000,
  },
  {
    text: '"It\'s where lost pages go. Forgotten links. Abandoned memories."',
    pauseAfterMs: 2700,
  },
  {
    text: '"And sometimes... people who were only trying to find their way home."',
    pauseAfterMs: 2800,
  },
  {
    text: '"The receptionist knew the way out all along."',
    pauseAfterMs: 2300,
  },
  { text: '"The keys he gives us are false."', pauseAfterMs: 2100 },
  { text: '"I found the real key."', pauseAfterMs: 1900 },
  {
    text: '"But the hotel knew what I was planning."',
    pauseAfterMs: 2200,
  },
  {
    text: '"So I broke it into four pieces and hid them here."',
    pauseAfterMs: 2400,
  },
  {
    text: '"I knew the hotel would keep searching for a complete key."',
    pauseAfterMs: 2500,
  },
  {
    text: '"I hoped it would overlook the fragments."',
    pauseAfterMs: 2300,
  },
  {
    text: '[Longer pause. Subtle tape distortion.]',
    stageNote: true,
    distortion: true,
    pauseAfterMs: 2400,
  },
  { text: '"I couldn\'t finish what I started."', pauseAfterMs: 2100 },
  { text: '"But perhaps you can."', pauseAfterMs: 1900 },
  { text: '"Put the pieces together."', pauseAfterMs: 2000 },
  {
    text: '"When the clock moves again, the door will remember where it leads."',
    pauseAfterMs: 2800,
  },
  { text: '"And when you finally leave..."', pauseAfterMs: 2100 },
  {
    text: '"Please don\'t let this be another forgotten page."',
    pauseAfterMs: 2400,
  },
  { text: '[Brief silence.]', stageNote: true, silence: true, pauseAfterMs: 2000 },
  { text: '"Find your way home."', pauseAfterMs: 2300 },
  { text: '[Recording ends. Mechanical click.]', stageNote: true, pauseAfterMs: 1400 },
];

/**
 * LockedBoxPanel
 * Full-screen wooden keepsake box interaction:
 * 1) Mechanical 4-wheel brass combination lock (0404) + lid reveal + ambience silence
 * 2) Automatic portable cassette recorder playing Evelyn's full message
 * 3) Illuminated folded handwritten note unfolding to reveal the 4 key fragments
 */
export function LockedBoxPanel({
  boxUnlocked,
  recordingHeard = false,
  noteUnfolded = false,
  keyRestored,
  onPlayUnlock,
  onPlayMechanicalClick,
  onPlayPageTurn,
  onStartTapeHiss,
  onStopTapeHiss,
  onSilenceAmbience,
  onRestoreAmbience,
  onBoxUnlocked,
  onRecordingComplete,
  onNoteUnfolded,
  onOpenKeyPuzzle,
  onClose,
}) {
  const [digits, setDigits] = useState([0, 0, 0, 0]);
  const [errorMsg, setErrorMsg] = useState('');

  // stages: 'locked' | 'opening' | 'recording' | 'note-folded' | 'note-unfolded' | 'restored'
  const [boxStage, setBoxStage] = useState(() => {
    if (keyRestored) return 'restored';
    if (!boxUnlocked) return 'locked';
    if (!recordingHeard) return 'recording';
    if (!noteUnfolded) return 'note-folded';
    return 'note-unfolded';
  });

  const [stepIndex, setStepIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const returnRef = useRef(null);
  const openTimerRef = useRef(null);
  const playbackTimerRef = useRef(null);

  useEffect(() => {
    returnRef.current?.focus();

    return () => {
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
      if (playbackTimerRef.current !== null) {
        window.clearTimeout(playbackTimerRef.current);
      }
      onStopTapeHiss?.();
      onRestoreAmbience?.();
    };
  }, [onRestoreAmbience, onStopTapeHiss]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && boxStage !== 'opening') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [boxStage, onClose]);

  const finishRecording = useCallback(() => {
    if (playbackTimerRef.current !== null) {
      window.clearTimeout(playbackTimerRef.current);
      playbackTimerRef.current = null;
    }
    onStopTapeHiss?.();
    onPlayMechanicalClick?.();
    onRecordingComplete?.();
    setBoxStage(noteUnfolded ? 'note-unfolded' : 'note-folded');
  }, [
    noteUnfolded,
    onPlayMechanicalClick,
    onRecordingComplete,
    onStopTapeHiss,
  ]);

  // Step-by-step cinematic subtitle playback while cassette tape plays
  useEffect(() => {
    if (boxStage !== 'recording') {
      onStopTapeHiss?.();
      return undefined;
    }

    if (isPaused) {
      onStopTapeHiss?.();
      return undefined;
    }

    const currentBeat = EVELYN_RECORDING_STEPS[stepIndex];
    if (!currentBeat) {
      finishRecording();
      return undefined;
    }

    if (currentBeat.silence) {
      onStopTapeHiss?.();
    } else {
      onStartTapeHiss?.();
    }

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const waitMs = prefersReducedMotion
      ? Math.min(700, currentBeat.pauseAfterMs)
      : currentBeat.pauseAfterMs;

    playbackTimerRef.current = window.setTimeout(() => {
      if (stepIndex + 1 >= EVELYN_RECORDING_STEPS.length) {
        finishRecording();
      } else {
        setStepIndex((prev) => prev + 1);
      }
    }, waitMs);

    return () => {
      if (playbackTimerRef.current !== null) {
        window.clearTimeout(playbackTimerRef.current);
      }
    };
  }, [
    boxStage,
    finishRecording,
    isPaused,
    onStartTapeHiss,
    onStopTapeHiss,
    stepIndex,
  ]);

  const stepDigit = (idx, delta) => {
    setErrorMsg('');
    onPlayMechanicalClick?.();
    setDigits((prev) =>
      prev.map((d, i) => (i === idx ? (d + delta + 10) % 10 : d))
    );
  };

  const handleDigitInput = (idx, value) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    if (!clean) return;
    setErrorMsg('');
    onPlayMechanicalClick?.();
    setDigits((prev) => prev.map((d, i) => (i === idx ? Number(clean) : d)));
  };

  const handleUnlock = (event) => {
    event.preventDefault();
    const attempt = digits.join('');
    if (attempt === CORRECT_CODE) {
      setErrorMsg('');
      onPlayMechanicalClick?.();
      onPlayUnlock?.();
      onSilenceAmbience?.();
      onBoxUnlocked();
      setBoxStage('opening');

      const prefersReducedMotion = window.matchMedia?.(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      openTimerRef.current = window.setTimeout(
        () => {
          onPlayMechanicalClick?.();
          setStepIndex(0);
          setIsPaused(false);
          setBoxStage('recording');
        },
        prefersReducedMotion ? 500 : 1450
      );
    } else {
      onPlayMechanicalClick?.();
      setErrorMsg('That date means nothing here.');
    }
  };

  const handleReplay = () => {
    onPlayMechanicalClick?.();
    setStepIndex(0);
    setIsPaused(false);
    setBoxStage('recording');
  };

  const handleTogglePause = () => {
    onPlayMechanicalClick?.();
    setIsPaused((prev) => !prev);
  };

  const handleUnfoldNote = () => {
    onPlayPageTurn?.();
    onNoteUnfolded?.();
    setBoxStage('note-unfolded');
  };

  const currentBeat = EVELYN_RECORDING_STEPS[stepIndex] || null;
  const isTapeSpinning = boxStage === 'recording' && !isPaused;

  return (
    <section
      className="scene-closeup box-scene"
      role="dialog"
      aria-modal="true"
      aria-label="Hidden Wooden Keepsake Box"
    >
      <div className="box-scene__floor" aria-hidden="true" />
      <div className="box-scene__vignette" aria-hidden="true" />

      <div className="scene-closeup__stage box-scene__stage">
        {boxStage === 'restored' && (
          <p className="closeup-caption">
            The burgundy-velvet box rests silently with Evelyn&apos;s unfolded
            note. The restored golden key is already in your hand.
          </p>
        )}

        {(boxStage === 'locked' || boxStage === 'opening') && (
          <div
            className={`wooden-box-closed${
              boxStage === 'opening' ? ' wooden-box-closed--opening' : ''
            }`}
          >
            <div className="wooden-box-closed__lid" aria-hidden="true" />
            <form className="box-lock-form" onSubmit={handleUnlock}>
              <p className="closeup-caption">
                The day we arrived.
                <br />
                The month that never ended.
              </p>

              <div
                className="box-dials"
                role="group"
                aria-label="Four-wheel brass combination lock"
              >
                {digits.map((digit, idx) => (
                  <div key={idx} className="box-dial">
                    <button
                      type="button"
                      className="box-dial__step"
                      onClick={() => stepDigit(idx, 1)}
                      disabled={boxStage === 'opening'}
                      aria-label={`Increase digit ${idx + 1}`}
                    >
                      ▲
                    </button>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      className="box-dial__value"
                      value={digit}
                      disabled={boxStage === 'opening'}
                      onChange={(e) => handleDigitInput(idx, e.target.value)}
                      aria-label={`Combination digit ${idx + 1}`}
                    />
                    <button
                      type="button"
                      className="box-dial__step"
                      onClick={() => stepDigit(idx, -1)}
                      disabled={boxStage === 'opening'}
                      aria-label={`Decrease digit ${idx + 1}`}
                    >
                      ▼
                    </button>
                  </div>
                ))}
              </div>

              {errorMsg && (
                <p className="box-lock__error" role="alert">
                  {errorMsg}
                </p>
              )}

              <OrnateButton
                type="submit"
                disabled={boxStage === 'opening'}
                ariaLabel="Unlock Box"
              >
                {boxStage === 'opening' ? 'Unlocking...' : 'Unlock'}
              </OrnateButton>
            </form>
          </div>
        )}

        {(boxStage === 'recording' ||
          boxStage === 'note-folded' ||
          boxStage === 'note-unfolded') && (
          <div className="velvet-chest">
            <div className="velvet-chest__rim" aria-hidden="true" />

            <div className="velvet-chest__layout">
              {/* Left compartment: Old Portable Cassette Recorder */}
              <div
                className={`cassette-deck${
                  isTapeSpinning ? ' cassette-deck--playing' : ''
                }`}
              >
                <div className="cassette-deck__top">
                  <span
                    className={`cassette-deck__led${
                      isTapeSpinning ? ' cassette-deck__led--on' : ''
                    }`}
                    aria-hidden="true"
                  />
                  <span className="cassette-deck__label">
                    FOR THE NEXT GUEST
                  </span>
                </div>

                <div className="cassette-window" aria-hidden="true">
                  <div className="cassette-reel cassette-reel--left">
                    <span className="cassette-reel__spokes" />
                  </div>
                  <div className="cassette-bridge" />
                  <div className="cassette-reel cassette-reel--right">
                    <span className="cassette-reel__spokes" />
                  </div>
                </div>

                <div className="cassette-buttons" aria-hidden="true">
                  <span className="cassette-key">REW</span>
                  <span
                    className={`cassette-key cassette-key--play${
                      isTapeSpinning ? ' cassette-key--depressed' : ''
                    }`}
                  >
                    PLAY
                  </span>
                  <span className="cassette-key">FF</span>
                  <span className="cassette-key">STOP</span>
                </div>
              </div>

              {/* Right compartment: Folded/Unfolding Note + 4 Key Fragments */}
              <div className="velvet-compartment-right">
                {boxStage === 'recording' && (
                  <div className="folded-note-resting" aria-hidden="true">
                    <span className="folded-note-resting__seal" />
                    <span className="folded-note-resting__hint">
                      A folded paper waits beneath the cassette deck...
                    </span>
                  </div>
                )}

                {boxStage === 'note-folded' && (
                  <button
                    type="button"
                    className="folded-note-interactive"
                    onClick={handleUnfoldNote}
                  >
                    <span className="folded-note-interactive__flap" />
                    <span className="folded-note-interactive__cta">
                      Click to Unfold Handwritten Note
                    </span>
                  </button>
                )}

                {boxStage === 'note-unfolded' && (
                  <div className="unfolded-revelation">
                    <article className="evelyn-note" aria-label="Evelyn's Handwritten Note">
                      <p>To whoever finds this,</p>
                      <p>You were never meant to stay.</p>
                      <p className="evelyn-note__sig">— Evelyn</p>
                    </article>

                    <div
                      className="revealed-key-fragments"
                      aria-hidden="true"
                    >
                      {[0, 1, 2, 3].map((idx) => (
                        <span
                          key={idx}
                          className={`revealed-key-shard revealed-key-shard--${idx}`}
                        />
                      ))}
                    </div>

                    <p className="closeup-caption">Finish what she started.</p>

                    <OrnateButton
                      onClick={onOpenKeyPuzzle}
                      ariaLabel="Restore the Key"
                    >
                      RESTORE THE KEY
                    </OrnateButton>
                  </div>
                )}
              </div>
            </div>

            {/* Recording Subtitle & Tape Deck Controls */}
            {boxStage === 'recording' && currentBeat && (
              <div className="recorder-subtitles" aria-live="polite">
                <p
                  key={stepIndex}
                  className={`recorder-subtitles__line${
                    currentBeat.stageNote
                      ? ' recorder-subtitles__line--cue'
                      : ''
                  }${
                    currentBeat.distortion
                      ? ' recorder-subtitles__line--distorted'
                      : ''
                  }`}
                >
                  {currentBeat.text}
                </p>

                <div className="recorder-controls">
                  <button
                    type="button"
                    className="puzzle-secondary-btn"
                    onClick={handleTogglePause}
                  >
                    {isPaused ? 'Resume' : 'Pause'}
                  </button>
                  <button
                    type="button"
                    className="puzzle-secondary-btn"
                    onClick={handleReplay}
                  >
                    Replay Recording
                  </button>
                  <button
                    type="button"
                    className="puzzle-secondary-btn"
                    onClick={finishRecording}
                  >
                    Skip Recording
                  </button>
                </div>
              </div>
            )}

            {boxStage !== 'recording' && (
              <div className="recorder-replay-row">
                <button
                  type="button"
                  className="puzzle-secondary-btn"
                  onClick={handleReplay}
                >
                  Replay Recording
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {boxStage !== 'opening' && (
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
