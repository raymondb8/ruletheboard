import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

/** The colour each page opens on (see PageTop and world/home.ts). */
const COLORS: Record<string, string> = { '/': '#f4615f', '/programs': '#2bbdb9', '/scholars': '#f4615f', '/trainers': '#8fd0f5', '/about': '#8cc861', '/get-involved': '#ffc93f', '/tournament-guide': '#fb9e2c' };
const clean = (p: string) => p.replace(/(.)\/$/, '$1');

/** Set while <PageChange> is on the page. Opens `to` with the colour starting at x, y. */
export const travel: { go?: (to: string, x: number, y: number) => void } = {};

/**
 * Moving between pages: the next page's own colour floods out from where you tapped, the page is swapped
 * behind it, and the colour lifts once the new page is drawn. Links stay ordinary links: new tabs, back and
 * forward, and visitors who ask for less motion all skip this.
 */
export default function PageChange() {
  const box = useRef<HTMLDivElement>(null), latest = useNavigate(), nav = useRef(latest);
  // the router hands out a new navigate on every page; keep the newest without restarting the effect, which would stop a change halfway
  useEffect(() => { nav.current = latest; }, [latest]);

  useEffect(() => {
    const el = box.current!, wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    let turn = 0;
    const go = async (to: string, x: number, y: number) => {
      const color = COLORS[clean(to.split('#')[0])];
      if (!color || matchMedia('(prefers-reduced-motion: reduce)').matches) { nav.current(to); return; }
      const mine = ++turn, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 2;
      el.getAnimations().forEach((a) => a.cancel());
      el.style.background = color;
      el.style.pointerEvents = '';
      el.style.visibility = 'visible';
      const old = document.querySelector('#main')?.firstElementChild;
      el.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${r}px at ${x}px ${y}px)` }], { duration: 460, easing: 'cubic-bezier(.45, 0, .2, 1)', fill: 'forwards' });
      await wait(460);
      if (mine !== turn) return;
      document.documentElement.dataset.travel = '';
      nav.current(to);
      // lift when the new page is there and its board is drawn, and never wait long for either
      const page = () => { const n = document.querySelector('#main')?.firstElementChild; return n && n !== old ? n : null; };
      for (let i = 0; i < 60 && mine === turn && !page(); i++) await wait(40);
      for (let i = 0; i < 16 && mine === turn && !page()?.matches('.ready, .flat'); i++) await wait(40);
      if (mine !== turn) return;
      delete document.documentElement.dataset.travel;
      await wait(60);
      if (mine !== turn) return;
      el.style.pointerEvents = 'none';
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-out', fill: 'forwards' });
      await wait(320);
      if (mine !== turn) return;
      el.style.visibility = '';
      el.getAnimations().forEach((a) => a.cancel());
    };
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a');
      if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented || (a.target && a.target !== '_self') || a.hasAttribute('download') || a.origin !== location.origin) return;
      const to = clean(a.pathname);
      if (to === clean(location.pathname) || !COLORS[to]) return;
      e.preventDefault(); // the router's own click handler leaves a prevented click alone
      const b = a.getBoundingClientRect(), key = !e.detail;
      void go(to + a.hash, key ? b.left + b.width / 2 : e.clientX, key ? b.top + b.height / 2 : e.clientY);
    };
    travel.go = go;
    document.addEventListener('click', click, true);
    return () => { turn++; travel.go = undefined; document.removeEventListener('click', click, true); };
  }, []);

  return <div ref={box} className="flow" aria-hidden="true" />;
}
