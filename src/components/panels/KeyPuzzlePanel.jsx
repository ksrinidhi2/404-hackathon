import { useCallback, useEffect, useRef, useState } from 'react';
import './KeyPuzzlePanel.css';

const KEY_SLOTS = [
  {
    slotIndex: 0,
    id: 'piece-bow',
    label: 'Ornate Bow',
    viewBox: '0 0 116 120',
    clipX: 0,
    clipW: 116,
  },
  {
    slotIndex: 1,
    id: 'piece-collar',
    label: 'Upper Collar',
    viewBox: '116 0 90 120',
    clipX: 116,
    clipW: 90,
  },
  {
    slotIndex: 2,
    id: 'piece-stem',
    label: 'Engraved Stem',
    viewBox: '206 0 90 120',
    clipX: 206,
    clipW: 90,
  },
  {
    slotIndex: 3,
    id: 'piece-bit',
    label: 'Key Bit & Teeth',
    viewBox: '296 0 104 120',
    clipX: 296,
    clipW: 104,
  },
];

const SHUFFLED_TRAY_ORDER = [2, 0, 3, 1];

/**
 * Shared ornate Victorian golden key artwork rendered inside the burgundy velvet tray.
 */
function AntiqueKeyArtwork({ idPrefix = 'key' }) {
  return (
    <g>
      <defs>
        <linearGradient
          id={`${idPrefix}-gold`}
          x1="0"
          y1="0"
          x2="400"
          y2="120"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#9f7430" />
          <stop offset="32%" stopColor="#f6dc9f" />
          <stop offset="68%" stopColor="#c59448" />
          <stop offset="100%" stopColor="#f5d99e" />
        </linearGradient>
      </defs>
      <circle
        cx="58"
        cy="56"
        r="36"
        stroke={`url(#${idPrefix}-gold)`}
        strokeWidth="10"
        fill="none"
      />
      <circle
        cx="58"
        cy="56"
        r="20"
        stroke="#7b5520"
        strokeWidth="4"
        fill="none"
      />
      <circle cx="58" cy="20" r="5.5" fill={`url(#${idPrefix}-gold)`} />
      <circle cx="58" cy="92" r="5.5" fill={`url(#${idPrefix}-gold)`} />
      <circle cx="22" cy="56" r="5.5" fill={`url(#${idPrefix}-gold)`} />

      <rect
        x="92"
        y="49"
        width="278"
        height="14"
        rx="4"
        fill={`url(#${idPrefix}-gold)`}
      />
      <rect x="128" y="39" width="11" height="34" rx="3" fill="#f3d8a0" />
      <rect x="148" y="42" width="7" height="28" rx="2" fill="#b88d44" />
      <circle cx="248" cy="56" r="4" fill="#684517" />
      <rect x="232" y="45" width="4" height="22" rx="1.5" fill="#f0d397" />
      <rect x="262" y="45" width="4" height="22" rx="1.5" fill="#f0d397" />

      <circle cx="372" cy="56" r="8" fill="#f2d69c" />
      <path
        d="M312 63V102H328V84H340V102H356V63Z"
        fill={`url(#${idPrefix}-gold)`}
        stroke="#76511e"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </g>
  );
}

/**
 * KeyPuzzlePanel
 * Full-screen dark burgundy velvet tray where the four metallic key fragments
 * are snapped together. On completing the 4th piece, dims the environment around
 * the glowing restored key and displays "The key remembers."
 */
export function KeyPuzzlePanel({
  onPlaySnap,
  onPlayRestored,
  onKeyRestored,
  onClose,
}) {
  const [placedSlots, setPlacedSlots] = useState([false, false, false, false]);
  const [selectedPiece, setSelectedPiece] = useState(null);
  const [wrongFeedback, setWrongFeedback] = useState('');
  const [dragState, setDragState] = useState(null);
  const [isRestored, setIsRestored] = useState(false);

  const slotRefs = useRef([]);
  const returnRef = useRef(null);
  const finishTimerRef = useRef(null);

  const placedCount = placedSlots.filter(Boolean).length;

  useEffect(() => {
    returnRef.current?.focus();
    return () => {
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isRestored) {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isRestored, onClose]);

  const attemptPlace = useCallback(
    (pieceIndex, targetSlotIndex) => {
      if (isRestored || placedSlots[targetSlotIndex]) return;

      if (pieceIndex === targetSlotIndex) {
        setWrongFeedback('');
        setSelectedPiece(null);
        onPlaySnap();

        const nextPlaced = placedSlots.map((val, idx) =>
          idx === targetSlotIndex ? true : val
        );
        setPlacedSlots(nextPlaced);

        if (nextPlaced.every(Boolean)) {
          setIsRestored(true);
          onPlayRestored();
          onKeyRestored();

          const prefersReducedMotion = window.matchMedia?.(
            '(prefers-reduced-motion: reduce)'
          ).matches;

          finishTimerRef.current = window.setTimeout(
            () => {
              onClose();
            },
            prefersReducedMotion ? 900 : 2500
          );
        }
      } else {
        setWrongFeedback('That fragment does not fit there.');
        setSelectedPiece(null);
      }
    },
    [
      isRestored,
      onClose,
      onKeyRestored,
      onPlayRestored,
      onPlaySnap,
      placedSlots,
    ]
  );

  useEffect(() => {
    if (!dragState) return undefined;

    const handleMove = (event) => {
      setDragState((prev) =>
        prev ? { ...prev, x: event.clientX, y: event.clientY } : null
      );
    };

    const handleUp = (event) => {
      const { clientX, clientY } = event;
      let matchedSlot = null;

      slotRefs.current.forEach((el, idx) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const pad = 16;
        if (
          clientX >= r.left - pad &&
          clientX <= r.right + pad &&
          clientY >= r.top - pad &&
          clientY <= r.bottom + pad
        ) {
          matchedSlot = idx;
        }
      });

      if (matchedSlot !== null) {
        attemptPlace(dragState.slotIndex, matchedSlot);
      }
      setDragState(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [attemptPlace, dragState]);

  const handlePiecePointerDown = (slotIndex, event) => {
    if (placedSlots[slotIndex] || isRestored) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    setWrongFeedback('');
    setDragState({
      slotIndex,
      x: event.clientX,
      y: event.clientY,
    });
  };

  const handlePieceClick = (slotIndex) => {
    if (placedSlots[slotIndex] || isRestored) return;
    setWrongFeedback('');
    setSelectedPiece((prev) => (prev === slotIndex ? null : slotIndex));
  };

  const handleSlotClick = (targetSlotIndex) => {
    if (selectedPiece === null || isRestored) return;
    attemptPlace(selectedPiece, targetSlotIndex);
  };

  return (
    <section
      className={`scene-closeup velvet-bench${
        isRestored ? ' velvet-bench--darkened' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Restore the Broken Room 404 Key"
    >
      <div className="velvet-bench__backdrop" aria-hidden="true" />

      <div className="scene-closeup__stage velvet-bench__stage">
        <div className="velvet-bench__tray">
          <p className="key-puzzle__progress" aria-live="polite">
            Assembled: <strong>{placedCount}/4</strong>
          </p>

          <div
            className={`key-assembly${
              isRestored ? ' key-assembly--restored' : ''
            }`}
            role="group"
            aria-label="Key assembly silhouette"
          >
            {isRestored ? (
              <div className="key-assembly__merged">
                <svg
                  viewBox="0 0 400 120"
                  className="key-assembly__merged-svg"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <AntiqueKeyArtwork idPrefix="merged" />
                </svg>
              </div>
            ) : (
              <div className="key-assembly__slots">
                <svg
                  viewBox="0 0 400 120"
                  className="key-assembly__silhouette"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <g opacity="0.22">
                    {KEY_SLOTS.map(
                      (slot, idx) =>
                        !placedSlots[idx] && (
                          <g key={`sil-${slot.id}`}>
                            <clipPath id={`sil-clip-${idx}`}>
                              <rect
                                x={slot.clipX}
                                y="0"
                                width={slot.clipW}
                                height="120"
                              />
                            </clipPath>
                            <g clipPath={`url(#sil-clip-${idx})`}>
                              <AntiqueKeyArtwork idPrefix={`sil-${idx}`} />
                            </g>
                          </g>
                        )
                    )}
                  </g>
                </svg>

                {KEY_SLOTS.map((slot, idx) => {
                  const isFilled = placedSlots[idx];
                  return (
                    <button
                      key={slot.id}
                      ref={(el) => {
                        slotRefs.current[idx] = el;
                      }}
                      type="button"
                      className={`key-slot${isFilled ? ' key-slot--filled' : ''}${
                        selectedPiece !== null && !isFilled
                          ? ' key-slot--awaiting'
                          : ''
                      }`}
                      onClick={() => handleSlotClick(idx)}
                      disabled={isFilled}
                      aria-label={`Assembly Slot ${idx + 1}: ${slot.label}${
                        isFilled ? ' (Placed)' : ''
                      }`}
                      data-slot-index={idx}
                    >
                      {isFilled ? (
                        <svg
                          viewBox={slot.viewBox}
                          preserveAspectRatio="none"
                          className="key-fragment-svg"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <clipPath id={`slot-clip-${idx}`}>
                            <rect
                              x={slot.clipX}
                              y="0"
                              width={slot.clipW}
                              height="120"
                            />
                          </clipPath>
                          <g clipPath={`url(#slot-clip-${idx})`}>
                            <AntiqueKeyArtwork idPrefix={`slot-${idx}`} />
                          </g>
                        </svg>
                      ) : (
                        <span className="key-slot__num">{idx + 1}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {isRestored ? (
            <p className="key-puzzle__success" role="status">
              The key remembers.
            </p>
          ) : (
            <>
              <p className="closeup-caption key-puzzle__instructions">
                Drag each antique golden fragment onto the silhouette, or click
                a fragment then its slot.
              </p>

              {wrongFeedback && (
                <p className="key-puzzle__error" role="alert">
                  {wrongFeedback}
                </p>
              )}

              <div
                className="key-tray"
                role="group"
                aria-label="Broken key fragments"
              >
                {SHUFFLED_TRAY_ORDER.map((slotIndex) => {
                  const piece = KEY_SLOTS[slotIndex];
                  const isPlaced = placedSlots[slotIndex];
                  const isDraggingThis = dragState?.slotIndex === slotIndex;
                  const isSelected = selectedPiece === slotIndex;

                  return (
                    <button
                      key={piece.id}
                      type="button"
                      className={`key-tray__piece${
                        isPlaced ? ' key-tray__piece--placed' : ''
                      }${isSelected ? ' key-tray__piece--selected' : ''}${
                        isDraggingThis ? ' key-tray__piece--dragging' : ''
                      }`}
                      onPointerDown={(e) => handlePiecePointerDown(slotIndex, e)}
                      onClick={() => handlePieceClick(slotIndex)}
                      disabled={isPlaced}
                      aria-pressed={isSelected}
                      aria-label={`${piece.label} fragment`}
                      data-piece-index={slotIndex}
                    >
                      <svg
                        viewBox={piece.viewBox}
                        className="key-fragment-svg"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <clipPath id={`tray-clip-${slotIndex}`}>
                          <rect
                            x={piece.clipX}
                            y="0"
                            width={piece.clipW}
                            height="120"
                          />
                        </clipPath>
                        <g clipPath={`url(#tray-clip-${slotIndex})`}>
                          <AntiqueKeyArtwork idPrefix={`tray-${slotIndex}`} />
                        </g>
                      </svg>
                      <span className="key-tray__label">{piece.label}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {dragState && (
          <div
            className="key-drag-ghost"
            style={{
              left: `${dragState.x}px`,
              top: `${dragState.y}px`,
            }}
            aria-hidden="true"
          >
            <svg
              viewBox={KEY_SLOTS[dragState.slotIndex].viewBox}
              className="key-fragment-svg"
              xmlns="http://www.w3.org/2000/svg"
            >
              <clipPath id="ghost-clip">
                <rect
                  x={KEY_SLOTS[dragState.slotIndex].clipX}
                  y="0"
                  width={KEY_SLOTS[dragState.slotIndex].clipW}
                  height="120"
                />
              </clipPath>
              <g clipPath="url(#ghost-clip)">
                <AntiqueKeyArtwork idPrefix="ghost" />
              </g>
            </svg>
          </div>
        )}
      </div>

      {!isRestored && (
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
