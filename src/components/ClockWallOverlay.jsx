import './ClockWallOverlay.css';

/**
 * ClockWallOverlay
 * Sits directly inside .bedroom-canvas over the mahogany wall clock dial & lower
 * glass pendulum window (bedroom.jpg).
 * Displays 4:04 frozen initially; once clockRestored becomes true, advances smoothly
 * to 4:05 and gently swings the brass pendulum inside the clock case.
 */
export function ClockWallOverlay({ clockRestored = false }) {
  const minuteDeg = clockRestored ? 30 : 24;
  const hourDeg = clockRestored ? 122.5 : 122;

  return (
    <div
      className={`clock-wall-overlay${
        clockRestored ? ' clock-wall-overlay--running' : ''
      }`}
      aria-hidden="true"
    >
      {/* Crisp brass clock hands over the ivory dial */}
      <svg
        className="clock-wall-overlay__dial"
        viewBox="0 0 100 100"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="50" cy="50" r="46" fill="rgba(168, 152, 126, 0.76)" />
        <line
          className="clock-wall-overlay__hand"
          x1="50"
          y1="54"
          x2="50"
          y2="24"
          stroke="#1f140d"
          strokeWidth="5.5"
          strokeLinecap="round"
          transform={`rotate(${hourDeg} 50 50)`}
        />
        <line
          className="clock-wall-overlay__hand"
          x1="50"
          y1="55"
          x2="50"
          y2="14"
          stroke="#2c1910"
          strokeWidth="3.6"
          strokeLinecap="round"
          transform={`rotate(${minuteDeg} 50 50)`}
        />
        <circle cx="50" cy="50" r="4.5" fill="#8b6d3f" />
      </svg>

      {/* Gently swinging brass pendulum bob inside lower case */}
      <div className="clock-wall-overlay__pendulum-wrap">
        <div className="clock-wall-overlay__pendulum">
          <span className="clock-wall-overlay__pendulum-rod" />
          <span className="clock-wall-overlay__pendulum-bob" />
        </div>
      </div>
    </div>
  );
}
