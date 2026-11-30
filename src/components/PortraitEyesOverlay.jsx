import './PortraitEyesOverlay.css';

/**
 * PortraitEyesOverlay
 * Anatomically proportioned, oil-painted almond human eyes integrated seamlessly
 * over the gentleman's sockets in the Room 404 gilded oil painting.
 * Includes shaded sclera, detailed iris & pupil, warm candlelight catchlight,
 * natural upper-eyelid blinks, cursor tracking, and gradual return to center.
 */
export function PortraitEyesOverlay({ frozen = false }) {
  return (
    <div
      className={`portrait-eyes${frozen ? ' portrait-eyes--frozen' : ''}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 84 24" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="scleraShade" cx="50%" cy="46%" r="58%">
            <stop offset="0%" stopColor="#8d7963" />
            <stop offset="68%" stopColor="#584637" />
            <stop offset="100%" stopColor="#261b14" />
          </radialGradient>

          <radialGradient id="irisShade" cx="50%" cy="45%" r="52%">
            <stop offset="0%" stopColor="#261b15" />
            <stop offset="55%" stopColor="#4f3928" />
            <stop offset="88%" stopColor="#291b13" />
            <stop offset="100%" stopColor="#140c08" />
          </radialGradient>

          <clipPath id="leftEyeAperture">
            <path d="M8 12.2 C12.5 7.4, 21.5 7.2, 26.2 12 C21.2 15.8, 12.6 15.6, 8 12.2 Z" />
          </clipPath>

          <clipPath id="rightEyeAperture">
            <path d="M56.5 12 C61.2 7.2, 70.2 7.4, 74.8 12.2 C70.2 15.6, 61.5 15.8, 56.5 12 Z" />
          </clipPath>
        </defs>

        {/* Left Painted Eye */}
        <g>
          <g clipPath="url(#leftEyeAperture)">
            <rect x="6" y="6" width="22" height="12" fill="url(#scleraShade)" />
            <g className="portrait-eyes__iris">
              <circle cx="17.2" cy="11.6" r="4.1" fill="url(#irisShade)" />
              <circle cx="17.2" cy="11.6" r="1.9" fill="#090605" />
              <circle cx="18.3" cy="10.4" r="0.72" fill="rgba(232, 204, 158, 0.44)" />
            </g>
            {/* Upper eyelid blink cover matching oil skin tone */}
            <rect
              className="portrait-eyes__lid"
              x="6"
              y="5"
              width="22"
              height="12"
              fill="#221610"
            />
          </g>
          {/* Upper/lower eyelid crease shading */}
          <path
            d="M7.6 11.8 C12.5 6.8, 21.8 6.8, 26.6 11.9"
            fill="none"
            stroke="#160f0b"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <path
            d="M8.8 12.8 C13.2 15.9, 21.0 15.8, 25.4 12.6"
            fill="none"
            stroke="rgba(34, 22, 16, 0.72)"
            strokeWidth="0.9"
          />
        </g>

        {/* Right Painted Eye */}
        <g>
          <g clipPath="url(#rightEyeAperture)">
            <rect x="55" y="6" width="22" height="12" fill="url(#scleraShade)" />
            <g className="portrait-eyes__iris">
              <circle cx="65.6" cy="11.6" r="4.1" fill="url(#irisShade)" />
              <circle cx="65.6" cy="11.6" r="1.9" fill="#090605" />
              <circle cx="66.7" cy="10.4" r="0.72" fill="rgba(232, 204, 158, 0.44)" />
            </g>
            <rect
              className="portrait-eyes__lid"
              x="55"
              y="5"
              width="22"
              height="12"
              fill="#221610"
            />
          </g>
          <path
            d="M56.2 11.9 C61.0 6.8, 70.3 6.8, 75.2 11.8"
            fill="none"
            stroke="#160f0b"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <path
            d="M57.4 12.6 C61.8 15.8, 69.6 15.9, 74.0 12.8"
            fill="none"
            stroke="rgba(34, 22, 16, 0.72)"
            strokeWidth="0.9"
          />
        </g>
      </svg>
    </div>
  );
}
