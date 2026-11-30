import { useCallback, useEffect, useState } from 'react';

/**
 * Typewriter reveal hook for Victorian Gothic dialogue lines.
 * Respects `prefers-reduced-motion: reduce` by displaying the line immediately.
 */
export function useTypewriter(
  text,
  { speedMs = 38, startDelayMs = 220, onTick } = {}
) {
  const [displayedText, setDisplayedText] = useState('');
  const [isComplete, setIsComplete] = useState(false);

  const revealAll = useCallback(() => {
    setDisplayedText(text);
    setIsComplete(true);
  }, [text]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (!text || prefersReducedMotion) {
      setDisplayedText(text);
      setIsComplete(true);
      return undefined;
    }

    setDisplayedText('');
    setIsComplete(false);

    let index = 0;
    let intervalId = null;

    const startTimeout = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        index += 1;
        setDisplayedText(text.slice(0, index));

        // Play subtle typewriter tick on every 2nd visible non-space character
        const currentChar = text[index - 1];
        if (onTick && currentChar && currentChar !== ' ' && index % 2 === 1) {
          onTick();
        }

        if (index >= text.length) {
          window.clearInterval(intervalId);
          intervalId = null;
          setIsComplete(true);
        }
      }, speedMs);
    }, startDelayMs);

    return () => {
      window.clearTimeout(startTimeout);
      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
    };
  }, [text, speedMs, startDelayMs, onTick]);

  return { displayedText, isComplete, revealAll };
}
