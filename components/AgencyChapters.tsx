'use client';

import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { motionEnabled, watchConceptMotion } from '../lib/concept-motion';
import { setupHomepageScene } from './homepage-motion';
import { listenForSteps } from './scroll-step-gestures';
import s from './AgencyChapters.module.css';

const chapters = [
  {id:'agency', label:'Agency', title:'One team from first sketch to launch', intro:'Brand, product and launch work move together.',
    detail:'Start with the work.', copy:'Tell us what your team is trying to change. Our project planner will help you outline a brief you can edit and share.'},
  {id:'pricing', label:'Pricing', title:'A quote for your project', intro:'A new storefront, a mobile app and an integration each take different work. We price your project around its scope.',
    detail:'What shapes your quote.', copy:'Three things help us estimate the work.'},
] as const;
const deliverables = [
  {title:'Brand direction', copy:'A wordmark, color palette and type choices that give the work a clear visual direction.'},
  {title:'Working build', copy:'Designed screens and a working prototype your team can test before release.'},
  {title:'Launch handoff', copy:'A release checklist and practical guide for running and growing what we built.'},
] as const;

export default function AgencyChapters() {
  const book = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const root = book.current;
    if (!root) return;
    const start = () => setupHomepageScene(root, () => {
      const tracks = Array.from(root.querySelectorAll<HTMLElement>('[data-track]'));
      const panels = tracks.map(track => Array.from(track.children) as HTMLElement[]);
      const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('nav a'));
      const anchors = root.querySelectorAll<HTMLElement>('[data-stop]');
      const deliverablePanels = Array.from(root.querySelectorAll<HTMLElement>('[data-deliverable]'));
      const deliverableLabels = Array.from(root.querySelectorAll<HTMLElement>('[data-deliverable-label]'));
      const rule = root.querySelector<HTMLElement>('[data-deliverable-rule]');
      const last = 4;
      let settled = 0, target = -1;
      let slide: gsap.core.Tween | undefined;
      let reveal: gsap.core.Tween | undefined;
      root.dataset.split = '';

      function select(side: number, index: number) {
        const moveFocus = panels[side].some((panel, i) => i !== index && panel.contains(document.activeElement));
        panels[side].forEach((panel, i) => { panel.inert = i !== index; });
        if (side === 0) links.forEach((link, i) => {
          if (i === index) link.setAttribute('aria-current','location');
          else link.removeAttribute('aria-current');
        });
        if (moveFocus) panels[side][index].focus({preventScroll:true});
      }
      function position(stop: number, side: number) {
        return Number(stop >= (side === 0 ? 4 : 3));
      }
      function alignRule(immediate: boolean) {
        const label = deliverableLabels.find(item => item.hasAttribute('aria-current'));
        if (!rule || !label || !label.parentElement) return;
        const range = document.createRange();
        range.selectNodeContents(label);
        // On narrow screens the underline follows the line directly above it.
        const lines = range.getClientRects();
        const text = lines[lines.length - 1];
        if (!text) return;
        const bounds = {x:text.left - label.parentElement.getBoundingClientRect().left, width:text.width};
        gsap.killTweensOf(rule);
        if (immediate) gsap.set(rule, bounds);
        else gsap.to(rule, {...bounds, duration:.42, ease:'power2.inOut'});
      }
      function selectDeliverable(index: number, immediate = false) {
        reveal?.kill();
        deliverablePanels.forEach((panel, i) => { panel.inert = i !== index; });
        deliverableLabels.forEach((label, i) => {
          if (i === index) label.setAttribute('aria-current','step');
          else label.removeAttribute('aria-current');
        });
        alignRule(immediate);
        if (!immediate) reveal = gsap.fromTo(deliverablePanels[index], {autoAlpha:0, y:12}, {autoAlpha:1, y:0, duration:.32, ease:'power2.out'});
        else gsap.set(deliverablePanels[index], {clearProps:'opacity,visibility,transform'});
      }
      function advance() {
        if (slide || settled === target) return;
        const next = settled + Math.sign(target - settled);
        if (next <= 2 && settled <= 2) {
          selectDeliverable(next);
          slide = gsap.delayedCall(.42, () => { settled = next; slide = undefined; advance(); });
          return;
        }
        const side = position(settled,0) === position(next,0) ? 1 : 0;
        const index = position(next,side);
        select(side,index);
        if (next <= 2) selectDeliverable(next);
        slide = gsap.to(tracks[side], {
          yPercent:-100 * index, duration:.58, ease:'power2.inOut',
          onComplete:() => { settled = next; slide = undefined; advance(); },
        });
      }
      function sync(progress: number) {
        const next = Math.round(progress * last);
        if (next === target) return;
        const jump = target < 0 || Math.abs(next - target) > 1;
        target = next;
        if (!jump) { advance(); return; }
        slide?.kill();
        slide = undefined;
        settled = next;
        selectDeliverable(Math.min(next,2), true);
        tracks.forEach((track,side) => {
          const index = position(next,side);
          select(side,index);
          gsap.set(track,{yPercent:-100 * index});
        });
      }
      function bounds() {
        const offset = parseFloat(getComputedStyle(anchors[0]).scrollMarginTop);
        const start = scrollY + anchors[0].getBoundingClientRect().top - offset;
        const end = scrollY + anchors[anchors.length - 1].getBoundingClientRect().top - offset;
        return {start, end};
      }
      function update() {
        const {start, end} = bounds();
        sync(Math.max(0, Math.min(1, (scrollY - start) / Math.max(1, end - start))));
      }
      function reflow() {
        update();
        alignRule(true);
      }
      update();
      const sizes = new ResizeObserver(reflow);
      sizes.observe(root);
      const main = root.closest('main');
      if (main) sizes.observe(main);
      window.addEventListener('scroll', update, {passive:true});
      document.fonts.addEventListener('loadingdone', reflow);
      const release = listenForSteps(root, direction => {
        const {start, end} = bounds();
        const next = target + direction;
        if (scrollY < start - 2 || scrollY > end + 2 || next < 0 || next > last) return false;
        window.scrollTo({top:start + (end - start) * next / last,behavior:'instant'});
        update();
        return true;
      });
      return () => {
        release();
        sizes.disconnect();
        window.removeEventListener('scroll', update);
        document.fonts.removeEventListener('loadingdone', reflow);
        slide?.kill();
        reveal?.kill();
        if (rule) gsap.killTweensOf(rule);
        tracks.forEach(track => track.style.removeProperty('transform'));
        delete root.dataset.split;
        panels.flat().forEach(panel => { panel.inert = false; });
        links.forEach(link => link.removeAttribute('aria-current'));
        deliverablePanels.forEach(panel => { panel.inert = false; gsap.set(panel,{clearProps:'opacity,visibility,transform'}); });
        deliverableLabels.forEach(label => label.removeAttribute('aria-current'));
        if (rule) gsap.set(rule,{clearProps:'transform,width'});
      };
    });
    let stop: (() => void) | undefined;
    const unwatch = watchConceptMotion(() => {
      if (motionEnabled()) stop ??= start();
      else {
        stop?.();
        stop = undefined;
      }
    });
    return () => {
      unwatch();
      stop?.();
    };
  }, []);
  return <section id="agency-information" ref={book} className={s.book} aria-label="Agency and pricing">
    {chapters.map(({id},i) => <div key={id} id={id} data-stop="" className={s.anchor} style={{order:3*i}} />)}
    <div className={s.stage}>
      <div className={s.leftWindow}><div data-track="left" className={s.track}>
        {chapters.map((chapter,i) => <div key={chapter.id} className={s.intro} data-intro="" tabIndex={-1} style={{order:3*i+1}}>
          <h2 id={chapter.id+'-title'}>{chapter.title}<span>.</span></h2>
          <p>{chapter.intro}</p>
        </div>)}
      </div></div>
      <nav aria-label="Agency information" className={s.index}>{chapters.map((item,k) =>
        <a key={item.id} href={'#'+item.id}><span>0{k+1}</span>{item.label}</a>
      )}</nav>
      <div className={s.rightWindow}><div data-track="right" className={s.track}>
        {chapters.map((chapter,i) => <div key={chapter.id} className={s.detail} data-detail="" tabIndex={-1} style={{order:3*i+2}}>
          <div className={s.top}><span>0{i+1}</span><small>{chapter.label}</small></div>
          {chapter.id==='agency' ? <div className={s.deliverables}>
            <div className={s.deliverableLabels} aria-label="Agency deliverables">
              {deliverables.map(item => <span key={item.title} data-deliverable-label="">{item.title}</span>)}
              <span className={s.deliverableRule} data-deliverable-rule="" aria-hidden="true" />
            </div>
            <div className={s.deliverableContent}>{deliverables.map(item => <div key={item.title} data-deliverable="">
              <h3>{item.title}</h3><p>{item.copy}</p>
            </div>)}</div>
          </div> : <><h3>{chapter.detail}</h3><p>{chapter.copy}</p></>}
          {chapter.id==='pricing' && <ul>
            <li>The features, design work and integrations you need</li>
            <li>The assets, content and systems you already have</li>
            <li>Your launch date and first-release priorities</li>
          </ul>}
          <div className="agency-actions">
            <button className="action action-primary" data-plan>{i===0?'Plan a project':'Build my quote brief'}</button>
            {chapter.id==='agency' && <button className="action action-secondary" data-contact>Contact the agency</button>}
          </div>
        </div>)}
      </div></div>
    </div>
  </section>;
}
