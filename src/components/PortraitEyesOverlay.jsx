import './PortraitEyesOverlay.css';

/**
 * PortraitEyesOverlay
 * Keeps the portrait's natural painted eyes visible by default, and renders
 * a single subtle 400ms antique-gold eye glow ~5s after the visitor switches
 * the bedside lamp back on (never looping or repeating).
 */
export function PortraitEyesOverlay({ frozen = false, isGlowing = false }) {
  return (
    <div
      className={`portrait-eyes${frozen ? ' portrait-eyes--frozen' : ''}${
        isGlowing ? ' portrait-eyes--glowing' : ''
      }`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 84 24" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="portraitGlowIris" cx="50%" cy="46%" r="54%">
            <stop offset="0%" stopColor="#c49a52" />
            <stop offset="58%" stopColor="#8a6830" />
            <stop offset="100%" stopColor="#3a2810" />
          </radialGradient>

          <clipPath id="leftEyeAperture">
            <path d="M8 12.2 C12.5 7.8, 21.5 7.6, 26.2 12 C21.2 15.4, 12.6 15.2, 8 12.2 Z" />
          </clipPath>

          <clipPath id="rightEyeAperture">
            <path d="M56.5 12 C61.2 7.6, 70.2 7.8, 74.8 12.2 C70.2 15.2, 61.5 15.4, 56.5 12 Z" />
          </clipPath>
        </defs>

        <g clipPath="url(#leftEyeAperture)">
          <circle cx="17.2" cy="11.6" r="3.6" fill="url(#portraitGlowIris)" />
          <circle cx="17.2" cy="11.6" r="1.5" fill="#140c06" />
        </g>

        <g clipPath="url(#rightEyeAperture)">
          <circle cx="65.6" cy="11.6" r="3.6" fill="url(#portraitGlowIris)" />
          <circle cx="65.6" cy="11.6" r="1.5" fill="#140c06" />
        </g>
      </svg>
    </div>
  );
}
