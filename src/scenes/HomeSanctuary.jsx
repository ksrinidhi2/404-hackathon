import { useEffect, useState } from 'react';
import { OrnateButton } from '../components/OrnateButton';
import './HomeSanctuary.css';

/**
 * HomeSanctuary
 * Dark Victorian Gothic homepage at '/' matching Scene 1's charcoal, smoky
 * blue-grey, antique gold, and deep burgundy visual identity.
 * When arriving after escaping Hotel 404, greets the visitor home cleanly, while
 * keeping an explicit forgotten-link invitation centered below the archive cards.
 */
export function HomeSanctuary({
  wasEscaped = false,
  onEnterBrokenRoute,
  onClearEscapedBanner,
}) {
  const [showEscapedNotice, setShowEscapedNotice] = useState(wasEscaped);

  useEffect(() => {
    setShowEscapedNotice(wasEscaped);
  }, [wasEscaped]);

  return (
    <main className="sanctuary" aria-label="The Ashford Archive Homepage">
      <div className="sanctuary__atmosphere" aria-hidden="true" />
      <div className="sanctuary__vignette" aria-hidden="true" />

      <div className="sanctuary__frame">
        <header className="sanctuary__header">
          <span className="sanctuary__crest">The Ashford Archive · Est. 1889</span>
          <span className="sanctuary__rule" aria-hidden="true" />
        </header>

        {showEscapedNotice && (
          <section className="sanctuary__welcome-home" aria-live="polite">
            <p className="sanctuary__escaped-kicker">404 — Page not found.</p>
            <h1 className="sanctuary__title">But you found your way home.</h1>
            <p className="sanctuary__lead">
              Morning light crosses the quiet foyer. Your name rests peacefully
              among the living pages again.
            </p>
            {onClearEscapedBanner && (
              <button
                type="button"
                className="sanctuary__dismiss"
                onClick={() => {
                  setShowEscapedNotice(false);
                  onClearEscapedBanner();
                }}
              >
                Continue to the Archive
              </button>
            )}
          </section>
        )}

        {!showEscapedNotice && (
          <section className="sanctuary__hero">
            <h1 className="sanctuary__title">The Living Directory</h1>
            <p className="sanctuary__lead">
              A quiet sunlit sanctuary preserving mapped rooms, sunlit wings,
              and verified passages. Every listed corridor remains safe—only the
              unlisted URLs wander elsewhere.
            </p>
          </section>
        )}

        <nav className="sanctuary__cards" aria-label="Archive Corridors">
          <article className="sanctuary__card">
            <span className="sanctuary__card-num">01 · Mapped Wing</span>
            <h2 className="sanctuary__card-title">Sunlit Conservatory</h2>
            <p className="sanctuary__card-copy">
              Existing pages live in daylight, anchored to known addresses and
              steadily ticking clocks.
            </p>
          </article>

          <article className="sanctuary__card">
            <span className="sanctuary__card-num">02 · April Registry</span>
            <h2 className="sanctuary__card-title">Restored Ledgers</h2>
            <p className="sanctuary__card-copy">
              Not every lost traveler stays lost. Those who piece together what
              was broken leave only quiet ink behind.
            </p>
          </article>

          <article className="sanctuary__card sanctuary__card--mysterious">
            <span className="sanctuary__card-num">404 · Unlisted Address</span>
            <h2 className="sanctuary__card-title">Lost Corridor</h2>
            <p className="sanctuary__card-copy">
              Step onto a missing route between pages and see whether Room 404
              still keeps its guests.
            </p>
          </article>
        </nav>

        <div className="sanctuary__cta">
          <OrnateButton
            onClick={() => onEnterBrokenRoute('/missing-wing/room-404')}
            ariaLabel="Visit missing route /missing-wing/room-404"
          >
            Visit Missing Page (/404)
          </OrnateButton>
        </div>

        <footer className="sanctuary__footer">
          <p>
            Tip: Any missing URL path on this site also summons{' '}
            <code>Hotel 404 — The Last Check-In</code>.
          </p>
        </footer>
      </div>
    </main>
  );
}
