import { useCallback, useEffect, useRef } from 'react';
import { BackgroundLayer } from '../components/BackgroundLayer';
import { AtmosphereLayer } from '../components/AtmosphereLayer';
import { TopControlsLayer } from '../components/TopControlsLayer';
import { HeroContentLayer } from '../components/HeroContentLayer';
import './Scene1Exterior.css';

/**
 * Scene1Exterior
 * Scene 1 — Hotel Exterior:
 * Composes parallax exterior, rain + reflections + lit window silhouette,
 * drifting fog, rain audio layer, navigation/sound controls, and 404 hero.
 */
export function Scene1Exterior({
  isEntering,
  isSoundEnabled,
  onToggleSound,
  onReturnHome,
  onEnterHotel,
  onStartRain,
  onStopRain,
  isScareDisabled = false,
  onToggleScareDisabled,
}) {
  const sectionRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    if (isSoundEnabled && !isEntering) {
      onStartRain?.();
    } else {
      onStopRain?.();
    }
    return () => {
      onStopRain?.();
    };
  }, [isEntering, isSoundEnabled, onStartRain, onStopRain]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handlePointerMove = useCallback((event) => {
    const el = sectionRef.current;
    if (!el) return;
    const { clientX, clientY } = event;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = window.requestAnimationFrame(() => {
      const nx = (clientX / window.innerWidth) * 2 - 1;
      const ny = (clientY / window.innerHeight) * 2 - 1;
      el.style.setProperty('--ext-px', nx.toFixed(3));
      el.style.setProperty('--ext-py', ny.toFixed(3));
      rafRef.current = null;
    });
  }, []);

  return (
    <section
      ref={sectionRef}
      className="scene-exterior"
      onPointerMove={handlePointerMove}
      aria-label="Scene 1: Hotel 404 Exterior"
    >
      <BackgroundLayer isEntering={isEntering} />
      <AtmosphereLayer />
      <TopControlsLayer
        onReturnHome={onReturnHome}
        isSoundEnabled={isSoundEnabled}
        onToggleSound={onToggleSound}
        disabled={isEntering}
      />
      <HeroContentLayer
        onEnterHotel={onEnterHotel}
        isEntering={isEntering}
        isScareDisabled={isScareDisabled}
        onToggleScareDisabled={onToggleScareDisabled}
      />
    </section>
  );
}
