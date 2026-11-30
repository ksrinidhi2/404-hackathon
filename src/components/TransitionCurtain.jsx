import { useEffect, useState } from 'react';
import './TransitionCurtain.css';

/**
 * TransitionCurtain
 * Full-screen black veil used both for the initial fade-in from black
 * and for fading the entire screen to black when entering the hotel.
 */
export function TransitionCurtain({ isBlack = false }) {
  const [isInitialBlack, setIsInitialBlack] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsInitialBlack(false);
    }, 140);

    return () => window.clearTimeout(timer);
  }, []);

  const showBlack = isInitialBlack || isBlack;

  return (
    <div
      className={`transition-curtain${showBlack ? ' transition-curtain--black' : ''}`}
      aria-hidden="true"
    />
  );
}
