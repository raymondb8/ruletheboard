import { useEffect, useRef, useState, type PointerEvent as Press } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logo from '../assets/links/rtb-logo.svg';
import glow from '../assets/links/rtb-logo-glow.svg';
import { travel } from './PageChange';
import { CONTACT_EMAIL } from '../data/org';

// The pages keep the first site's names and order. The drop-downs name the sections that are on each page now, top to bottom.
const all: { to: string; label: string; sections: [string, string][] }[] = [
  { to: '/', label: 'Home', sections: [['/#impact', 'Our Impact'], ['/#programs', 'Checkmate Your Summer'], ['/#scholarship', 'The Scholarship'], ['/#get-involved', 'Join Us'], ['/#what-we-do', 'Mission, Vision, Purpose']] },
  { to: '/about', label: 'About Us', sections: [['/about#our-story', 'Our Story'], ['/about#who-can-join', 'Who Can Join'], ['/about#our-team', 'Our Team'], ['/about#our-values', 'Our Values'], ['/about#impact-report', 'Impact Report']] },
  { to: '/get-involved', label: 'Get Involved', sections: [['/get-involved#donate', 'Donate'], ['/trainers', 'Coach with Us'], ['#contact', 'Contact']] },
  { to: '/programs', label: 'Programs', sections: [['/programs#programs', 'Our Programs'], ['/programs#strategy', 'Why Chess?'], ['/programs#events', 'Tournaments & Events'], ['/programs#faq', 'First Tournament?'], ['/tournament-guide', 'Tournament Guide']] },
  { to: '/scholars', label: 'Scholars', sections: [['/scholars#eligibility', 'Who Can Join'], ['/scholars#what-you-get', 'What You Get'], ['/scholars#questions', 'Questions']] },
];
/** Two pages have no word of their own in the bar; the pawn stands on the one they hang under. */
const under: Record<string, string> = { '/trainers': '/get-involved', '/tournament-guide': '/programs' };

export default function Nav() {
  const [open, setOpen] = useState(false);
  const { pathname, hash } = useLocation();
  const here = pathname.replace(/(.)\/$/, '$1');
  const row = useRef<HTMLElement>(null);
  const [over, setOver] = useState<string | null>(null);   // the word the highlight is dragged to
  const [drop, setDrop] = useState<string | null>(null);   // the drop-down that is open
  const [spot, setSpot] = useState<{ x: number; w: number } | null>(null);
  const [past, setPast] = useState(false);                 // scrolled below the colored top
  const lit = over ?? under[here] ?? here;
  // press, slide and let go: the highlight follows your finger or mouse, stretches with speed, and opens the page you drop it on
  const [held, setHeld] = useState<{ at: number; stretch: number } | null>(null), dragging = useRef(false), stop = useRef<(() => void) | null>(null);
  const [pick, setPick] = useState<{ y: number; w: number; h: number } | null>(null), list = useRef<HTMLUListElement>(null);
  const navigate = useNavigate();
  const grab = (e: Press<HTMLElement>, down: boolean) => {
    if (e.button || !e.isPrimary || (down && !document.documentElement.classList.contains('fits'))) return;
    stop.current?.();
    const box = e.currentTarget, from = [e.clientX, e.clientY], links = [...box.querySelectorAll<HTMLElement>(down ? 'li > a' : '.item > a')], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let last = from[down ? 1 : 0], speed = 0, near = 0;
    const move = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return;
      if (!dragging.current && Math.hypot(m.clientX - from[0], m.clientY - from[1]) < 6) return;
      dragging.current = true;
      setDrop(null);
      const now = down ? m.clientY : m.clientX, r = box.getBoundingClientRect();
      speed = speed * .7 + (now - last) * .3; last = now;
      const mid = links.map((a) => { const q = a.getBoundingClientRect(); return down ? (q.top + q.bottom) / 2 : (q.left + q.right) / 2; });
      near = mid.reduce((b, v, i) => (Math.abs(v - now) < Math.abs(mid[b] - now) ? i : b), 0);
      // past the ends it gives a little, like a rubber band
      const lo = mid[0], hi = mid[mid.length - 1], to = now < lo ? lo - Math.min(8, (lo - now) * .15) : now > hi ? hi + Math.min(8, (now - hi) * .15) : (() => {
        // sticks to a word a little and crosses the gap quickly, so words are not left half covered
        const off = now - mid[near], half = Math.abs((mid[near + Math.sign(off)] ?? mid[near] + 1) - mid[near]) / 2;
        return mid[near] + Math.sign(off) * half * Math.min(1, Math.abs(off) / half) ** 2.6;
      })();
      setHeld({ at: to - (down ? r.top : r.left), stretch: still ? 0 : Math.min(.16, Math.abs(speed) * .012) });
      setOver(all[near].to);
    };
    const done = (go: PointerEvent | null) => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', drop);
      stop.current = null;
      if (!dragging.current) return;
      dragging.current = false;
      setHeld(null);
      // the click that follows a drag must not also open the word you started on
      const eat = (c: Event) => { c.preventDefault(); c.stopPropagation(); };
      addEventListener('click', eat, true); setTimeout(() => removeEventListener('click', eat, true), 60);
      if (go && all[near].to !== here) (travel.go ?? navigate)(all[near].to, go.clientX, go.clientY); else setOver(null);
    };
    const up = (u: PointerEvent) => { if (u.pointerId === e.pointerId) done(u); }, drop = () => done(null);
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', drop);
    stop.current = drop;
  };
  useEffect(() => () => stop.current?.(), []);
  const btn = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null);

  useEffect(() => { setOpen(false); setOver(null); setDrop(null); }, [pathname, hash]);
  // your own scrolling or Escape puts an open drop-down away; the page gliding to a full scene doesn't
  useEffect(() => {
    if (!drop) return;
    const shut = () => setDrop(null), key = (e: KeyboardEvent) => { if (e.key === 'Escape') shut(); };
    addEventListener('wheel', shut, { passive: true }); addEventListener('touchmove', shut, { passive: true }); addEventListener('keydown', key);
    return () => { removeEventListener('wheel', shut); removeEventListener('touchmove', shut); removeEventListener('keydown', key); };
  }, [drop]);
  // the pawn and its round spot stand on the page you are on, and only move when the page changes or you drag them
  useEffect(() => {
    const put = () => { const a = row.current?.querySelector<HTMLElement>('.lit'); setSpot(a?.offsetWidth ? { x: a.parentElement!.offsetLeft, w: a.offsetWidth } : null); };
    put();
    // the words change width when the real font arrives, so follow the row's size instead of measuring once
    const see = new ResizeObserver(put);
    if (row.current) for (const a of row.current.children) see.observe(a);
    return () => see.disconnect();
  }, [lit]);
  useEffect(() => {
    const put = () => {
      const a = list.current?.querySelector<HTMLElement>('.lit'), li = a?.closest('li');
      setPick(a?.offsetWidth && li ? { y: li.offsetTop + (a.offsetParent === li ? a.offsetTop : a.offsetTop - li.offsetTop), w: a.offsetWidth, h: a.offsetHeight } : null);
      // only take over the finger when the whole menu fits, so a short screen can still scroll
      document.documentElement.classList.toggle('fits', !!panel.current && panel.current.scrollHeight <= panel.current.clientHeight + 1);
    };
    put();
    const see = new ResizeObserver(put);
    if (list.current) see.observe(list.current);
    if (panel.current) see.observe(panel.current);
    return () => see.disconnect();
  }, [lit, open]);
  useEffect(() => {
    const read = () => { const w = document.querySelector('.world, .message'); setPast(!!w && w.getBoundingClientRect().bottom < 70); };
    read();
    addEventListener('scroll', read, { passive: true });
    return () => removeEventListener('scroll', read);
  }, [pathname]);
  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    if (!open) return;
    panel.current?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); }
      if (e.key !== 'Tab') return;
      const f = [btn.current!, ...panel.current!.querySelectorAll<HTMLElement>('a')], i = f.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    };
    addEventListener('keydown', key);
    return () => { removeEventListener('keydown', key); document.documentElement.classList.remove('menu-open'); };
  }, [open]);

  return (
    <header className={`top${open ? ' open' : ''}${past && !open ? ' past' : ''}`}>
      <Link to="/" className="logo" aria-label="Rule the Board, home">
        <img className="glow" src={glow} alt="" width={269} height={131} loading="eager" /><img className="glow b" src={glow} alt="" width={269} height={131} loading="eager" />
        <img src={logo} alt="" width={240} height={103} loading="eager" />
      </Link>
      <div className="bar">
        <nav ref={row} aria-label="Main" onPointerDown={(e) => { if (!(e.target as Element).closest('.drop')) grab(e, false); }}>
          {spot && <span className={held ? 'spot held' : 'spot'} aria-hidden="true" style={{ width: spot.w, transform: held ? `translateX(${held.at - spot.w / 2}px) scale(${1.06 + held.stretch}, ${1.1 - held.stretch})` : `translateX(${spot.x}px)` }}><i /></span>}
          {all.map((p) => (
            <div key={p.to} className={drop === p.to ? 'item open' : 'item'}
              onPointerEnter={(e) => e.pointerType === 'mouse' && !dragging.current && setDrop(p.to)} onPointerLeave={() => setDrop(null)}
              onFocus={(e) => e.target.matches(':focus-visible') && setDrop(p.to)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setDrop(null)}
              onClick={() => setDrop(null)}>
              <Link to={p.to} draggable={false} className={p.to === lit ? 'lit' : undefined} aria-current={p.to === here ? 'page' : undefined}>{p.label}</Link>
              <ul className="drop">{p.sections.map(([to, l]) => <li key={l}>{to[0] === '#' ? <a href={to}>{l}</a> : <Link to={to}>{l}</Link>}</li>)}</ul>
            </div>
          ))}
        </nav>
        <Link className="give" to="/get-involved#donate">Donate</Link>
        <button ref={btn} type="button" className="burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      <div id="menu" ref={panel} className="menu">
        <nav aria-label="All pages">
          <ul ref={list} onPointerDown={(e) => grab(e, true)}>
            {pick && <li className={held ? 'pick held' : 'pick'} role="presentation" aria-hidden="true" style={{ width: pick.w, height: pick.h, transform: held ? `translateY(${held.at - pick.h / 2}px) scale(${1.03 - held.stretch / 2}, ${1.03 + held.stretch})` : `translateY(${pick.y}px)` }} />}
            {all.map((p) => (
              <li key={p.to}><Link to={p.to} draggable={false} className={p.to === lit ? 'lit' : undefined} aria-current={p.to === here ? 'page' : undefined} onClick={() => p.to === here && setOpen(false)}>{p.label}</Link></li>
            ))}
          </ul>
          <span className="guard" aria-hidden="true" />
          <div className="more">
            <Link to="/trainers" onClick={() => here === '/trainers' && setOpen(false)}>Coach with Us</Link>
            <Link to="/tournament-guide" onClick={() => here === '/tournament-guide' && setOpen(false)}>Tournament Guide</Link>
            <a href={`mailto:${CONTACT_EMAIL}`}>Contact</a>
          </div>
        </nav>
      </div>
    </header>
  );
}
