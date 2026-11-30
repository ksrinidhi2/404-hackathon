import './RoomAtmosphereLayer.css';

const BEDROOM_DUST = [
  { id: 1, left: '16%', top: '36%', size: 2.2, duration: 18, delay: -3, driftX: 18, tone: 'moon' },
  { id: 2, left: '22%', top: '52%', size: 2.5, duration: 20, delay: -9, driftX: 22, tone: 'moon' },
  { id: 3, left: '27%', top: '44%', size: 1.8, duration: 22, delay: -14, driftX: 14, tone: 'moon' },
  { id: 4, left: '34%', top: '62%', size: 2.2, duration: 19, delay: -6, driftX: 16, tone: 'amber' },
  { id: 5, left: '48%', top: '28%', size: 2.0, duration: 21, delay: -11, driftX: -14, tone: 'amber' },
  { id: 6, left: '55%', top: '22%', size: 2.4, duration: 17, delay: -4, driftX: 15, tone: 'amber' },
  { id: 7, left: '66%', top: '42%', size: 2.0, duration: 23, delay: -15, driftX: -16, tone: 'amber' },
  { id: 8, left: '72%', top: '58%', size: 2.2, duration: 19, delay: -7, driftX: 12, tone: 'amber' },
];

const WINDOW_RAINDROPS = [
  { id: 'wr1', left: '12%', delay: '-0.1s', duration: '0.78s' },
  { id: 'wr2', left: '28%', delay: '-0.42s', duration: '0.84s' },
  { id: 'wr3', left: '44%', delay: '-0.25s', duration: '0.72s' },
  { id: 'wr4', left: '61%', delay: '-0.58s', duration: '0.88s' },
  { id: 'wr5', left: '78%', delay: '-0.16s', duration: '0.76s' },
  { id: 'wr6', left: '91%', delay: '-0.51s', duration: '0.81s' },
  { id: 'wr7', left: '36%', delay: '-0.68s', duration: '0.92s' },
  { id: 'wr8', left: '69%', delay: '-0.33s', duration: '0.85s' },
];

/**
 * RoomAtmosphereLayer
 * Continuous independent bedroom atmosphere inside .bedroom-canvas:
 * - Window rain streaks, droplets, blowing curtains, and cold moonlight
 * - Irregular flickering bedside lamp, candle flames & furniture reflections
 * - Soft shifting wall shadows & occasional subtle supernatural voltage dip
 * - Blackout spotlight & room restoration warmth
 */
export function RoomAtmosphereLayer({
  isLampDimmed = false,
  isEntryFlickering = false,
  isBlackoutActive = false,
  isRoomRestored = false,
  doorKnockPulse = false,
}) {
  return (
    <div
      className={`room-atmosphere${
        isLampDimmed ? ' room-atmosphere--dimmed' : ''
      }${isBlackoutActive ? ' room-atmosphere--blackout' : ''}${
        isRoomRestored ? ' room-atmosphere--restored' : ''
      }`}
      aria-hidden="true"
    >
      {/* Window glass rainfall + cool moonlight beams */}
      <div className="room-atmosphere__window-rain">
        {WINDOW_RAINDROPS.map((drop) => (
          <span
            key={drop.id}
            className="room-atmosphere__rain-streak"
            style={{
              left: drop.left,
              animationDelay: drop.delay,
              animationDuration: drop.duration,
            }}
          />
        ))}
        <div className="room-atmosphere__droplets" />
      </div>

      <div className="room-atmosphere__moonlight" />
      <div className="room-atmosphere__curtains" />
      <div className="room-atmosphere__shifting-shadows" />

      {/* Independent irregular candlelight flames & furniture reflections */}
      <div className="room-atmosphere__candlelight" />
      <div className="room-atmosphere__furniture-glint" />
      <div className="room-atmosphere__lamp-glow" />
      <div className="room-atmosphere__surge-dip" />
      {isEntryFlickering && <div className="room-atmosphere__entry-flicker" />}

      <div className="room-atmosphere__warmth" />
      <div className="room-atmosphere__dim-veil" />
      <div className="room-atmosphere__blackout-spotlight" />
      <div className="room-atmosphere__vignette" />

      {doorKnockPulse && <span className="room-atmosphere__door-knock" />}

      <div className="room-atmosphere__dust">
        {BEDROOM_DUST.map((mote) => (
          <span
            key={mote.id}
            className={`room-atmosphere__mote room-atmosphere__mote--${mote.tone}`}
            style={{
              left: mote.left,
              top: mote.top,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              animationDuration: `${mote.duration}s`,
              animationDelay: `${mote.delay}s`,
              '--drift-x': `${mote.driftX}px`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
