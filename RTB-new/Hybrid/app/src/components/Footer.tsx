import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/links/rtb-logo.svg';
import glow from '../assets/links/rtb-logo-glow.svg';
import bishop from '../assets/ghost/bishop.webp';
import knight from '../assets/ghost/knight.webp';
import queen from '../assets/ghost/queen.webp';
import rook from '../assets/ghost/rook.webp';
import king from '../assets/nav/king-big.webp';
import { InstagramIcon, LinkedInIcon } from './icons';
import { CONTACT_EMAIL, EIN, CYS_DOC_PDF, IMPACT_REPORT_PDF, INSTAGRAM_HANDLE, INSTAGRAM_URL, LINKEDIN_URL, SCHOLARSHIP_DOC_PDF } from '../data/org';

const files = [
  ['Rule the Board Scholarship', SCHOLARSHIP_DOC_PDF],
  ['Checkmate Your Summer', CYS_DOC_PDF],
  ['2025-26 Impact Report', IMPACT_REPORT_PDF],
];
// a real back row, left to right as White sees it; width / height of each picture
const row: [string, string, string][] = [[rook, '580/900', ''], [knight, '496/900', 'flip'], [bishop, '475/900', ''], [queen, '441/900', ''], [king, '465/900', 'king'], [bishop, '475/900', ''], [knight, '496/900', ''], [rook, '580/900', '']];

/** Every page ends on its own colour with a full row of pieces along the bottom. They come up as you arrive and hop when you point at or tap them. */
export default function Footer() {
  const pieces = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = pieces.current!;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.classList.add('wait');
    const see = new IntersectionObserver(([e]) => el.classList.toggle('wait', !e.isIntersecting && e.boundingClientRect.top > 0), { threshold: 0.25 });
    see.observe(el);
    return () => see.disconnect();
  }, []);
  // the hop always plays to the end, even if the pointer has already moved on
  const hop = (e: React.PointerEvent) => { const b = (e.target as HTMLElement).closest('i'); if (b && !pieces.current!.classList.contains('wait')) b.classList.add('hop'); };
  return (
    <footer className="foot" id="contact">
      <div className="foot-top">
        <div>
          <span className="mark"><img src={glow} alt="" width={240} height={118} loading="lazy" /><img src={logo} alt="Rule the Board" width={240} height={103} loading="lazy" /></span>
          <p>Building grandmasters of life through the timeless game of chess.</p>
        </div>
        <ul className="reach">
          <li><a href={`mailto:${CONTACT_EMAIL}`}><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M3 6h18v12H3zM3.5 6.5 12 13l8.500-6.500" /></svg></i>{CONTACT_EMAIL}</a></li>
          <li><a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label={`${INSTAGRAM_HANDLE} on Instagram`}><i><InstagramIcon /></i>{INSTAGRAM_HANDLE}</a></li>
          <li><a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" aria-label="Rule the Board on LinkedIn"><i><LinkedInIcon /></i>Rule the Board</a></li>
        </ul>
      </div>
      <ul className="papers">
        <li><Link to="/tournament-guide">Tournament Guide</Link></li>
        {files.map(([l, h]) => <li key={h}><a href={h} target="_blank" rel="noopener noreferrer">{l}<span className="sr-only"> (PDF, opens in a new tab)</span></a></li>)}
        <li><Link to="/privacy">Privacy Policy</Link></li>
      </ul>
      <div className="fine">
        <p>© 2026 Rule the Board Scholarship Program. All rights reserved.</p>
        <p>Rule the Board Inc. is a registered 501(c)(3) nonprofit. EIN: {EIN}</p>
      </div>
      <div className="backrow" ref={pieces} aria-hidden="true" onPointerOver={hop} onPointerDown={hop} onAnimationEnd={(e) => (e.target as HTMLElement).parentElement?.classList.remove('hop')}>
        {row.map(([art, ratio, k], i) => (
          <i key={i} className={k} style={{ '--n': Math.abs(i - 4) } as React.CSSProperties}>
            <b style={{ '--art': `url(${art})`, aspectRatio: ratio } as React.CSSProperties} />
          </i>
        ))}
      </div>
    </footer>
  );
}
