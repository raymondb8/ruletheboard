import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Where the page has to be scrolled to so that the thing you picked sits in the middle of the screen. */
function spot(id: string) {
  const el = document.getElementById(id);
  if (!el) return null;
  const end = document.documentElement.scrollHeight - innerHeight;
  if (el.tagName === 'FOOTER') return end;
  // the homepage steps and the colored page tops are a full screen each, so they go edge to edge
  const full = el.closest('.stop, .world');
  if (full) return full.getBoundingClientRect().top + scrollY;
  // measure what is in the section, not the empty space or the faint pieces around it
  const inside = el.matches('.tone') ? [el] : [...el.children].filter((c) => !c.matches('.behind, .anchor'));
  const boxes = (inside.length ? inside : [el]).map((c) => c.getBoundingClientRect()).filter((b) => b.height);
  if (!boxes.length) return null;
  const top = Math.min(...boxes.map((b) => b.top)), tall = Math.max(...boxes.map((b) => b.bottom)) - top;
  const bar = innerWidth < 768 ? 84 : 100, room = innerHeight - bar;
  // too tall to fit: start at its heading, just under the menu
  const gap = tall < room ? (room - tall) / 2 : innerWidth < 768 ? 10 : 24;
  return Math.max(0, Math.min(end, top + scrollY - bar - gap));
}

/** A new page opens at its top. A link to a section centers that section, also when you pick the same one twice. */
export default function ScrollToTop() {
  const { pathname, hash, key } = useLocation(), navigate = useNavigate();
  const first = useRef(true), page = useRef(pathname);

  useEffect(() => {
    const same = page.current === pathname;
    page.current = pathname;
    if (!hash) {
      if (first.current) scrollTo(0, 0); else scrollTo({ top: 0, behavior: same && !still() ? 'smooth' : 'instant' });
      first.current = false;
      return;
    }
    const id = decodeURIComponent(hash.slice(1)), jump = first.current || !same || still() || 'travel' in document.documentElement.dataset;
    let taken = false; // you started scrolling yourself, so leave the page alone
    const go = (behavior: ScrollBehavior) => {
      const y = spot(id);
      if (!taken && y !== null && Math.abs(y - scrollY) > 2) scrollTo({ top: y, behavior });
    };
    const mine = () => { taken = true; }, mineToo = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    mineToo.forEach((e) => addEventListener(e, mine, { passive: true }));
    const raf = requestAnimationFrame(() => go(jump ? 'instant' : 'smooth'));
    // photos and fonts can still move things while the page loads, so look again once it has settled
    const again = (jump ? [120, 400, 900] : [1100]).map((ms) => setTimeout(() => { go(jump ? 'instant' : 'smooth'); first.current = false; }, ms));
    const loaded = () => go('instant');
    if (first.current) addEventListener('load', loaded, { once: true });
    return () => { cancelAnimationFrame(raf); again.forEach(clearTimeout); removeEventListener('load', loaded); mineToo.forEach((e) => removeEventListener(e, mine)); };
  }, [pathname, hash, key]);

  // plain "#section" links on the page go the same way as the menu
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !a.getAttribute('href')?.startsWith('#') || a.hash.length < 2 || a.hash === '#main') return;
      e.preventDefault();
      navigate(a.hash);
    };
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, [navigate]);

  return null;
}
