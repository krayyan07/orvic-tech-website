'use client';

import { useEffect, useRef } from 'react';
import { motionEnabled, watchConceptMotion } from '../lib/concept-motion';
import { services } from '../lib/catalog';
import StackLogo from './StackLogo';
import styles from './StackStrip.module.css';

const rows = [
  ['Next.js', 'React', 'TypeScript', 'GSAP', 'WebGL', 'Docker', 'ERPNext'],
  services.map(service => service.name),
];

export default function StackStrip() {
  const strip = useRef<HTMLElement>(null);
  useEffect(() => watchConceptMotion(() => {
    strip.current?.toggleAttribute('data-motion', motionEnabled());
  }), []);

  return <section ref={strip} className={styles.strip} aria-label="Our stack and capabilities" tabIndex={0}>
    <div id="technologies">{rows.map((row, i) => <div className={styles.window} key={row[0]}><div className={styles.track}>
      {[0, 1, 2, 3].map(copy => <ul className={i ? styles.group : `${styles.group} ${styles.logos}`} aria-label={i ? 'Services' : 'Technology stack'} aria-hidden={copy ? true : undefined} key={copy}>
        {row.map(label => <li key={label}>{!i && <StackLogo name={label} />}{label}</li>)}
      </ul>)}
    </div></div>)}</div>
  </section>;
}
