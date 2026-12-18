'use client';

import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motionEnabled } from '../../lib/concept-motion';
import styles from './PortfolioIntro.module.css';

const title = [...'PORTFOLIO'];
const lanes = [.19, .66, .39, .81, .29, .54];

export default function PortfolioIntro({ projects }: { projects: { title: string; href: string; image: string }[] }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const highlight = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!motionEnabled()) return;
    const root = section.current!;
    const frame = stage.current!;
    const ink = highlight.current!;
    gsap.registerPlugin(ScrollTrigger);
    const motion = gsap.context(() => {
      root.setAttribute('data-animated', '');
      const letters = root.querySelectorAll('[data-portfolio-letter]');
      const cards = [...root.querySelectorAll<HTMLElement>('[data-portfolio-card]')];
      const travel = { progress: 0 };
      let halfCardHeight = 0;
      let gap = 0;
      let width = 0;
      let height = 0;

      function positionCards() {
        const spacing = 2 * halfCardHeight + gap;
        const firstDrop = -halfCardHeight;
        const lastDrop = height + halfCardHeight + spacing * (cards.length - 1);
        const leadingY = gsap.utils.interpolate(firstDrop, lastDrop, travel.progress);
        cards.forEach((card, index) => {
          const y = leadingY - spacing * index;
          const inFrame = y > -halfCardHeight && y < height + halfCardHeight;
          card.style.visibility = inFrame ? 'visible' : 'hidden';
          if (!inFrame) return;
          card.style.transform = `translate3d(${width * lanes[index % lanes.length]}px,${y}px,0)`;
          // Alternate depth at the lettering while each card stays in its own lane.
          card.style.zIndex = index % 2 === 0 && y > height * .42 ? '3' : '1';
        });
      }

      function measure() {
        width = frame.clientWidth;
        height = frame.clientHeight;
        halfCardHeight = (cards[0]?.offsetHeight ?? 0) / 2;
        gap = Math.max(3, Math.min(7, width * .0045));
        positionCards();
      }

      measure();
      const sequence = gsap.timeline({defaults:{ease:'none'}, scrollTrigger: {
        trigger: root, start: 'top top', end: 'bottom bottom', scrub: true,
        invalidateOnRefresh: true, onRefreshInit: measure, onRefresh: positionCards,
      }});
      const letterBeat = () => Math.min(100, width * .075);
      sequence
        .to(travel, {progress:1, duration:.92, onUpdate:positionCards}, 0)
        .fromTo(letters, {y:(index:number) => (index + 1) * letterBeat(), autoAlpha:0}, {y:0, autoAlpha:1, duration:.1}, .08)
        .fromTo(ink, {clipPath:'inset(0 0 0 100%)'}, {clipPath:'inset(0 0 0 0%)', duration:.3}, .18)
        .to(ink, {clipPath:'inset(0 100% 0 0)', duration:.37}, .48)
        .to(letters, {y:(index:number) => -(index * letterBeat() + height * .65), duration:.15}, .85);
      return () => {
        root.removeAttribute('data-animated');
        cards.forEach(card => card.removeAttribute('style'));
      };
    }, root);
    return () => motion.revert();
  }, []);

  return <section ref={section} className={styles.sequence} data-portfolio-intro="" aria-label="Portfolio projects"
    style={{'--intro-count':projects.length} as CSSProperties}>
    <div ref={stage} className={styles.stage}>
      <div className={styles.word} aria-hidden="true">
        {title.map((letter, index) => <span data-portfolio-letter="" key={index}>{letter}</span>)}
      </div>
      <div ref={highlight} className={`${styles.word} ${styles.highlight}`} data-portfolio-fill="" aria-hidden="true">
        {title.map((letter, index) => <span key={index}>{letter}</span>)}
      </div>
      {projects.map(project => <Link className={styles.card} data-portfolio-card="" key={project.href}
        href={project.href} aria-label={`View project: ${project.title}`}>
        <img src={project.image} alt="" decoding="sync" draggable={false} />
      </Link>)}
    </div>
  </section>;
}
