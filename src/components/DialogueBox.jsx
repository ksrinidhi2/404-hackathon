import './DialogueBox.css';

/**
 * DialogueBox
 * Reusable dark burgundy Victorian dialogue panel with thin ornamental
 * antique-gold borders, optional speaker nameplate, and optional pointer tail.
 */
export function DialogueBox({
  speaker,
  showPointer = false,
  className = '',
  onClick,
  children,
}) {
  return (
    <div
      className={`dialogue-box ${className}`.trim()}
      onClick={onClick}
      role="region"
      aria-label={speaker ? `${speaker} dialogue` : 'Hotel 404 prompt'}
    >
      {speaker && (
        <div className="dialogue-box__nameplate">
          <span className="dialogue-box__nameplate-inner">{speaker}</span>
        </div>
      )}

      {showPointer && (
        <span className="dialogue-box__pointer" aria-hidden="true" />
      )}

      <div className="dialogue-box__inner-border" aria-hidden="true" />

      <span
        className="dialogue-box__ornament dialogue-box__ornament--top"
        aria-hidden="true"
      >
        ◆
      </span>
      <span
        className="dialogue-box__ornament dialogue-box__ornament--bottom"
        aria-hidden="true"
      >
        ◆
      </span>

      <div className="dialogue-box__content">{children}</div>
    </div>
  );
}
