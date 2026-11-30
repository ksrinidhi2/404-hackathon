import './OrnateButton.css';

/**
 * OrnateButton
 * Deep burgundy Victorian plaque button with an ornate antique-gold border
 * and gentle golden glow on hover/focus.
 */
export function OrnateButton({
  children,
  onClick,
  disabled = false,
  type = 'button',
  className = '',
  ariaLabel,
}) {
  return (
    <button
      type={type}
      className={`ornate-button ${className}`.trim()}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
    >
      <span className="ornate-button__flourish ornate-button__flourish--left" aria-hidden="true">
        ◆
      </span>
      <span className="ornate-button__frame" aria-hidden="true" />
      <span className="ornate-button__label">{children}</span>
      <span className="ornate-button__flourish ornate-button__flourish--right" aria-hidden="true">
        ◆
      </span>
    </button>
  );
}
