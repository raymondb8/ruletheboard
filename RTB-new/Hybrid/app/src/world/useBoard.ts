import { useEffect, useRef } from 'react';
import type { World } from './world';

/**
 * Puts a canvas with the 3D board behind a page and ties it to scrolling:
 * every [data-stop] inside `root` is one square. The words are ordinary HTML,
 * so without WebGL, or before it has loaded, the page still reads the same.
 */
export default function useBoard(load: () => Promise<Record<string, unknown>>) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<World | null>(null);

  useEffect(() => {
    const el = root.current!, cv = canvas.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stops = [...el.querySelectorAll<HTMLElement>('[data-stop]')];
    let w: World | null = null, dead = false, now = -1, raf = 0;

    const show = (i: number) => {
      if (i === now) return;
      now = i;
      stops.forEach((s, n) => s.classList.toggle('on', n === now));
      el.dataset.at = String(now);
      el.dispatchEvent(new CustomEvent('stop', { detail: now }));
    };
    // How far along the walk the page is: 1.5 is halfway between the second stop and the third.
    const along = () => {
      let p = 0;
      stops.forEach((s, i) => {
        const r = s.getBoundingClientRect(), tall = r.height > innerHeight * 1.3;
        const u = tall ? (innerHeight - r.bottom) / innerHeight : -r.top / r.height;
        if (u >= 0 || i === 0) p = i + Math.max(0, Math.min(1, u));
      });
      return Math.min(p, stops.length - 1);
    };

    const read = () => {
      raf = 0;
      const p = along();
      // with the picture running, the words change when the pawn gets there (onArrive), so the two always match
      if (w) w.to(p); else show(Math.round(p));
      if (stops.length === 1) { const r = stops[0].getBoundingClientRect(); w?.scroll((innerHeight / 2 - (r.top + r.height / 2)) / r.height); }
    };

    // Stop between two scenes and the page glides on to the one you were heading for, so it never rests on half of each.
    let rest = 0, held = false, keyed = false, way = 0, was = scrollY;
    const settle = () => {
      if (held || reduced || !el.classList.contains('pin')) return;
      const tops = stops.map((s) => Math.round(s.getBoundingClientRect().top + scrollY)), y = scrollY;
      const i = tops.findIndex((t, n) => y > t + 2 && n + 1 < tops.length && y < tops[n + 1] - 2);
      if (i < 0) return;
      // one notch of a wheel or one arrow key is enough to move on; a smaller nudge goes back to where it was
      const min = keyed ? 20 : 70, next = way > 0 ? y - tops[i] > min : tops[i + 1] - y < min;
      keyed = false;
      scrollTo({ top: tops[next ? i + 1 : i], behavior: 'smooth' });
    };
    const later = () => { clearTimeout(rest); rest = window.setTimeout(settle, 130); };
    const onScroll = () => {
      raf ||= requestAnimationFrame(read);
      if (scrollY !== was) way = scrollY > was ? 1 : -1;
      was = scrollY;
      later();
    };
    const key = (e: KeyboardEvent) => { keyed = /^(Arrow(Up|Down)|Page|Home|End| )/.test(e.key); };
    const down = () => { held = true; clearTimeout(rest); }, up = (e: TouchEvent) => { held = e.touches.length > 0; later(); };

    const onMove = (e: PointerEvent) => {
      w?.pointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
      if (e.pointerType === 'mouse' && w) {
        const free = !(e.target as Element).closest('a,button,input,label,p,li,h1,h2');
        cv.style.setProperty('--c', '');
        el.style.cursor = free && w.hit(e.clientX, e.clientY).me ? 'pointer' : '';
      }
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest('a,button,input,label')) return;
      w?.tap(e.clientX, e.clientY);
    };

    // The words stay put and trade places instead of sliding over the pawn. If one is too tall (a small phone, big text) they scroll as usual.
    let wide = 0, tall = 0, calm = 0;
    // The words only fade between scenes, never while they are being put in place, or all six show on top of each other.
    const settleIn = () => {
      cancelAnimationFrame(calm);
      el.classList.remove('fades');
      calm = requestAnimationFrame(() => { calm = requestAnimationFrame(() => el.classList.add('fades')); });
    };
    // The full stylesheet can arrive after this code does (the first screen's styles are in the page itself), so wait for it.
    const sheet = document.querySelector<HTMLLinkElement>('link[rel="stylesheet"][media="print"]');
    let styled = !sheet;
    const dressed = sheet ? new Promise<void>((ok) => { sheet.addEventListener('load', () => ok(), { once: true }); sheet.addEventListener('error', () => ok(), { once: true }); }) : Promise.resolve();
    const pin = () => {
      if (!styled || stops.length < 2 || (wide === innerWidth && Math.abs(tall - innerHeight) < 130)) return;
      wide = innerWidth; tall = innerHeight;
      settleIn();
      el.classList.remove('pin');
      el.classList.toggle('pin', stops.every((s) => s.querySelector<HTMLElement>('.say')!.offsetHeight <= innerHeight + 1));
    };
    // tabbing to a button in another stop brings that stop up
    const onFocus = (e: FocusEvent) => { const i = stops.findIndex((s) => s.contains(e.target as Node)); if (i >= 0 && i !== now && el.classList.contains('pin')) stops[i].scrollIntoView({ behavior: 'instant' }); };

    const dress = () => { if (dead) return; styled = true; el.classList.add('js'); settleIn(); pin(); };
    if (styled) dress(); else void dressed.then(dress);
    document.fonts?.ready.then(() => { wide = 0; if (!dead) pin(); });
    addEventListener('resize', pin);
    el.addEventListener('focusin', onFocus);
    read();
    addEventListener('scroll', onScroll, { passive: true });
    if (stops.length > 1) { addEventListener('keydown', key); addEventListener('touchstart', down, { passive: true }); addEventListener('touchend', up, { passive: true }); addEventListener('touchcancel', up, { passive: true }); }
    el.addEventListener('pointermove', onMove);
    el.addEventListener('click', onClick);

    let vis = true;
    const sync = () => w?.run(vis && !document.hidden);
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; sync(); });
    io.observe(el);
    document.addEventListener('visibilitychange', sync);
    const ro = new ResizeObserver(() => w?.resize());

    (async () => {
      try {
        const [{ createWorld }, opts] = await Promise.all([import('./world'), load(), document.fonts?.load('800 74px "Bricolage Grotesque"'), dressed]);
        if (dead) return;
        w = createWorld(cv, { reduced, ...opts, onArrive: show,
          room: (i: number) => { const s = stops[i], t = s.querySelector('.say')!.getBoundingClientRect(), f = s.querySelector<HTMLElement>('.front')!; if (el.classList.contains('pin')) return { height: s.offsetHeight, text: f.offsetTop + f.offsetHeight }; return { height: s.offsetHeight, text: t.bottom - s.getBoundingClientRect().top }; },
          onSky: (c: string) => { el.style.setProperty('--sky', c); document.documentElement.style.setProperty('--sky', c); } });
        world.current = w;
        w.to(along(), true);
        show(Math.round(along()));
        if (stops.length > 1) { const b = w; void b.warm().catch(() => {}).then(() => { if (!dead) b.begin(); }); }
        ro.observe(cv);
        sync();
        el.classList.add('ready');
        (window as unknown as { __world?: World }).__world = w;
      } catch {
        el.classList.add('flat'); // no WebGL: colour and words only
      }
    })();

    return () => {
      dead = true;
      cancelAnimationFrame(calm);
      el.classList.remove('fades');
      cancelAnimationFrame(raf);
      clearTimeout(rest);
      removeEventListener('scroll', onScroll);
      removeEventListener('keydown', key);
      removeEventListener('touchstart', down);
      removeEventListener('touchend', up);
      removeEventListener('touchcancel', up);
      removeEventListener('resize', pin);
      el.removeEventListener('focusin', onFocus);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('click', onClick);
      document.removeEventListener('visibilitychange', sync);
      io.disconnect();
      ro.disconnect();
      w?.dispose();
      world.current = null;
    };
    // the page never changes its stops
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { root, canvas, world };
}
