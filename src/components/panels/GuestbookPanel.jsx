import { useEffect, useRef, useState } from 'react';
import {
  FICTIONAL_GUESTS,
  loadGuestbookEntries,
  signGuestbookEntry,
} from '../../utils/guestbookStorage';
import './GuestbookPanel.css';

/**
 * GuestbookPanel
 * Opens over the photorealistic desk & open leather guestbook close-up
 * (/images/object-guestbook-closeup.jpg). Features clickable page corners,
 * textured antique parchment leaves, Evelyn's 1964 warning, Unknown's mirror warning,
 * live invisible-pen entry rendering for the current guest, and localStorage signing.
 */
export function GuestbookPanel({ onReadComplete, onPlayPageTurn, onClose }) {
  const [entries, setEntries] = useState(() => loadGuestbookEntries());
  const [spread, setSpread] = useState(0); // 0: Early/Evelyn spread, 1: Warning & Your Entry
  const [flipDirection, setFlipDirection] = useState('next');
  const [guestName, setGuestName] = useState('');
  const [guestMessage, setGuestMessage] = useState('');
  const [justSigned, setJustSigned] = useState(false);
  const [penStage, setPenStage] = useState(0); // Invisible pen lines revealed on spread 1
  const returnRef = useRef(null);

  useEffect(() => {
    onReadComplete();
    returnRef.current?.focus();

    const initialCurrent = entries.find((e) => e.id === 'guest-005-current');
    if (initialCurrent) {
      if (initialCurrent.name && initialCurrent.name !== 'You') {
        setGuestName(initialCurrent.name);
      }
      if (initialCurrent.message) {
        setGuestMessage(initialCurrent.message);
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [entries, onClose, onReadComplete]);

  // Animate "invisible pen" writing lines when viewing Spread 1
  useEffect(() => {
    if (spread !== 1) {
      setPenStage(0);
      return undefined;
    }

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      setPenStage(3);
      return undefined;
    }

    setPenStage(1);
    const t2 = window.setTimeout(() => setPenStage(2), 550);
    const t3 = window.setTimeout(() => setPenStage(3), 1150);

    return () => {
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [spread]);

  const handleFlipSpread = (nextSpread) => {
    if (nextSpread === spread) return;
    setFlipDirection(nextSpread > spread ? 'next' : 'prev');
    setSpread(nextSpread);
    onPlayPageTurn();
  };

  const handleSignSubmit = (event) => {
    event.preventDefault();
    const updated = signGuestbookEntry({
      name: guestName,
      message: guestMessage,
    });
    setEntries(updated);
    setJustSigned(true);
    onPlayPageTurn();
  };

  const currentVisitor = entries.find((e) => e.id === 'guest-005-current');
  const returnEntry = entries.find((e) => e.id === 'guest-return-voluntary');

  return (
    <section
      className="scene-closeup guestbook-scene"
      role="dialog"
      aria-modal="true"
      aria-label="Hotel 404 Open Guestbook"
    >
      <div className="scene-closeup__bg" aria-hidden="true">
        <img
          src="/images/object-guestbook-closeup.jpg"
          alt=""
          className="scene-closeup__photo guestbook-scene__photo"
          draggable="false"
        />
        <div className="scene-closeup__vignette" />
      </div>

      <div className="scene-closeup__stage">
        <div
          className={`guestbook-book guestbook-book--flip-${flipDirection}`}
          key={spread}
        >
          {spread === 0 ? (
            <>
              <div className="guestbook-page guestbook-page--left">
                <h2 className="guestbook-page__heading">Early Arrivals</h2>
                <ul className="guestbook-list">
                  {FICTIONAL_GUESTS.slice(0, 2).map((guest) => (
                    <li key={guest.id} className="guestbook-entry">
                      <div className="guestbook-entry__meta">
                        <strong>
                          {guest.number} — {guest.name}
                        </strong>
                        <span>{guest.date}</span>
                      </div>
                      <p className="guestbook-entry__quote">
                        &ldquo;{guest.quote}&rdquo;
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="guestbook-spine" aria-hidden="true" />

              <div className="guestbook-page guestbook-page--right">
                <h2 className="guestbook-page__heading">April Fourth, 1964</h2>
                <ul className="guestbook-list">
                  {FICTIONAL_GUESTS.slice(2, 3).map((guest) => (
                    <li key={guest.id} className="guestbook-entry">
                      <div className="guestbook-entry__meta">
                        <strong>
                          {guest.number} — {guest.name}
                        </strong>
                        <span>{guest.date}</span>
                      </div>
                      <p className="guestbook-entry__quote guestbook-entry__quote--evelyn">
                        &ldquo;{guest.quote}&rdquo;
                      </p>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  className="guestbook-corner guestbook-corner--next puzzle-secondary-btn"
                  onClick={() => handleFlipSpread(1)}
                  aria-label="Turn to next page"
                >
                  Turn Page →
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="guestbook-page guestbook-page--left">
                <h2 className="guestbook-page__heading">Later Margin</h2>
                <ul className="guestbook-list">
                  {FICTIONAL_GUESTS.slice(3, 4).map((guest) => (
                    <li
                      key={guest.id}
                      className="guestbook-entry guestbook-entry--urgent"
                    >
                      <div className="guestbook-entry__meta">
                        <strong>
                          {guest.number} — {guest.name}
                        </strong>
                        <span>{guest.date}</span>
                      </div>
                      <p className="guestbook-entry__quote">
                        &ldquo;{guest.quote}&rdquo;
                      </p>
                    </li>
                  ))}
                </ul>

                {returnEntry && (
                  <div className="guestbook-entry guestbook-entry--returned">
                    <div className="guestbook-entry__meta">
                      <strong>{returnEntry.number}</strong>
                      <span>{returnEntry.date}</span>
                    </div>
                    <p className="guestbook-entry__quote">
                      {returnEntry.status}
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  className="guestbook-corner guestbook-corner--prev puzzle-secondary-btn"
                  onClick={() => handleFlipSpread(0)}
                  aria-label="Turn to previous page"
                >
                  ← Previous Page
                </button>
              </div>

              <div className="guestbook-spine" aria-hidden="true" />

              <div className="guestbook-page guestbook-page--right">
                <h2 className="guestbook-page__heading">Your Check-In</h2>

                {currentVisitor && (
                  <div className="guestbook-entry guestbook-entry--current">
                    <p
                      className={`guestbook-ink-line${
                        penStage >= 1 ? ' guestbook-ink-line--written' : ''
                      }`}
                    >
                      <strong>
                        Guest — {currentVisitor.name}
                      </strong>
                    </p>
                    <p
                      className={`guestbook-ink-line guestbook-entry__url${
                        penStage >= 2 ? ' guestbook-ink-line--written' : ''
                      }`}
                    >
                      Arrival: <code>{currentVisitor.missingUrl}</code>
                    </p>
                    <p
                      className={`guestbook-ink-line${
                        penStage >= 3 ? ' guestbook-ink-line--written' : ''
                      }`}
                    >
                      Checkout:{' '}
                      <em>
                        {currentVisitor.status === 'Escaped'
                          ? 'Escaped'
                          : 'Pending'}
                      </em>
                    </p>
                    {currentVisitor.message && (
                      <p className="guestbook-entry__quote">
                        &ldquo;{currentVisitor.message}&rdquo;
                      </p>
                    )}
                  </div>
                )}

                <form className="guestbook-form" onSubmit={handleSignSubmit}>
                  <label className="guestbook-form__label">
                    <span>Name (optional)</span>
                    <input
                      type="text"
                      className="guestbook-form__input"
                      maxLength={36}
                      placeholder="Your name..."
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                    />
                  </label>

                  <label className="guestbook-form__label">
                    <span>Leave a note in ink</span>
                    <textarea
                      className="guestbook-form__textarea"
                      rows={2}
                      maxLength={140}
                      placeholder="Write a warning or message..."
                      value={guestMessage}
                      onChange={(e) => setGuestMessage(e.target.value)}
                    />
                  </label>

                  <button type="submit" className="guestbook-sign-btn">
                    Sign the Guestbook
                  </button>

                  {justSigned && (
                    <p className="guestbook-signed-msg" role="status">
                      Your ink settles into the parchment.
                    </p>
                  )}
                </form>

                <p className="guestbook-local-note">
                  Recorded on this device only.
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      <button
        ref={returnRef}
        type="button"
        className="closeup-return-btn"
        onClick={onClose}
      >
        ← Return to Room
      </button>
    </section>
  );
}
