import './WatchingEyes.css';

const EYE_PAIRS = [
  {
    id: 'top-left',
    className: 'watching-eyes__pair--top-left',
    tone: 'amber',
    tracksCursor: true,
  },
  {
    id: 'door-left',
    className: 'watching-eyes__pair--door-left',
    tone: 'crimson',
    tracksCursor: true,
  },
  {
    id: 'bottom-left',
    className: 'watching-eyes__pair--bottom-left',
    tone: 'amber',
    tracksCursor: false,
  },
  {
    id: 'top-right',
    className: 'watching-eyes__pair--top-right',
    tone: 'crimson',
    tracksCursor: true,
  },
  {
    id: 'door-right',
    className: 'watching-eyes__pair--door-right',
    tone: 'amber',
    tracksCursor: true,
  },
  {
    id: 'bottom-right',
    className: 'watching-eyes__pair--bottom-right',
    tone: 'crimson',
    tracksCursor: false,
  },
];

/**
 * WatchingEyes
 * Six realistic, subtly glowing pairs of eyes hidden in the corridor's
 * dark corners and doorways. Positioned inside the zooming camera layer
 * so they remain aligned with the corridor geometry, appear/blink at
 * staggered intervals, and subtly track the visitor's cursor.
 */
export function WatchingEyes() {
  return (
    <div className="watching-eyes" aria-hidden="true">
      {EYE_PAIRS.map((pair) => (
        <div
          key={pair.id}
          className={`watching-eyes__pair watching-eyes__pair--${pair.tone} ${pair.className}${
            pair.tracksCursor ? ' watching-eyes__pair--track' : ''
          }`}
        >
          <svg
            viewBox="0 0 72 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="watching-eyes__svg"
          >
            {/* Left eye socket + glowing iris/pupil */}
            <g className="watching-eyes__lid">
              <path
                d="M4 9C9.5 3.6 21.5 3.6 27 9C21.5 14.4 9.5 14.4 4 9Z"
                fill="rgba(10, 7, 7, 0.78)"
              />
              <g className="watching-eyes__iris-group">
                <ellipse
                  cx="15.5"
                  cy="9"
                  rx="4.6"
                  ry="3.6"
                  className="watching-eyes__iris"
                />
                <circle cx="15.5" cy="9" r="1.85" fill="#070505" />
                <circle
                  cx="14.5"
                  cy="8.1"
                  r="0.65"
                  fill="rgba(255, 246, 224, 0.9)"
                />
              </g>
            </g>

            {/* Right eye socket + glowing iris/pupil */}
            <g className="watching-eyes__lid">
              <path
                d="M45 9C50.5 3.6 62.5 3.6 68 9C62.5 14.4 50.5 14.4 45 9Z"
                fill="rgba(10, 7, 7, 0.78)"
              />
              <g className="watching-eyes__iris-group">
                <ellipse
                  cx="56.5"
                  cy="9"
                  rx="4.6"
                  ry="3.6"
                  className="watching-eyes__iris"
                />
                <circle cx="56.5" cy="9" r="1.85" fill="#070505" />
                <circle
                  cx="55.5"
                  cy="8.1"
                  r="0.65"
                  fill="rgba(255, 246, 224, 0.9)"
                />
              </g>
            </g>
          </svg>
        </div>
      ))}
    </div>
  );
}
