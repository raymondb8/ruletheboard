import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../assets/links/rtb-logo.svg';
import glow from '../assets/links/rtb-logo-glow.svg';
import { CONTACT_EMAIL } from '../data/org';

export const pages = [
  { to: '/programs', label: 'Programs', sections: [['/programs#programs', 'Our programs'], ['/programs#strategy', 'Why chess?'], ['/programs#events', 'Tournaments and events'], ['/programs#faq', 'Tournament FAQ'], ['/tournament-guide', 'Tournament guide']] },
  { to: '/scholars', label: 'Students', sections: [['/scholars#eligibility', 'Who can apply'], ['/scholars#apply', 'Apply']] },
  { to: '/trainers', label: 'Coaches', sections: [['/trainers#how-it-works', 'How it works'], ['/trainers#apply', 'Apply']] },
  { to: '/about', label: 'About us', sections: [['/about#our-story', 'Our story'], ['/about#our-team', 'Our team'], ['/about#our-values', 'Our values'], ['/about#impact-report', 'Impact report']] },
];

const all = [{ to: '/', label: 'Home' }, ...pages];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const { pathname, hash } = useLocation();
  const here = pathname.replace(/(.)\/$/, '$1');
  const row = useRef<HTMLElement>(null);
  const [over, setOver] = useState<string | null>(null);   // the word being pointed at
  const [spot, setSpot] = useState<{ x: number; w: number } | null>(null);
  const [past, setPast] = useState(false);                 // scrolled below the colored top
  const lit = over ?? here;
  const btn = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null);

  useEffect(() => { setOpen(false); setOver(null); }, [pathname, hash]);
  // the pawn and its round spot slide to the word you point at, then go back to the page you are on
  useEffect(() => {
    const put = () => { const a = row.current?.querySelector<HTMLElement>('.lit'); setSpot(a?.offsetWidth ? { x: a.offsetLeft, w: a.offsetWidth } : null); };
    put();
    // the words change width when the real font arrives, so follow the row's size instead of measuring once
    const see = new ResizeObserver(put);
    if (row.current) for (const a of row.current.children) see.observe(a);
    return () => see.disconnect();
  }, [lit]);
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
        <nav ref={row} aria-label="Main" onPointerLeave={() => setOver(null)} onBlur={() => setOver(null)}>
          {spot && <span className="spot" aria-hidden="true" style={{ width: spot.w, transform: `translateX(${spot.x}px)` }}><i /></span>}
          {all.map((p) => (
            <Link key={p.to} to={p.to} className={p.to === lit ? 'lit' : undefined} aria-current={p.to === here ? 'page' : undefined}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(p.to)} onFocus={() => setOver(p.to)}>{p.label}</Link>
          ))}
        </nav>
        <Link className="give" to="/get-involved#donate">Donate</Link>
        <button ref={btn} type="button" className="burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      <div id="menu" ref={panel} className="menu" hidden={!open}>
        <nav aria-label="All pages">
          <ul>
            {all.map((p) => (
              <li key={p.to}><Link to={p.to} aria-current={p.to === here ? 'page' : undefined} onClick={() => setOpen(false)}>{p.label}</Link></li>
            ))}
          </ul>
          <span className="guard" aria-hidden="true" />
          <div className="more">
            <Link to="/scholars#apply" onClick={() => setOpen(false)}>Apply</Link>
            <Link to="/tournament-guide" onClick={() => setOpen(false)}>Tournament guide</Link>
            <a href={`mailto:${CONTACT_EMAIL}`}>Email us</a>
          </div>
        </nav>
      </div>
    </header>
  );
}
