'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { services } from '../lib/catalog';
import { portfolioEntries } from '../lib/portfolio';
import { motionEnabled, watchConceptMotion } from '../lib/concept-motion';
import { setupHomepageScene } from './homepage-motion';
import s from './ServiceReveal.module.css';

const sequenceNumber = (n: number) => String(n).padStart(2, '0');
const serviceWord = 'services';
const workByService: Record<(typeof services)[number]['name'], string | null> = {
  'Web Development': 'web-work-study',
  'Mobile Apps': 'mobile-work-study',
  'E-commerce': 'commerce-work-study',
  'Branding & Growth Marketing': 'brand-work-study',
  'Custom Software': 'erp',
  'UI/UX Design': 'ux-work-study',
  'AI & Automation': 'vision',
  'Cloud & DevOps': 'cloud-work-study',
  'E-book Design': null,
  'Animation & Motion Graphics': null,
};
const featuredWork = services.map(service => {
  const projectId = workByService[service.name];
  if (!projectId) return {
    title: service.name === 'E-book Design' ? 'Plan an e-book' : 'Plan an animation',
    image: '', href: '#project-intake', link: { 'data-plan': '', 'data-plan-service': service.name },
  };
  const entry = portfolioEntries.find(item => item.id === projectId);
  if (!entry) throw new Error(`Missing featured work for ${service.name}`);
  return { ...entry, link: { 'aria-label': `${service.name}: view ${entry.title}` } };
});

export default function ServiceReveal() {
  const section = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const ink = useRef<HTMLDivElement>(null);
  const lines = useRef<SVGSVGElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const serviceList = useRef<HTMLDListElement>(null);
  const viewSwitch = useRef<HTMLButtonElement>(null);
  const restoreScene = useRef(false);
  const [browseList, setBrowseList] = useState(false);

  useEffect(() => {
    const root = section.current, stage = scene.current, background = word.current, fill = ink.current;
    const track = rail.current, list = serviceList.current, drawing = lines.current;
    if (!root || !stage || !background || !fill || !track || !list || !drawing) return;
    if (browseList) {
      ScrollTrigger.refresh();
      root.scrollIntoView({ block: 'start', behavior: 'instant' });
      list.querySelector('a')?.focus({ preventScroll: true });
      const unwatch = watchConceptMotion(() => root.toggleAttribute('data-can-return', motionEnabled()));
      return () => { unwatch(); root.removeAttribute('data-can-return'); };
    }
    gsap.registerPlugin(ScrollTrigger);
    const stacked = matchMedia('(max-width: 47.99rem)');
    const enterScene = () => setupHomepageScene(root, () => {
      const mobile = stacked.matches;
      list.inert = true;
      root.dataset.animated = '';
      const cards = Array.from(track.children) as HTMLElement[];
      const horizontalTravel = () => track.scrollWidth + stage.clientWidth;
      const size = () => root.style.setProperty('--service-travel', `${mobile
        ? Math.min(stage.clientHeight * .52, 360) * (cards.length - 1)
        : Math.max(innerHeight * 3.9, horizontalTravel() * .82)}px`);
      size();
      const bounds = {
        trigger: root,
        start: () => 'top ' + getComputedStyle(root).scrollMarginTop,
        end: 'bottom bottom',
        invalidateOnRefresh: true,
      };
      const strokes = Array.from(drawing.querySelectorAll('path'));
      const [trunk, ...branches] = strokes;
      gsap.timeline({scrollTrigger: {...bounds, scrub: .2}, defaults: {ease: 'none'}})
        .to(trunk, {strokeDashoffset: 0, duration: .30}, .02)
        .to(branches, {strokeDashoffset: 0, duration: .13, stagger: .022}, .32)
        .to([...branches, trunk], {strokeDashoffset: -1, duration: .11, stagger: .005}, .83);
      let settle = () => {};
      if (mobile) {
        gsap.timeline({scrollTrigger: {...bounds, scrub: true, onRefreshInit: size}, defaults: {ease: 'none'}})
          .fromTo(cards.slice(1), {y: () => stage.clientHeight}, {
            y: (index: number) => (index + 1) * Math.min(8, stage.clientHeight * .014),
            duration: .16, stagger: .1,
          }, .04);
      } else {
        const scale = gsap.quickTo(cards, 'scale', {duration: .35, ease: 'power2.out'});
        const shakeX = gsap.quickTo(stage, 'x', {duration: .11, ease: 'power2.out'});
        const shakeY = gsap.quickTo(stage, 'y', {duration: .11, ease: 'power2.out'});
        settle = () => { scale(1); shakeX(0); shakeY(0); };
        ScrollTrigger.addEventListener('scrollEnd', settle);
        gsap.to(track, {x: () => -horizontalTravel(), ease: 'none', scrollTrigger: {
          ...bounds, scrub: true, onRefreshInit: size, onLeave: settle, onLeaveBack: settle,
          onUpdate: self => {
            if (!self.isActive) return;
            const speed = Math.min(Math.abs(self.getVelocity()) / 2400, 1);
            const phase = self.progress * 690;
            scale(1 - speed * .5);
            shakeX(Math.sin(phase) * speed * 5);
            shakeY(Math.cos(phase * 1.17) * speed * 3);
          },
        }});
        const letterBeat = () => Math.min(100, stage.clientWidth * .075);
        gsap.timeline({scrollTrigger: {...bounds, scrub: .2}, defaults: {ease: 'none'}})
          .fromTo(background.children, {y: (index: number) => index * letterBeat()}, {y: 0, duration: .1}, 0)
          .fromTo(fill, {clipPath: 'inset(0 0 0 100%)'}, {clipPath: 'inset(0 0 0 0%)', duration: .3}, .1)
          .to(fill, {clipPath: 'inset(0 100% 0 0)', duration: .5}, .4)
          .to(background.children, {y: (index: number) => -(index * letterBeat() + stage.clientHeight * .65), duration: .1}, .9);
      }
      if (restoreScene.current) {
        restoreScene.current = false;
        root.scrollIntoView({ block: 'start', behavior: 'instant' });
        viewSwitch.current?.focus({ preventScroll: true });
        ScrollTrigger.refresh();
      }
      return () => {
        ScrollTrigger.removeEventListener('scrollEnd', settle);
        list.inert = false;
        delete root.dataset.animated;
        root.style.removeProperty('--service-travel');
      };
    });
    let closeScene: (() => void) | undefined;
    const unwatch = watchConceptMotion(() => {
      if (motionEnabled()) closeScene ??= enterScene();
      else { closeScene?.(); closeScene = undefined; }
      ScrollTrigger.refresh();
    });
    function resizeScene() {
      if (!closeScene) return;
      closeScene();
      closeScene = enterScene();
      ScrollTrigger.refresh();
    }
    stacked.addEventListener('change', resizeScene);
    return () => { unwatch(); stacked.removeEventListener('change', resizeScene); closeScene?.(); };
  }, [browseList]);

  return <section id="services" ref={section} className={s.section} data-directory-open={browseList || undefined} aria-labelledby="services-title">
    <div className={s.stage}>
      <header className={s.heading}><h2 id="services-title">Services<span>.</span></h2>
        <div className={s.headingActions}><button ref={viewSwitch} type="button" className={`action action-primary ${s.browse}`} aria-controls="service-directory" aria-expanded={browseList} onClick={() => {
          restoreScene.current = browseList;
          setBrowseList(!browseList);
        }}>{browseList ? 'Back to animation' : 'Browse all services'}</button>
        </div>
      </header>
      <div className={s.scene} ref={scene} data-service-scene="">
        <svg className={s.trace} ref={lines} data-service-lines="" viewBox="0 0 1200 700" preserveAspectRatio="none" aria-hidden="true">
          <path pathLength="1" d="M-12 112 H276 L340 176 H434 L492 118 H720 L782 180 H946 L1002 236 V424 L945 481 H798 L733 546 H557 L500 603 H269 L207 541 V430 L153 376 H-12" />
          <path pathLength="1" d="M104 112 V161 L137 194 H248 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0" />
          <path pathLength="1" d="M276 112 V83 L316 43 H421 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0" />
          <path pathLength="1" d="M434 176 V218 L474 258 H564 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0" />
          <path pathLength="1" d="M626 118 V88 L659 55 H771 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0" />
          <path pathLength="1" d="M892 180 V138 L934 96 H1091 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0" />
          <path pathLength="1" d="M1002 270 H1072 L1106 236 H1153 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0" />
          <path pathLength="1" d="M1002 397 H1071 L1111 437 H1153 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0" />
          <path pathLength="1" d="M945 481 L1006 542 H1108 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0" />
          <path pathLength="1" d="M798 481 L751 434 H654 a7 7 0 1 0 -14 0 a7 7 0 1 0 14 0" />
          <path pathLength="1" d="M733 546 V601 L767 635 H907 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0" />
          <path pathLength="1" d="M500 603 V636 L472 664 H373 a7 7 0 1 0 -14 0 a7 7 0 1 0 14 0" />
          <path pathLength="1" d="M207 513 H155 L112 556 H62 a7 7 0 1 0 -14 0 a7 7 0 1 0 14 0" />
        </svg>
        <div className={s.backdrop} ref={word} data-service-word={serviceWord} aria-hidden="true">
          {[...serviceWord].map((letter, index) => <span key={index}>{letter}</span>)}
        </div>
        <div className={s.highlight} ref={ink} data-service-fill="" aria-hidden="true">{serviceWord}</div>
        <div className={s.rail} ref={rail} data-service-rail="">
          {services.map((service, index) => <article key={service.name} className={s.card}>
              <span className={s.cardIndex} aria-hidden="true">Service {sequenceNumber(index + 1)}</span>
              <h3>{service.name}</h3>
              <p>{service.description}</p>
          </article>)}
        </div>
      </div>
    </div>
    <dl id="service-directory" ref={serviceList} className={s.list}>{services.map((service, index) => <div key={service.name} data-inquiry={!featuredWork[index].image || undefined}>
      <dt><a href={featuredWork[index].href} {...featuredWork[index].link}>{service.name}</a></dt>
      <dd>{service.description}<span className={s.deliverables}>{service.deliverables}</span><span className={s.projectName}>{featuredWork[index].title}</span>
        {featuredWork[index].image && <img className={s.projectImage} src={`/assets/walls/${featuredWork[index].image.split('/').pop()}`} alt="" loading="lazy" decoding="async" width="120" height="90" />}
      </dd>
    </div>)}</dl>
  </section>;
}
