import './ClockWallOverlay.css';

/**
 * ClockWallOverlay
 * Renders only the separate antique brass pendulum beneath the natural mahogany
 * wall clock in room-404-wide.png (without adding a duplicate clock face).
 * Swings smoothly in sync with the ticking audio once clockRestored becomes true.
 */
export function ClockWallOverlay({ clockRestored = false }) {
  return (
    <div
      className={`clock-wall-overlay${
        clockRestored ? ' clock-wall-overlay--running' : ''
      }`}
      aria-hidden="true"
    >
      <div className="clock-wall-overlay__pendulum-wrap">
        <div className="clock-wall-overlay__pendulum">
          <span className="clock-wall-overlay__pendulum-rod" />
          <span className="clock-wall-overlay__pendulum-bob" />
        </div>
      </div>
    </div>
  );
}
