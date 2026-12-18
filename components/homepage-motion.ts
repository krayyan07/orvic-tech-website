import { gsap } from 'gsap';

export function setupHomepageScene(root: HTMLElement, setup: () => () => void) {
  const context = gsap.context(setup, root);
  return () => context.revert();
}
