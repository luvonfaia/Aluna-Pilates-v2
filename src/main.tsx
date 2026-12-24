import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import './i18n';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './lib/scrollTrigger';
import { setLenis } from './lib/lenis';
import { updateScrollStore } from './lib/scrollStore';

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!prefersReducedMotion) {
  const lenis = new Lenis({
    autoRaf: false,
    lerp: 0.08,
    syncTouch: true,
  });
  setLenis(lenis);
  lenis.on('scroll', (e: { scroll: number; velocity: number }) => {
    updateScrollStore(e.scroll, e.velocity);
    ScrollTrigger.update();
  });
  gsap.ticker.add((time: number) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
} else {
  window.addEventListener(
    'scroll',
    () => updateScrollStore(window.scrollY, 0),
    { passive: true }
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
