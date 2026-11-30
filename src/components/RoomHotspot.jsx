import { useEffect, useRef, useState } from 'react';
import './RoomHotspot.css';

function parsePolygonBounds(polygonStr) {
  const nums = polygonStr
    .trim()
    .split(/[\s,]+/)
    .map(Number)
    .filter((n) => !Number.isNaN(n));
  const xs = [];
  const ys = [];
  for (let i = 0; i < nums.length; i += 2) {
    xs.push(nums[i]);
    ys.push(nums[i + 1]);
  }
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  return {
    leftPct: (minX / 1670) * 100,
    topPct: (minY / 942) * 100,
    widthPct: Math.max(3, ((maxX - minX) / 1670) * 100),
    heightPct: Math.max(4, ((maxY - minY) / 942) * 100),
  };
}

/**
 * RoomInteractiveObjects
 * Renders invisible object-bound hit regions over every interactive object
 * paired with a minimal circular antique-gold interaction reticle (#C4A36B)
 * centered on the object that reveals on hover, keyboard focus, ringing
 * telephone alert, or when "Show Interactive Objects" is enabled.
 */
export function RoomHotspotsOverlay({
  hotspots,
  guidedHotspotId,
  showAllObjects = false,
  isLampDimmed = false,
  isPhoneRingingNow = false,
  isBellStriking = false,
  isBlackoutActive = false,
  onSelect,
}) {
  const [clickedId, setClickedId] = useState(null);
  const clickTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (clickTimerRef.current !== null) {
        window.clearTimeout(clickTimerRef.current);
      }
    };
  }, []);

  const handleHotspotClick = (hotspot) => {
    setClickedId(hotspot.id);
    if (clickTimerRef.current !== null) {
      window.clearTimeout(clickTimerRef.current);
    }
    clickTimerRef.current = window.setTimeout(() => {
      setClickedId((prev) => (prev === hotspot.id ? null : prev));
    }, 150);
    onSelect(hotspot);
  };

  return (
    <div
      className={`bedroom-hotspots${
        showAllObjects ? ' bedroom-hotspots--reveal-all' : ''
      }`}
      role="group"
      aria-label="Interactive room objects"
    >
      {/* Transparent accessible hitboxes covering each real object */}
      {hotspots.map((hotspot) => {
        const bounds = parsePolygonBounds(hotspot.svgPolygon);
        const isDisabled = isBlackoutActive && hotspot.id !== 'telephone';
        const isPhoneRinging = isPhoneRingingNow && hotspot.id === 'telephone';
        const isBell = isBellStriking && hotspot.id === 'bell';
        const isFeatured = guidedHotspotId === hotspot.id;
        const isLampDimHint = isLampDimmed && hotspot.id === 'lamp';
        const isClicked = clickedId === hotspot.id;
        const displayAction =
          hotspot.id === 'lamp' && isLampDimmed
            ? 'Switch on light'
            : hotspot.actionLabel;

        const reticleLeftPct = Math.max(
          8,
          Math.min(92, ((hotspot.x - bounds.leftPct) / bounds.widthPct) * 100)
        );
        const reticleTopPct = Math.max(
          8,
          Math.min(92, ((hotspot.y - bounds.topPct) / bounds.heightPct) * 100)
        );

        return (
          <button
            key={hotspot.id}
            type="button"
            className={`room-hotspot room-hotspot--label-${hotspot.labelPosition || 'top'}${
              isFeatured ? ' room-hotspot--featured' : ''
            }${isPhoneRinging ? ' room-hotspot--ringing' : ''}${
              isBell ? ' room-hotspot--bell' : ''
            }${isLampDimHint ? ' room-hotspot--lamp-hint' : ''}${
              isClicked ? ' room-hotspot--clicked' : ''
            }`}
            style={{
              left: `${bounds.leftPct}%`,
              top: `${bounds.topPct}%`,
              width: `${bounds.widthPct}%`,
              height: `${bounds.heightPct}%`,
            }}
            onClick={() => handleHotspotClick(hotspot)}
            disabled={isDisabled}
            aria-label={`${hotspot.title} — ${displayAction}`}
            data-hotspot-id={hotspot.id}
          >
            <span
              className="room-hotspot__reticle"
              style={{
                left: `${reticleLeftPct}%`,
                top: `${reticleTopPct}%`,
              }}
              aria-hidden="true"
            >
              <span className="room-hotspot__reticle-outer" />
              <span className="room-hotspot__reticle-ring" />
              <span className="room-hotspot__reticle-dot" />

              {isPhoneRinging && (
                <span className="room-hotspot__answer-badge">
                  {displayAction}
                </span>
              )}

              <span className="room-hotspot__label">
                <span className="room-hotspot__action">{displayAction}</span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
