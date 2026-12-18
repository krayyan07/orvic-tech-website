'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { PortfolioEntry } from '../lib/portfolio';
import { motionEnabled, watchConceptMotion } from '../lib/concept-motion';
import { createContactSurface } from '../lib/contact-surface';
import type { createProductReel, ReelPose } from '../lib/product-reel';
import type { createScreenTunnel } from '../lib/screen-tunnel';

type Work = Pick<PortfolioEntry, 'id' | 'title' | 'service' | 'href' | 'image' | 'alt'>;
const rings = 9;
const screens = 8;
const agencyChapters = [
  { number: '01', side: 'left', from: .14, to: .32, title: 'Give your brand a', highlight: 'clear direction.',
    description: 'Define what you stand for and turn it into an identity people recognize.' },
  { number: '02', side: 'right', from: .36, to: .54, title: 'Build around', highlight: 'the people who use it.',
    description: 'Design and develop websites and apps that make the next step clear.' },
  { number: '03', side: 'left', from: .58, to: .72, title: 'Keep improving', highlight: 'after launch.',
    description: 'Connect campaigns, analytics, and automation so your team can see what is working.' },
];
const limit = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const progress = (section: HTMLElement) => {
  const rect = section.getBoundingClientRect();
  return limit(-rect.top / Math.max(1, rect.height - window.innerHeight));
};

export function ContactWater() {
  const section = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLImageElement>(null);
  const waterline = useRef<HTMLDivElement>(null);
  const reflection = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = section.current!;
    const room = scene.current!;
    const logo = mark.current!;
    const surfaceEdge = waterline.current!;
    const canvas = reflection.current!;
    const ctx = canvas.getContext('2d');
    const water = createContactSurface(schedule);
    let visible = false;
    let frame = 0;
    let width = 0, height = 0;
    let markWidth = 0, markHeight = 0;

    function phase() {
      const top = root.getBoundingClientRect().top;
      const style = getComputedStyle(room);
      if (style.position === 'sticky') {
        return limit((parseFloat(style.top) - top) / Math.max(1, root.clientHeight - room.clientHeight));
      }
      const lead = Math.min(155, innerHeight * .20);
      const available = document.documentElement.scrollHeight - innerHeight - scrollY - top + lead;
      const travel = Math.min(innerHeight * .62, surfaceEdge.clientHeight * 1.06, available);
      return limit((lead - top) / Math.max(1, travel));
    }

    function draw() {
      frame = 0;
      const enabled = root.hasAttribute('data-motion');
      const time = enabled ? phase() * 3.2 : 0;
      const drop = logo.getAnimations()[0];
      if (drop) drop.currentTime = time * 1000;
      const dip = logo.getBoundingClientRect().bottom - surfaceEdge.getBoundingClientRect().bottom;
      const strength = enabled ? limit(1 + dip / Math.max(1, logo.offsetHeight * .21)) : 1;
      root.style.setProperty('--contact-reflection', String(strength));
      if (!ctx || !logo.naturalWidth || !width || !height) return;
      ctx.clearRect(0, 0, width, height);
      const sourceWidth = logo.naturalWidth;
      const sourceHeight = logo.naturalHeight;
      const reach = Math.min(markHeight * .85, height * 1.23);
      if (reach <= 0) return;
      const visibleLogoBottom = 1 - limit(dip / markHeight, 0, .2);
      const impact = time - .62;
      const disturbance = impact >= 0 ? Math.exp(-impact * 2.2) : 0;
      for (let y = 0; y < Math.min(height, reach); y += 2) {
        const depth = y / reach;
        const wave = Math.sin(depth * 76 - time * 3.9) * .63 + Math.sin(depth * 143 + time * 2.45) * .37;
        const shimmer = .28 + .42 * Math.pow(.5 + .5 * wave, 1.8);
        const shock = Math.sin(depth * 28 - impact * 15) * disturbance;
        const shift = (Math.sin(depth * 46 - time * 2.1) + wave) * (2 + 15 * depth) + shock * 10;
        const sample = limit(visibleLogoBottom * (1 - depth) - wave * (.016 + .044 * depth), 0, .998) * sourceHeight;
        const span = markWidth * (1.01 + depth * .31 + wave * .045);
        ctx.globalAlpha = shimmer * strength * Math.pow(1 - depth, .9);
        ctx.drawImage(logo, 0, sample, sourceWidth, Math.min(sourceHeight - sample, Math.ceil(sourceHeight / reach * 3)),
          (width - span) * .5 + shift, y, span, 2);
      }
      ctx.globalAlpha = 1;
      water.paint(ctx, impact);
      root.dataset.reflecting = '';
    }

    function schedule() {
      if (visible && !document.hidden && !frame) frame = requestAnimationFrame(draw);
    }

    function resize() {
      if (!ctx) { schedule(); return; }
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      markWidth = logo.offsetWidth;
      markHeight = logo.offsetHeight;
      const scale = Math.min(devicePixelRatio, 1.5);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      water.resize(width, height, surfaceEdge.clientHeight, markWidth);
      schedule();
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    const sizes = new ResizeObserver(resize);
    sizes.observe(room);
    sizes.observe(logo);
    logo.addEventListener('load', resize);
    window.addEventListener('scroll', schedule, {passive:true});
    document.addEventListener('visibilitychange', schedule);
    observer.observe(room);
    const unwatch = watchConceptMotion(() => {
      root.toggleAttribute('data-motion', motionEnabled());
      schedule();
    });
    return () => {
      observer.disconnect();
      sizes.disconnect();
      water.dispose();
      cancelAnimationFrame(frame);
      logo.removeEventListener('load', resize);
      window.removeEventListener('scroll', schedule);
      document.removeEventListener('visibilitychange', schedule);
      unwatch();
      delete root.dataset.reflecting;
      delete root.dataset.motion;
      root.style.removeProperty('--contact-reflection');
    };
  }, []);

  return <section className="contact-sequence" id="contact" ref={section} aria-labelledby="contact-title">
    <div className="contact-water" ref={scene}>
      <div className="contact-water-copy">
        <h2 id="contact-title">Talk to <em>Orvic Tech.</em></h2>
        <p>Tell us what you&rsquo;re working on and where you could use a hand.</p>
      </div>
      <div className="water-stage" aria-hidden="true">
        <div className="water-reflection"><img src="/assets/orvic-lime-mark.svg" alt="" loading="lazy" /></div>
        <div className="water-mark-window" ref={waterline}>
          <img className="water-mark" ref={mark} src="/assets/orvic-lime-mark.svg" alt="" loading="lazy" />
        </div>
        <canvas className="water-live-reflection" ref={reflection} />
      </div>
      <form id="contact-start" className="contact-water-form" method="post">
        <h3>Send your inquiry.</h3>
        <p>Share your project brief and the email address where we can reach you.</p>
        <label>Your name<input name="name" type="text" autoComplete="name" maxLength={120} required /></label>
        <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        <button type="submit" className="action action-primary">Continue to project brief</button>
      </form>
    </div>
  </section>;
}


export function ScreenWell({ work }: { work: Work[] }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const webgl = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);

  useEffect(() => {
    const root = section.current!;
    const surface = stage.current!;
    const host = webgl.current!;
    const rows = Array.from(root.querySelectorAll<HTMLElement>('.well-ring'));
    const captions = Array.from(root.querySelectorAll<HTMLElement>('.well-chapter'));
    let frame = 0;
    let lastProgress = progress(root);
    let cameraProgress = lastProgress;
    let lastTime = 0;
    let velocity = 0;
    let spin = 0;
    let tilt = 0;
    let drag: {x: number; y: number} | undefined;
    let pointerOver = false;
    let visible = true;
    let currentChapter = 0;
    let scrollVelocity = 0;
    let lastScroll = scrollY;
    let x = 0, y = 0, targetX = 0, targetY = 0;
    let tunnel: ReturnType<typeof createScreenTunnel>;
    let initialized = false;
    let mounted = true;

    function loadTunnel() {
      if (initialized) return;
      initialized = true;
      void import('../lib/screen-tunnel').then(({ createScreenTunnel }) => {
        if (!mounted) return;
        tunnel = createScreenTunnel(host, work.map(item => `/assets/covers/${item.image.split('/').pop()}`));
        if (!tunnel) host.dataset.fallback = '';
      }).catch(() => { if (mounted) host.dataset.fallback = ''; });
    }

    function draw(time: number) {
      const dt = lastTime ? Math.min((time - lastTime) / 1000, .035) : 0;
      lastTime = time;
      const position = progress(root);
      cameraProgress += (position - cameraProgress) * (1 - Math.exp(-dt * 9));
      const rawVelocity = (scrollY - lastScroll) / Math.max(dt, .001) / innerHeight;
      lastScroll = scrollY;
      scrollVelocity += (limit(rawVelocity, -12, 12) - scrollVelocity) * (1 - Math.exp(-dt * 6));
      x += (targetX - x) * (1 - Math.exp(-dt * 3));
      y += (targetY - y) * (1 - Math.exp(-dt * 3));
      const drewTunnel = tunnel?.draw({
        progress:cameraProgress, velocity:scrollVelocity, seconds:dt, now:time, x, y,
        pointerX:targetX, pointerY:targetY, over:pointerOver, spin, tilt, dragging:!!drag,
      });
      if (!root.hasAttribute('data-scene-ready') && (drewTunnel || host.hasAttribute('data-fallback'))) {
        root.setAttribute('data-scene-ready', '');
      }
      velocity += ((position - lastProgress) * 1100 - velocity) * .12;
      lastProgress = position;
      if (!drewTunnel) {
        spin += dt * (10 + limit(velocity, -24, 24) * 14);
        const depth = position * (rings + 1.7);
        const spacing = Math.min(surface.clientWidth * .29, surface.clientHeight * .39);
        rows.forEach((row, index) => {
          const distance = index + .45 - depth;
          row.style.transform = `translateZ(${-distance * spacing}px) rotateZ(${index * 22.5 + spin * (index % 2 ? -1 : 1)}deg)`;
          row.style.opacity = String(limit((distance + .23) * 2) * limit(.86 - distance * .091));
        });
      }
      surface.style.setProperty('--well-floor', String(limit((position - .6) * 3)));
      const blackout = limit((position - .86) / .13);
      surface.style.setProperty('--well-blackout', blackout.toFixed(3));
      root.toggleAttribute('data-blackout', blackout > .82 && root.getBoundingClientRect().bottom >= innerHeight - 2);
      surface.style.setProperty('--well-intro-opacity', (1 - limit((position - .03) / .07)).toFixed(3));
      surface.style.setProperty('--well-intro-y', `${-40 * limit(position / .10)}px`);
      let nextChapter = position < .10 ? 0 : agencyChapters.length + 1;
      captions.forEach((caption, index) => {
        const {from, to} = agencyChapters[index];
        const enter = limit((position - from) / .04);
        const leave = limit((position - (to - .04)) / .04);
        const opacity = Math.min(enter, 1 - leave);
        caption.style.setProperty('--well-caption-opacity', opacity.toFixed(3));
        caption.style.setProperty('--well-caption-y', `${(1 - enter - leave) * 24}px`);
        if (opacity > .01) nextChapter = index + 1;
      });
      if (nextChapter !== currentChapter) {
        currentChapter = nextChapter;
        setChapter(nextChapter);
      }
      frame = requestAnimationFrame(draw);
    }

    function sync() {
      cancelAnimationFrame(frame);
      lastTime = 0;
      const enabled = motionEnabled();
      if (enabled && visible && !document.hidden) {
        loadTunnel();
        lastScroll = scrollY;
        frame = requestAnimationFrame(draw);
      }
      root.toggleAttribute('data-ready', enabled);
      if (!enabled || !visible) root.setAttribute('data-scene-ready', '');
      if (!enabled || !visible) delete root.dataset.blackout;
      if (!enabled) {
        currentChapter = 0;
        setChapter(0);
        rows.forEach(row => { row.style.removeProperty('transform'); row.style.removeProperty('opacity'); });
        surface.style.removeProperty('--well-floor');
        surface.style.removeProperty('--well-blackout');
        surface.style.removeProperty('--well-intro-opacity');
        surface.style.removeProperty('--well-intro-y');
        delete host.dataset.rendering;
        delete host.dataset.interaction;
      }
    }

    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(root);
    const unwatch = watchConceptMotion(sync);
    document.addEventListener('visibilitychange', sync);

    function start(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || event.button !== 0 || !motionEnabled() || (event.target as Element).closest('a,button')) return;
      drag = {x: event.clientX, y: event.clientY};
      surface.setPointerCapture(event.pointerId);
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return;
      const bounds = surface.getBoundingClientRect();
      targetX = (event.clientX - bounds.left) / bounds.width * 2 - 1;
      targetY = (event.clientY - bounds.top) / bounds.height * 2 - 1;
      pointerOver = Math.abs(targetX) <= 1 && Math.abs(targetY) <= 1;
      surface.style.setProperty('--well-x', `${(targetX + 1) * 50}%`);
      surface.style.setProperty('--well-y', `${(targetY + 1) * 50}%`);
      if (drag === undefined) return;
      spin += (event.clientX - drag.x) * .25;
      tilt += (event.clientY - drag.y) * .25;
      drag = {x: event.clientX, y: event.clientY};
    }
    function stop() { drag = undefined; }
    function leave() { pointerOver = false; }
    surface.addEventListener('pointerdown', start);
    surface.addEventListener('pointermove', move);
    surface.addEventListener('pointerleave', leave);
    surface.addEventListener('lostpointercapture', stop);
    return () => {
      mounted = false;
      tunnel?.dispose();
      cancelAnimationFrame(frame);
      observer.disconnect();
      delete root.dataset.ready;
      delete root.dataset.sceneReady;
      delete root.dataset.blackout;
      unwatch();
      document.removeEventListener('visibilitychange', sync);
      surface.removeEventListener('pointerdown', start);
      surface.removeEventListener('pointermove', move);
      surface.removeEventListener('pointerleave', leave);
      surface.removeEventListener('lostpointercapture', stop);
    };
  }, [work]);

  return <section className="screen-well" ref={section} aria-labelledby="hero-title">
    <div className="well-stage" ref={stage} data-chapter={chapter}>
      <div className="well-perspective" aria-hidden="true">
        {Array.from({ length: rings }, (_, row) => <div className="well-ring" key={row} style={{'--ring': row} as CSSProperties}>
          {Array.from({ length: screens }, (_, slot) => {
            const item = work[(row * 5 + slot * 7) % work.length];
            return <div className="well-screen" key={slot} style={{'--angle': `${slot * 360 / screens}deg`} as CSSProperties}>
              <img src={`/assets/${row < 2 ? 'covers' : 'walls'}/${item.image.split('/').pop()}`}
                alt="" decoding="async" draggable={false} />
            </div>;
          })}
        </div>)}
      </div>
      <div className="well-webgl" ref={webgl} aria-hidden="true" />
      <div className="well-logo" aria-hidden="true"><img src="/assets/orvic-lime-mark.svg" alt="" /></div>
      <div className="well-shade" aria-hidden="true" />
      <div className="well-intro">
        <h1 id="hero-title">Your digital agency<br />from brand to <em>launch.</em></h1>
        <p>We design brands, build websites and apps, and help businesses grow after launch.</p>
        <nav className="well-actions" aria-label="Homepage actions">
          <a className="action action-primary" href="#idea">Start a project</a>
          <a className="action action-secondary" href="/portfolio">View our work</a>
        </nav>
      </div>
      {agencyChapters.map((item, index) => <div className="well-chapter" data-side={item.side}
        data-active={chapter === index + 1} key={item.number} aria-hidden={chapter !== index + 1}>
        <p className="well-chapter-number">{item.number}</p>
        <h2>{item.title} <em>{item.highlight}</em></h2>
        <p className="well-chapter-description">{item.description}</p>
      </div>)}
      {chapter === 0 && <p className="well-hint">Scroll to explore</p>}
      <div className="well-blackout" aria-hidden="true" />
    </div>
  </section>;
}

const reelStops = {
  desktop: [
    {x: -6.6, y: 4.8, z: -3.2, pitch: .35, yaw: .75, roll: .38, scale: .62},
    {x: -1.45, y: 0, z: 0, pitch: 0, yaw: .32, roll: 0, scale: .9},
    {x: -6.2, y: -4.7, z: -3.4, pitch: -.35, yaw: .75, roll: -.32, scale: .62},
  ],
  mobile: [
    {x: -2.4, y: 5.2, z: -3, pitch: .3, yaw: .4, roll: .3, scale: .45},
    {x: 0, y: 1.3, z: 0, pitch: 0, yaw: 0, roll: 0, scale: .62},
    {x: 2.2, y: -4.6, z: -3, pitch: -.3, yaw: .4, roll: -.25, scale: .45},
  ],
};

const compactProjectLabels: Record<string, string> = {
  trivio: 'Project tools',
  'sav-live': 'Messaging',
  erp: 'Distributor ERP',
  vision: 'Recognition',
  'candidate-sourcing': 'Talent',
  'backlink-automation': 'Content',
  'inventory-management': 'Inventory',
  'email-marketing': 'Engagement',
};
const smoothReel = (n: number) => n * n * (3 - 2 * n);

function reelPose(stops: ReelPose[], offset: number): ReelPose {
  const rest = stops[1];
  const edge = stops[offset < 0 ? 0 : 2];
  const weight = smoothReel(Math.min(1, Math.abs(offset)));
  const beyond = Math.max(0, Math.abs(offset) - 1);
  const mix = (a: number, b: number) => a + (b - a) * weight;
  return {
    x: mix(rest.x, edge.x) - beyond * 2.5,
    y: mix(rest.y, edge.y) - Math.sign(offset) * beyond * 2.5,
    z: mix(rest.z, edge.z) - beyond * 2,
    pitch: mix(rest.pitch, edge.pitch),
    yaw: mix(rest.yaw, edge.yaw),
    roll: mix(rest.roll, edge.roll),
    scale: mix(rest.scale, edge.scale),
  };
}

export function CurvedReel({ work }: { work: Work[] }) {
  const section = useRef<HTMLElement>(null);
  const screens = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = section.current!;
    const host = screens.current!;
    const scale = ruler.current!;
    const cards = Array.from(host.querySelectorAll<HTMLElement>('.reel-screen'));
    const lastIndex = cards.length - 1;
    let renderer: ReturnType<typeof createProductReel> | undefined;
    let attempted = false;
    let loading = false;
    let disposed = false;
    let visible = false;
    let frame = 0;
    let current = 0;
    let shown = 0;
    let last = 0;

    function draw(now: number) {
      const position = progress(root);
      const raw = position * lastIndex;
      scale.style.setProperty('--reel-progress', String(position));
      const step = limit(Math.floor(raw), 0, lastIndex - 1);
      const target = step + smoothReel(limit((raw - step - .25) / .5));
      const dt = Math.min(.05, (now - last) / 1000);
      const next = current + (target - current) * (1 - Math.exp(-dt * 7));
      const speed = Math.abs(next - current) / Math.max(.001, dt);
      current = Math.abs(target - next) < .0001 ? target : next;
      last = now;
      const mobile = host.clientWidth < 768;
      const stops = mobile ? reelStops.mobile : reelStops.desktop;
      const fit = Math.min(1, host.clientWidth / Math.max(1, host.clientHeight) / (mobile ? .48 : 1.6));
      const poses = cards.map((card, i) => {
        const distance = Math.abs(i - current);
        const pose = reelPose(stops, i - current);
        pose.x *= fit;
        pose.scale *= fit;
        if (!host.hasAttribute('data-webgl')) {
          card.style.transform = `translate(-50%, -50%) translate3d(calc(var(--reel-unit) * ${pose.x}), calc(var(--reel-unit) * ${-pose.y}), calc(var(--reel-unit) * ${pose.z})) rotateX(${-pose.pitch}rad) rotateY(${pose.yaw}rad) rotateZ(${-pose.roll}rad) scale(${pose.scale})`;
          card.style.opacity = String(limit(2.2 - distance));
          card.style.zIndex = String(100 - Math.round(distance * 10));
        }
        return pose;
      });
      renderer?.draw(poses, current, speed, now);
      const destination = Math.round(target);
      if (destination !== shown && Math.abs(current - destination) < .3) {
        shown = destination;
        setActive(destination);
      }
      frame = requestAnimationFrame(draw);
    }

    function sync() {
      const enabled = motionEnabled();
      root.toggleAttribute('data-ready', enabled);
      root.dataset.motionResolved = '';
      if (!enabled || !visible || document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        if (!enabled) {
          renderer?.dispose();
          renderer = undefined;
          attempted = false;
        }
        return;
      }
      if (!attempted && !loading) {
        loading = true;
        void import('../lib/product-reel').then(({createProductReel}) => {
          if (disposed || !motionEnabled()) return;
          attempted = true;
          try {
            renderer = createProductReel(host, work.map(item => item.image));
          } catch {
            // The CSS reel shares the same poses when a WebGL context is unavailable.
          }
        }).catch(() => { attempted = motionEnabled(); }).finally(() => { loading = false; });
      }
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, {rootMargin: '20% 0px'});
    observer.observe(root);
    const resize = new ResizeObserver(() => renderer?.resize());
    resize.observe(host);
    const unwatch = watchConceptMotion(sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      unwatch();
      renderer?.dispose();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [work]);

  const item = work[active];
  function go(index: number) {
    const root = section.current!;
    const rect = root.getBoundingClientRect();
    const destination = limit(index, 0, work.length - 1);
    window.scrollTo({top: scrollY + rect.top + destination * (rect.height - innerHeight) / (work.length - 1), behavior:'smooth'});
  }

  return <section id="work" className="concept-reel" style={{'--reel-length': work.length} as CSSProperties} ref={section} aria-labelledby="work-title">
    <div className="reel-stage">
      <h2 id="work-title">Our products</h2>
      <div className="reel-screens" ref={screens} aria-hidden="true">
        {work.map(entry => <figure className="reel-screen" key={entry.id}>
          <img src={entry.image} alt="" decoding="async" draggable={false} />
        </figure>)}
      </div>
      <div className="reel-caption">
        <div className="reel-details" key={item.id}>
          <span className="reel-count">{String(active + 1).padStart(2, '0')} / {String(work.length).padStart(2, '0')}</span>
          <h3>{item.title}</h3><p>{item.service}</p>
        </div>
        <a className="action action-primary" href={item.href}>View project</a>
        <div className="reel-controls">
          <button type="button" onClick={() => go(active - 1)} disabled={active === 0}>Previous</button>
          <button type="button" onClick={() => go(active + 1)} disabled={active === work.length - 1}>Next</button>
        </div>
        <a className="reel-portfolio" href="/portfolio">Explore more</a>
      </div>
      <nav className="reel-ruler" ref={ruler} aria-label="Project progress">
        <div className="reel-ruler-ticks" aria-hidden="true" />
        {work.map((entry, index) => <button key={entry.id} type="button" aria-label={entry.title}
          aria-current={index === active ? 'step' : undefined} onClick={() => go(index)}>
          <span className="reel-ruler-full">{entry.title}</span>
          <span className="reel-ruler-compact">{compactProjectLabels[entry.id] ?? entry.title}</span>
        </button>)}
      </nav>
      <ol className="reel-list">
        {work.map(entry => <li key={entry.id}><a href={entry.href}><img src={entry.image} alt={entry.alt} loading="lazy" /><span>{entry.title}</span></a></li>)}
      </ol>
    </div>
  </section>;
}
