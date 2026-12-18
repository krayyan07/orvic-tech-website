'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import type { PortfolioSlide } from '../../lib/portfolio-images';
import { listenForSteps } from '../../components/scroll-step-gestures';
import { canWarmPortfolio, warmCover } from '../../lib/portfolio-images';
import HoverIcon from '../../components/HoverIcon';
import DashboardReveal from '../../components/DashboardReveal';
import { motionEnabled, watchConceptMotion } from '../../lib/concept-motion';
import styles from './portfolio.module.css';

function Cover({ entry, active }: { entry: PortfolioSlide; active: boolean }) {
  const thumbnail = '/assets/covers/' + entry.image.split('/').pop();
  const picture = <img src={entry.image} alt="" decoding="async" draggable={false} />;
  const isDashboard = entry.href.startsWith('/products/') || entry.id === 'cloud-work-study';
  return <span className={styles.art}>
    <img src={thumbnail} alt="" decoding="async" loading={active ? 'eager' : 'lazy'} draggable={false} />
    {active && <span className={styles.detailArt}>
      {isDashboard ? <DashboardReveal project={entry.id} light={entry.id === 'inventory-management'}>{picture}</DashboardReveal> : picture}
    </span>}
  </span>;
}

function orbitOffset(position: number, count: number) {
  return position - count * Math.round(position / count);
}

export default function PortfolioDeck({ entries }: { entries: PortfolioSlide[] }) {
  const [index, setIndex] = useState(0);
  const scene = useRef<HTMLDivElement>(null);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const orbit = useRef({ phase: 0 });
  const target = useRef(0);
  const animation = useRef<gsap.core.Tween | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const selected = useRef(0);
  const dragged = useRef(false);
  const prepared = useRef(new Map<string, HTMLImageElement>());
  const count = entries.length;
  const entry = entries[index];
  const paint = useCallback(() => {
    links.current.forEach((card, position) => {
      card?.style.setProperty('--orbit-offset', String(orbitOffset(position - orbit.current.phase, count)));
    });
  }, [count]);

  const step = useCallback((direction: number, loop = true) => {
    if (count < 2) return false;
    const from = selected.current;
    const dest = from + direction;
    if (!loop && (dest < 0 || dest >= count)) return false;
    const next = (dest + count) % count;
    selected.current = next;
    setIndex(next);
    target.current += direction;
    animation.current?.kill();
    if (motionEnabled()) {
      animation.current = gsap.to(orbit.current, {phase:target.current, duration:.74, ease:'power2.inOut', onUpdate:paint});
    } else {
      orbit.current.phase = target.current;
      paint();
    }
    return true;
  }, [count, paint]);

  useEffect(() => {
    const unwatch = watchConceptMotion(() => {
      if (motionEnabled()) return;
      animation.current?.kill();
      orbit.current.phase = target.current;
      paint();
    });
    return () => { unwatch(); animation.current?.kill(); };
  }, [paint]);

  useEffect(() => {
    if (count < 2 || !canWarmPortfolio()) return;
    const offsets = [1, 2, -1, 0];
    const nearby = offsets.map(offset => entries[(index + offset + count) % count]);
    const cache = prepared.current;
    for (const entry of nearby) {
      if (!cache.has(entry.image)) cache.set(entry.image, warmCover(entry, entry === nearby[0] ? 'auto' : 'low'));
    }
    for (const key of cache.keys()) {
      if (!nearby.some(entry => entry.image === key)) cache.delete(key);
    }
  }, [entries, index, count]);

  useEffect(() => {
    const previews = scene.current;
    const main = previews?.closest('main');
    const deck = previews?.closest<HTMLElement>('[data-portfolio-deck]');
    const header = document.querySelector<HTMLElement>('.site-header');
    if (!previews || !main || !deck || !header) return;
    // Claim a horizontal drag so native scroll inertia cannot consume the next tap.
    function claimSwipe(event: TouchEvent) {
      if (!start.current || !event.cancelable || event.touches.length !== 1) return;
      const touch = event.touches[0];
      const dx = Math.abs(touch.clientX - start.current.x);
      if (dx > 8 && dx > Math.abs(touch.clientY - start.current.y)) event.preventDefault();
    }
    previews.addEventListener('touchmove', claimSwipe, { passive: false });
    const measure = () => main.style.setProperty('--portfolio-header-height', header.offsetHeight + 'px');
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    const stop = listenForSteps(deck, direction => {
      // Below the gallery, native scrolling brings the full composition back into view.
      if (deck.getBoundingClientRect().top < header.offsetHeight - 2) return false;
      return step(direction, false);
    });
    return () => {
      previews.removeEventListener('touchmove', claimSwipe);
      observer.disconnect();
      stop();
    };
  }, [step]);

  return <article className={styles.gallery} aria-label="Portfolio gallery"
    onKeyDown={event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      if (!event.repeat) {
        if (event.target instanceof HTMLAnchorElement) scene.current?.focus({preventScroll:true});
        step(event.key === 'ArrowRight' ? 1 : -1);
      }
    }}>
    <p className={styles.niche} aria-live="polite">{entry.niche}</p>
    <div className={styles.scene} ref={scene} tabIndex={0} role="group" aria-label="Project previews"
      data-project={entry.id} data-orbit="" data-pair={count === 2 || undefined}
      onPointerDown={event => {
        if (event.button !== 0 || !event.isPrimary) return;
        start.current = { x: event.clientX, y: event.clientY };
        dragged.current = false;
        const target = event.target instanceof Element ? event.target.closest('a') : null;
        (target ?? event.currentTarget).setPointerCapture(event.pointerId);
      }}
      onPointerMove={event => {
        if (start.current && Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y) > 8) dragged.current = true;
      }}
      onPointerCancel={() => { start.current = null; dragged.current = true; }}
      onPointerUp={event => {
        const origin = start.current;
        start.current = null;
        if (!origin) return;
        const dx = event.clientX - origin.x;
        if (Math.abs(dx) >= 30 && Math.abs(dx) > Math.abs(event.clientY - origin.y)) step(dx < 0 ? 1 : -1);
      }}>
      {entries.map((project, position) => (
        <Link key={project.id} ref={node => { links.current[position] = node; }}
          className={styles.orbitCard} href={project.href} aria-label={`Open ${project.title}`}
          tabIndex={position === index ? 0 : -1}
          aria-hidden={position !== index || undefined} data-active={position === index}
          style={{'--orbit-offset':orbitOffset(position, count)} as CSSProperties} draggable={false}
          onClick={event => {
            if (event.detail > 0 && dragged.current) event.preventDefault();
          }}>
          <Cover entry={project} active={position === index} />
        </Link>
      ))}
    </div>
    <div className={styles.caption}>
      <div aria-live="polite" aria-atomic="true">
        <h2>{entry.title}</h2>
      </div>
      {count > 1 && <div className={styles.controls}>
        <button type="button" className="action action-primary" aria-label="Previous project" onClick={() => step(-1)}><HoverIcon name="left"/></button>
        <button type="button" className="action action-primary" aria-label="Next project" onClick={() => step(1)}><HoverIcon name="right"/></button>
      </div>}
    </div>
    <noscript><ul>{entries.map(item => <li key={item.id}><a href={item.href}>{item.title}</a></li>)}</ul></noscript>
  </article>;
}
