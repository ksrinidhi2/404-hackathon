import './EyesOpeningOverlay.css';

/**
 * EyesOpeningOverlay
 * Simulates waking up inside the reception hall using two black CSS eyelid
 * overlays that gradually part (~2.4s) while the background comes into focus.
 */
export function EyesOpeningOverlay({ isOpen = true }) {
  return (
    <div
      className={`eyes-overlay${isOpen ? ' eyes-overlay--open' : ''}`}
      aria-hidden="true"
    >
      <div className="eyes-overlay__lid eyes-overlay__lid--top" />
      <div className="eyes-overlay__lid eyes-overlay__lid--bottom" />
    </div>
  );
}
