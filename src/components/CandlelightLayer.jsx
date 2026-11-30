import './CandlelightLayer.css';

/**
 * CandlelightLayer
 * Lightweight CSS-only warm candlelight flicker and moody interior glow.
 */
export function CandlelightLayer({ variant = 'hall' }) {
  return (
    <div
      className={`candlelight-layer candlelight-layer--${variant}`}
      aria-hidden="true"
    >
      <div className="candlelight-layer__glow candlelight-layer__glow--primary" />
      <div className="candlelight-layer__glow candlelight-layer__glow--secondary" />
    </div>
  );
}
