import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const PARTS = ['.head', '.pair > div', '.duo > div', '.event', '.call', '.faq', '.steps > li', '.thirds > div', '.halves > div', '.lines.cols', '.wide', '.band > :not(.behind)', '.group', '.people li', '.founders', '.report'].map((p) => `.page ${p}`).join(',');

/** Parts of a page settle into place once, the first time you scroll to them. Anything already on screen, and visitors who ask for less motion, skip it. */
export default function Rise() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const parts = [...document.querySelectorAll<HTMLElement>(PARTS)].filter((e) => !e.parentElement!.closest(PARTS) && e.getBoundingClientRect().top > innerHeight);
    // a fast flick can jump right past a part, so each time also bring in everything above the bottom of the screen
    const show = () => { for (const e of parts) if (e.dataset.rise === 'wait' && e.getBoundingClientRect().top < innerHeight * 0.93) { e.dataset.rise = 'in'; see.unobserve(e); } };
    const see = new IntersectionObserver(show, { rootMargin: '0px 0px -7% 0px' });
    addEventListener('scrollend', show);
    for (const e of parts) {
      // neighbours in a row follow each other by a beat
      e.style.setProperty('--beat', String([...e.parentElement!.children].indexOf(e) % 4));
      e.dataset.rise = 'wait';
      see.observe(e);
    }
    return () => { see.disconnect(); removeEventListener('scrollend', show); for (const e of parts) delete e.dataset.rise; };
  }, [pathname]);
  return null;
}
