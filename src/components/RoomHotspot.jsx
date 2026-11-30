import { useState } from 'react';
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
    leftPct: (minX / 1024) * 100,
    topPct: (minY / 577) * 100,
    widthPct: Math.max(3, ((maxX - minX) / 1024) * 100),
    heightPct: Math.max(4, ((maxY - minY) / 577) * 100),
  };
}

/**
 * RoomInteractiveObjects
 * Renders invisible object-shaped hit regions (zero yellow dots!) paired with
 * a crisp 1024x577 SVG silhouette outline + localized golden glow that reveals
 * cleanly on hover, keyboard focus, ringing telephone alert, or when
 * "Show Interactive Objects" is enabled.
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
  const [activeId, setActiveId] = useState(null);

  return (
    <div
      className={`bedroom-hotspots${
        showAllObjects ? ' bedroom-hotspots--reveal-all' : ''
      }`}
      role="group"
      aria-label="Interactive room objects"
    >
      {/* Shared SVG silhouette outline & localized glow layer matched to 1024x577 room */}
      <svg
        viewBox="0 0 1024 577"
        preserveAspectRatio="none"
        className="bedroom-silhouettes-svg"
        aria-hidden="true"
      >
        {hotspots.map((hotspot) => {
          const isHoveredOrFocused = activeId === hotspot.id;
          const isPhoneRinging = isPhoneRingingNow && hotspot.id === 'telephone';
          const isBell = isBellStriking && hotspot.id === 'bell';
          const isDisabled = isBlackoutActive && hotspot.id !== 'telephone';
          const isGuidedHint =
            showAllObjects && guidedHotspotId === hotspot.id;

          return (
            <polygon
              key={hotspot.id}
              points={hotspot.svgPolygon}
              className={`room-silhouette-poly${
                isHoveredOrFocused ? ' room-silhouette-poly--active' : ''
              }${showAllObjects ? ' room-silhouette-poly--revealed' : ''}${
                isGuidedHint ? ' room-silhouette-poly--guided' : ''
              }${isPhoneRinging ? ' room-silhouette-poly--ringing' : ''}${
                isBell ? ' room-silhouette-poly--bell' : ''
              }${isDisabled ? ' room-silhouette-poly--disabled' : ''}`}
            />
          );
        })}
      </svg>

      {/* Transparent accessible buttons shaped cleanly over every real object */}
      {hotspots.map((hotspot) => {
        const bounds = parsePolygonBounds(hotspot.svgPolygon);
        const isDisabled = isBlackoutActive && hotspot.id !== 'telephone';
        const isPhoneRinging = isPhoneRingingNow && hotspot.id === 'telephone';
        const isFeatured = guidedHotspotId === hotspot.id;
        const displayAction =
          hotspot.id === 'lamp' && isLampDimmed
            ? 'Switch light on'
            : hotspot.actionLabel;

        return (
          <button
            key={hotspot.id}
            type="button"
            className={`room-hotspot room-hotspot--label-${hotspot.labelPosition || 'top'}${
              isFeatured ? ' room-hotspot--featured' : ''
            }${isPhoneRinging ? ' room-hotspot--ringing' : ''}`}
            style={{
              left: `${bounds.leftPct}%`,
              top: `${bounds.topPct}%`,
              width: `${bounds.widthPct}%`,
              height: `${bounds.heightPct}%`,
            }}
            onClick={() => onSelect(hotspot)}
            onMouseEnter={() => setActiveId(hotspot.id)}
            onMouseLeave={() =>
              setActiveId((prev) => (prev === hotspot.id ? null : prev))
            }
            onFocus={() => setActiveId(hotspot.id)}
            onBlur={() =>
              setActiveId((prev) => (prev === hotspot.id ? null : prev))
            }
            disabled={isDisabled}
            aria-label={`${hotspot.title} — ${displayAction}`}
            data-hotspot-id={hotspot.id}
          >
            {isPhoneRinging && (
              <span className="room-hotspot__answer-badge" aria-hidden="true">
                {displayAction}
              </span>
            )}
            <span className="room-hotspot__label" aria-hidden="true">
              <span className="room-hotspot__action">{displayAction}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
