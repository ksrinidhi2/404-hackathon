import './AtmosphereLayer.css';

const DUST_PARTICLES = [
  { id: 1, left: '12%', top: '76%', size: 2.5, duration: 15, delay: -2, driftX: 28, tone: 'amber' },
  { id: 2, left: '18%', top: '64%', size: 2, duration: 19, delay: -6, driftX: -22, tone: 'moon' },
  { id: 3, left: '24%', top: '82%', size: 3, duration: 17, delay: -10, driftX: 18, tone: 'amber' },
  { id: 4, left: '31%', top: '54%', size: 2, duration: 21, delay: -4, driftX: -16, tone: 'moon' },
  { id: 5, left: '37%', top: '72%', size: 2.5, duration: 16, delay: -12, driftX: 24, tone: 'amber' },
  { id: 6, left: '42%', top: '88%', size: 2, duration: 18, delay: -8, driftX: -20, tone: 'amber' },
  { id: 7, left: '47%', top: '59%', size: 3, duration: 14, delay: -1, driftX: 14, tone: 'amber' },
  { id: 8, left: '52%', top: '67%', size: 2, duration: 20, delay: -9, driftX: -18, tone: 'amber' },
  { id: 9, left: '56%', top: '83%', size: 2.5, duration: 16, delay: -5, driftX: 22, tone: 'amber' },
  { id: 10, left: '61%', top: '49%', size: 2, duration: 22, delay: -13, driftX: -26, tone: 'moon' },
  { id: 11, left: '67%', top: '74%', size: 3, duration: 15, delay: -3, driftX: 16, tone: 'amber' },
  { id: 12, left: '73%', top: '62%', size: 2, duration: 18, delay: -11, driftX: -14, tone: 'moon' },
  { id: 13, left: '79%', top: '80%', size: 2.5, duration: 17, delay: -7, driftX: 20, tone: 'amber' },
  { id: 14, left: '85%', top: '68%', size: 2, duration: 21, delay: -15, driftX: -24, tone: 'moon' },
  { id: 15, left: '28%', top: '34%', size: 2, duration: 24, delay: -6, driftX: 18, tone: 'moon' },
  { id: 16, left: '44%', top: '28%', size: 1.8, duration: 23, delay: -14, driftX: -15, tone: 'moon' },
  { id: 17, left: '58%', top: '38%', size: 2, duration: 19, delay: -4, driftX: 20, tone: 'amber' },
  { id: 18, left: '70%', top: '31%', size: 1.8, duration: 25, delay: -9, driftX: -18, tone: 'moon' },
];

const RAIN_DROPS = [
  { id: 'r1', left: '6%', delay: '-0.2s', duration: '0.95s' },
  { id: 'r2', left: '12%', delay: '-0.6s', duration: '0.88s' },
  { id: 'r3', left: '19%', delay: '-0.1s', duration: '1.05s' },
  { id: 'r4', left: '25%', delay: '-0.75s', duration: '0.92s' },
  { id: 'r5', left: '32%', delay: '-0.35s', duration: '0.86s' },
  { id: 'r6', left: '38%', delay: '-0.5s', duration: '1.02s' },
  { id: 'r7', left: '44%', delay: '-0.82s', duration: '0.9s' },
  { id: 'r8', left: '51%', delay: '-0.18s', duration: '0.98s' },
  { id: 'r9', left: '57%', delay: '-0.64s', duration: '0.87s' },
  { id: 'r10', left: '63%', delay: '-0.4s', duration: '0.94s' },
  { id: 'r11', left: '69%', delay: '-0.12s', duration: '1.04s' },
  { id: 'r12', left: '75%', delay: '-0.7s', duration: '0.91s' },
  { id: 'r13', left: '82%', delay: '-0.28s', duration: '0.89s' },
  { id: 'r14', left: '88%', delay: '-0.55s', duration: '0.97s' },
  { id: 'r15', left: '94%', delay: '-0.85s', duration: '0.93s' },
  { id: 'r16', left: '16%', delay: '-0.44s', duration: '1.08s' },
  { id: 'r17', left: '48%', delay: '-0.9s', duration: '1.06s' },
  { id: 'r18', left: '78%', delay: '-0.32s', duration: '1.01s' },
];

/**
 * AtmosphereLayer
 * Pure CSS drifting clouds, courtyard fog banks, slanted rainfall, and floating dust motes.
 */
export function AtmosphereLayer() {
  return (
    <div className="atmosphere-layer" aria-hidden="true">
      <div className="atmosphere-layer__clouds" />

      <div className="atmosphere-layer__rain">
        {RAIN_DROPS.map((drop) => (
          <span
            key={drop.id}
            className="atmosphere-layer__raindrop"
            style={{
              left: drop.left,
              animationDelay: drop.delay,
              animationDuration: drop.duration,
            }}
          />
        ))}
      </div>

      <div className="atmosphere-layer__fog atmosphere-layer__fog--far" />
      <div className="atmosphere-layer__fog atmosphere-layer__fog--near" />

      <div className="atmosphere-layer__dust">
        {DUST_PARTICLES.map((particle) => (
          <span
            key={particle.id}
            className={`atmosphere-layer__mote atmosphere-layer__mote--${particle.tone}`}
            style={{
              left: particle.left,
              top: particle.top,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              animationDuration: `${particle.duration}s`,
              animationDelay: `${particle.delay}s`,
              '--drift-x': `${particle.driftX}px`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
