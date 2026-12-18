export function motionEnabled() {
  return document.documentElement.dataset.siteMotion !== 'off';
}

export function watchConceptMotion(sync: () => void) {
  const observer = new MutationObserver(sync);
  observer.observe(document.documentElement, {attributeFilter:['data-site-motion']});
  sync();
  return () => observer.disconnect();
}
