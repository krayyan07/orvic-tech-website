'use client';

import { useEffect, useRef, useState } from 'react';
import OrbitMark from './OrbitMark';
import styles from './OpeningScreen.module.css';

export default function OpeningScreen() {
  const screen = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<'loading' | 'closing' | 'closed'>('loading');

  useEffect(() => {
    const surface = screen.current;
    const hero = surface?.parentElement?.querySelector('.screen-well');
    const paintedFor = Number(surface?.getAnimations()[0]?.currentTime) || 0;
    let closing = false;
    let minimumElapsed = false;
    let fade = 0;
    function dismiss() {
      if (closing) return;
      closing = true;
      setPhase('closing');
      fade = window.setTimeout(() => setPhase('closed'), 200);
    }
    function check() {
      if (minimumElapsed && (!hero || hero.hasAttribute('data-scene-ready'))) dismiss();
    }
    const observer = new MutationObserver(check);
    if (hero) observer.observe(hero, {attributeFilter:['data-scene-ready']});
    // The CSS tunnel is already usable if the enhanced renderer stalls.
    const minimum = window.setTimeout(() => {
      minimumElapsed = true;
      check();
    }, Math.max(0, 950 - paintedFor));
    const limit = window.setTimeout(dismiss, Math.max(0, 7500 - paintedFor));
    return () => {
      observer.disconnect();
      clearTimeout(minimum);
      clearTimeout(limit);
      clearTimeout(fade);
    };
  }, []);

  if (phase === 'closed') return null;
  return <div ref={screen} className={styles.screen} data-opening-screen={phase} role="status">
    <div className={styles.mark}><OrbitMark loading /></div>
    <span className="sr">Loading the experience</span>
  </div>;
}
