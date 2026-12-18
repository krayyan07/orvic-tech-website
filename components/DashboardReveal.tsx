'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motionEnabled } from '../lib/concept-motion';
import styles from './DashboardReveal.module.css';

type Region = [left: number, top: number, width: number, height: number];

const dataRegions: Record<string, Region[]> = {
  trivio: [[15.8,45.2,40.5,14.2],[66.7,77,28.7,17.4]],
  'sav-live': [[11,35.1,18,2.8],[58.5,65.1,35.6,2.9]],
  erp: [[13,5,83,9],[11,25,86,24],[12,61,84,19]],
  vision: [[2.5,74,45,18],[52,72,45,20]],
  'candidate-sourcing': [[18,23,79,9],[48,45,47,40],[18,46,27,37]],
  'backlink-automation': [[18,23,79,9],[18,45,55,29],[76,45,21,29]],
  'inventory-management': [[7,16,91,22],[8,54,41,21],[56,54,41,21]],
  'email-marketing': [[11,27,15,19],[30,37,40,15],[11,62,33,27]],
  'cloud-work-study': [[16,29,29,28],[49,29,48,28],[16,66,81,25]],
};

export default function DashboardReveal({ project, light = false, children }: {
  project: string;
  light?: boolean;
  children: ReactNode;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<[number, number]>();
  const regions = dataRegions[project];

  useEffect(() => {
    const node = frame.current;
    const image = node?.querySelector('img');
    if (!node || !image || !regions || !motionEnabled()) return;
    let cancelled = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void image.decode().then(() => {
        if (!cancelled && motionEnabled()) setSize([image.naturalWidth, image.naturalHeight]);
      }).catch(() => {});
    }, {threshold: .25});
    observer.observe(node);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [regions]);

  return <div className={styles.frame} ref={frame} data-dashboard-preview={project}>
    {children}
    {size && <svg className={styles.reveal} aria-hidden="true" viewBox={'0 0 ' + size.join(' ')}
      fill={light || project === 'trivio' || project === 'candidate-sourcing' || project === 'cloud-work-study' ? '#edf3f9' : '#181d16'}
      data-dashboard-data-reveal="">
      {regions.map(([x,y,width,height]) => <rect key={x + ':' + y}
        fill={project === 'email-marketing' ? '#161914' : project === 'trivio' ? '#fff' : project === 'sav-live' ? '#e6f6fb' : undefined}
        x={x*size[0]/100} y={y*size[1]/100} width={width*size[0]/100} height={height*size[1]/100}
        rx={size[0]*.004} />)}
    </svg>}
  </div>;
}
