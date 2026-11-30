import './AprilCalendarOverlay.css';

const MINI_DAYS = [
  '', '', '1', '2', '3', '4', '5',
  '6', '7', '8', '9', '10', '11', '12',
  '13', '14', '15', '16', '17', '18', '19',
  '20', '21', '22', '23', '24', '25', '26',
  '27', '28', '29', '30', '', '', '',
];

/**
 * AprilCalendarOverlay
 * Covers the original October calendar region inside .bedroom-canvas
 * with a lighting-matched aged parchment APRIL calendar (4 circled in burgundy).
 */
export function AprilCalendarOverlay() {
  return (
    <div className="april-wall-overlay" aria-hidden="true">
      <div className="april-wall-overlay__header">APRIL</div>
      <div className="april-wall-overlay__grid">
        {MINI_DAYS.map((day, idx) => (
          <span
            key={idx}
            className={`april-wall-overlay__cell${
              day === '4' ? ' april-wall-overlay__cell--circled' : ''
            }`}
          >
            {day}
          </span>
        ))}
      </div>
    </div>
  );
}
