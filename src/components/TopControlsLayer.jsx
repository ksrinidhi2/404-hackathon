import './TopControlsLayer.css';

/**
 * TopControlsLayer
 * Separate navigation & audio control layer pinned to top corners:
 * - Top-left: Return Home button
 * - Top-right: Ambient Sound toggle (OFF by default)
 */
export function TopControlsLayer({
  onReturnHome,
  isSoundEnabled,
  onToggleSound,
  disabled = false,
  immediate = false,
}) {
  return (
    <header
      className={`top-controls${immediate ? ' top-controls--immediate' : ''}`}
      aria-label="Scene navigation and audio"
    >
      <button
        type="button"
        className="top-controls__btn top-controls__btn--home"
        onClick={onReturnHome}
        disabled={disabled}
        aria-label="Return Home"
        title="Return Home"
      >
        <span className="top-controls__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M3.5 10.75L12 4L20.5 10.75"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M6.25 9.75V19.25H10.25V14.25H13.75V19.25H17.75V9.75"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className="top-controls__label">Return Home</span>
      </button>

      <button
        type="button"
        className={`top-controls__btn top-controls__btn--sound${
          isSoundEnabled ? ' top-controls__btn--active' : ''
        }`}
        onClick={onToggleSound}
        disabled={disabled}
        aria-pressed={isSoundEnabled}
        aria-label={isSoundEnabled ? 'Mute ambient sound' : 'Enable ambient sound'}
        title={isSoundEnabled ? 'Sound On' : 'Sound Off'}
      >
        <span className="top-controls__label">
          {isSoundEnabled ? 'Sound On' : 'Sound Off'}
        </span>
        <span className="top-controls__icon" aria-hidden="true">
          {isSoundEnabled ? (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M11 5.5L6.5 9H3.5V15H6.5L11 18.5V5.5Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M15 9.25C16.15 10.1 16.75 11.1 16.75 12C16.75 12.9 16.15 13.9 15 14.75"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M17.75 6.75C19.65 8.2 20.5 10 20.5 12C20.5 14 19.65 15.8 17.75 17.25"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M11 5.5L6.5 9H3.5V15H6.5L11 18.5V5.5Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M15.5 9.5L20.5 14.5M20.5 9.5L15.5 14.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          )}
        </span>
      </button>
    </header>
  );
}
