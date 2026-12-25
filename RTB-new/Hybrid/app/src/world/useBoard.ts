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

    const read = () => {
      raf = 0;
      const mid = innerHeight / 2;
      let best = 0, bd = 1e9, f = 0;
      stops.forEach((s, i) => {
        const r = s.getBoundingClientRect(), d = mid < r.top ? r.top - mid : mid > r.bottom ? mid - r.bottom : 0;
        if (d < bd) { bd = d; best = i; f = r.height > innerHeight * 1.3 ? 0 : (mid - (r.top + r.height / 2)) / r.height; }
      });
      if (best !== now) {
        now = best;
        stops.forEach((s, i) => s.classList.toggle('on', i === now));
        el.dataset.at = String(now);
        el.dispatchEvent(new CustomEvent('stop', { detail: now }));
        w?.go(now);
      }
      w?.scroll(f);
    };
    const onScroll = () => { raf ||= requestAnimationFrame(read); };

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

    // On a tall screen the pawn stands under the words, so there the words stay put and trade places instead of sliding over it. If one is too tall (a small phone, big text) they scroll as usual.
    let wide = 0, tall = 0;
    const pin = () => {
      if (stops.length < 2 || (wide === innerWidth && Math.abs(tall - innerHeight) < 130)) return;
      wide = innerWidth; tall = innerHeight;
      el.classList.remove('pin');
      el.classList.toggle('pin', innerWidth / innerHeight < 0.95 && stops.every((s) => s.querySelector<HTMLElement>('.say')!.offsetHeight <= innerHeight + 1));
    };
    // tabbing to a button in another stop brings that stop up
    const onFocus = (e: FocusEvent) => { const i = stops.findIndex((s) => s.contains(e.target as Node)); if (i >= 0 && i !== now && el.classList.contains('pin')) stops[i].scrollIntoView({ behavior: 'instant' }); };

    el.classList.add('js');
    pin();
    document.fonts?.ready.then(() => { wide = 0; if (!dead) pin(); });
    addEventListener('resize', pin);
    el.addEventListener('focusin', onFocus);
    read();
    addEventListener('scroll', onScroll, { passive: true });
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
        const [{ createWorld }, opts] = await Promise.all([import('./world'), load(), document.fonts?.load('800 74px "Bricolage Grotesque"')]);
        if (dead) return;
        w = createWorld(cv, { reduced, ...opts,
          room: (i: number) => { const s = stops[i], t = s.querySelector('.say')!.getBoundingClientRect(), f = s.querySelector<HTMLElement>('.front')!; if (el.classList.contains('pin')) return { height: s.offsetHeight, text: f.offsetTop + f.offsetHeight }; return { height: s.offsetHeight, text: t.bottom - s.getBoundingClientRect().top }; },
          onSky: (c: string) => { el.style.setProperty('--sky', c); document.documentElement.style.setProperty('--sky', c); } });
        world.current = w;
        if (now > 0) w.go(now, true);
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
      cancelAnimationFrame(raf);
      removeEventListener('scroll', onScroll);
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
