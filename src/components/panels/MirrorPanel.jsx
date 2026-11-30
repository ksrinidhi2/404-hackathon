import { useCallback, useEffect, useRef, useState } from 'react';
import { getMissingUrlPath } from '../../utils/guestbookStorage';
import './MirrorPanel.css';

/**
 * MirrorPanel
 * Spatial close-up pushing toward the ornate oval vanity mirror in Room 404.
 * Visitors clear the foggy condensation directly over the reflective glass via
 * pointer/touch movement (or use the accessible "Reveal Message" control) to
 * uncover their missing URL and the clock riddle directly on the mirror glass.
 */
export function MirrorPanel({
  guestbookRead,
  onClueDiscovered,
  onPlayShimmer,
  onClose,
}) {
  const [fogCleared, setFogCleared] = useState(false);
  const [riddleVisible, setRiddleVisible] = useState(false);
  const canvasRef = useRef(null);
  const wipedSamplesRef = useRef(new Set());
  const hasTriggeredRevealRef = useRef(false);
  const returnRef = useRef(null);
  const missingPath = getMissingUrlPath();

  const triggerMessageReveal = useCallback(() => {
    if (!guestbookRead || hasTriggeredRevealRef.current) return;
    hasTriggeredRevealRef.current = true;
    setFogCleared(true);
    onPlayShimmer();
    onClueDiscovered();
  }, [guestbookRead, onClueDiscovered, onPlayShimmer]);

  // Paint smoky condensation onto the canvas inside the oval mirror
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, h);

    const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, w * 0.65);
    grad.addColorStop(0, 'rgba(182, 198, 204, 0.86)');
    grad.addColorStop(0.65, 'rgba(142, 160, 168, 0.92)');
    grad.addColorStop(1, 'rgba(92, 110, 118, 0.96)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }, []);

  useEffect(() => {
    returnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!fogCleared || !guestbookRead) return undefined;

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const timer = window.setTimeout(
      () => {
        setRiddleVisible(true);
      },
      prefersReducedMotion ? 100 : 1450
    );

    return () => window.clearTimeout(timer);
  }, [fogCleared, guestbookRead]);

  const wipeAtClient = useCallback(
    (clientX, clientY) => {
      if (!guestbookRead) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = ((clientX - rect.left) / rect.width) * canvas.width;
      const y = ((clientY - rect.top) / rect.height) * canvas.height;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      const eraseGrad = ctx.createRadialGradient(x, y, 4, x, y, 36);
      eraseGrad.addColorStop(0, 'rgba(0,0,0,1)');
      eraseGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = eraseGrad;
      ctx.beginPath();
      ctx.arc(x, y, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const gx = Math.floor((x / canvas.width) * 6);
      const gy = Math.floor((y / canvas.height) * 8);
      if (gx >= 1 && gx <= 4 && gy >= 1 && gy <= 6) {
        wipedSamplesRef.current.add(`${gx}-${gy}`);
        if (wipedSamplesRef.current.size >= 5) {
          triggerMessageReveal();
        }
      }
    },
    [guestbookRead, triggerMessageReveal]
  );

  return (
    <section
      className="scene-closeup mirror-scene"
      role="dialog"
      aria-modal="true"
      aria-label="Vanity Mirror Reflection"
    >
      <div className="scene-closeup__bg mirror-scene__camera" aria-hidden="true">
        <img
          src="/images/bedroom.jpg"
          alt=""
          className="scene-closeup__photo mirror-scene__photo"
          draggable="false"
        />
        <div className="scene-closeup__vignette" />
      </div>

      <div className="scene-closeup__stage mirror-scene__stage">
        <div
          className={`mirror-glass${
            fogCleared ? ' mirror-glass--cleared' : ''
          }`}
          onPointerMove={(e) => wipeAtClient(e.clientX, e.clientY)}
          onPointerDown={(e) => wipeAtClient(e.clientX, e.clientY)}
          onTouchMove={(e) => {
            if (e.touches[0]) {
              wipeAtClient(e.touches[0].clientX, e.touches[0].clientY);
            }
          }}
        >
          <div className="mirror-glass__reflection" aria-hidden="true" />

          {!guestbookRead ? (
            <p className="mirror-glass__locked-copy">
              Heavy condensation clouds the silvered oval glass. Something in the
              Guestbook may tell you why.
            </p>
          ) : (
            <div className="mirror-glass__messages" aria-live="polite">
              <p className="mirror-line mirror-line--1">
                You were looking for...
              </p>
              <p className="mirror-path">{missingPath}</p>
              <p className="mirror-line mirror-line--2">
                But lost things always find their way here.
              </p>

              {riddleVisible && (
                <blockquote className="mirror-riddle">
                  I have hands but cannot touch.
                  <br />
                  I have a face but cannot see.
                  <br />
                  I haven&apos;t moved since you arrived.
                </blockquote>
              )}
            </div>
          )}

          {guestbookRead && (
            <canvas
              ref={canvasRef}
              width={280}
              height={380}
              className={`mirror-glass__fog-canvas${
                fogCleared ? ' mirror-glass__fog-canvas--cleared' : ''
              }`}
              aria-hidden="true"
            />
          )}
        </div>

        {guestbookRead && !fogCleared && (
          <div className="mirror-scene__controls">
            <p className="closeup-caption">
              Wipe the condensation across the glass...
            </p>
            <button
              type="button"
              className="puzzle-secondary-btn"
              onClick={triggerMessageReveal}
            >
              Reveal Message
            </button>
          </div>
        )}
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
