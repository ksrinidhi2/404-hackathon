import './AntiqueDivider.css';

/**
 * AntiqueDivider
 * Decorative Victorian antique-gold filigree divider with a central vintage key motif.
 */
export function AntiqueDivider({ className = '' }) {
  return (
    <div
      className={`antique-divider ${className}`.trim()}
      aria-hidden="true"
    >
      <span className="antique-divider__rule antique-divider__rule--left" />
      <svg
        className="antique-divider__emblem"
        viewBox="0 0 48 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="goldKeyGrad" x1="0" y1="0" x2="48" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9d7b46" />
            <stop offset="50%" stopColor="#ead2a4" />
            <stop offset="100%" stopColor="#b08b50" />
          </linearGradient>
        </defs>
        {/* Vintage skeleton key */}
        <circle
          cx="11"
          cy="10"
          r="5.2"
          stroke="url(#goldKeyGrad)"
          strokeWidth="1.5"
        />
        <circle
          cx="11"
          cy="10"
          r="2.1"
          stroke="url(#goldKeyGrad)"
          strokeWidth="1"
        />
        <path
          d="M16.2 10H40.5M33.5 10V15M38 10V14"
          stroke="url(#goldKeyGrad)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="23" cy="10" r="1.1" fill="#ead2a4" />
      </svg>
      <span className="antique-divider__rule antique-divider__rule--right" />
    </div>
  );
}
