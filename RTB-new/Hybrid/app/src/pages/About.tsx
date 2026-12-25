import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import PageTop from '../components/PageTop';
import Behind from '../components/Behind';
import { teamRows } from '../data/team';
import king from '../assets/nav/king.webp';
import queen from '../assets/nav/queen.webp';
import knight from '../assets/nav/knight.webp';
import rook from '../assets/nav/rook.webp';
import bishop from '../assets/nav/bishop.webp';
import pawn from '../assets/nav/pawn-big.webp';
import PdfPreviewModal from '../components/PdfPreviewModal';
import Img from '../components/Img';
import { images, type ImageName } from '../assets/images';
import { IMPACT_REPORT_PDF } from '../data/org';

const IMPACT_REPORT_PAGES = Array.from({ length: 7 }, (_, i) => images[`impact-report-page-${i + 1}` as ImageName]);


export default function About() {
  const [showReport, setShowReport] = useState(false);

  return (
    <div className="relative">
      {showReport && (
        <PdfPreviewModal
          pages={IMPACT_REPORT_PAGES}
          downloadHref={IMPACT_REPORT_PDF}
          title="2025-26 Impact Report"
          onClose={() => setShowReport(false)}
        />
      )}
      <PageTop world="green" behind="rook" title="About Rule the Board">
        <span id="our-story" className="anchor" />
        <p className="lead">We spent a summer teaching chess to Odyssey students and were blown away by how fast they picked it up. Our only regret was that the class ended. Rule the Board is what we built so the students who wanted to keep playing could actually keep playing, with real coaching and real tournaments behind them.</p>
        <p className="row"><Link className="btn" to="/programs">See our programs</Link></p>
      </PageTop>
      <div className="page t-green">
        <section aria-labelledby="our-story-heading" className="wrap duo">
          <div>
            <h2 id="our-story-heading">Who we’re here for</h2>
            <h3 className="mid">Grades K-12 eligible</h3>
            <p className="text">Open to students in kindergarten through 12th grade.</p>
            <h3 className="mid">Need-based eligibility</h3>
            <p className="text">For students from underserved communities. Title I schools, free or reduced lunch, and families receiving public assistance all qualify.</p>
          </div>
          <div className="shot">
            <Img image={images['about-community']} sizes="(min-width: 768px) 50vw, 100vw" alt="Checkmate Your Summer students playing chess together in the Odyssey classroom." loading="eager" fetchPriority="high" />
            <p className="badge"><b>2025-26</b>Our first year</p>
          </div>
        </section>

        <section id="our-team" aria-labelledby="our-team-heading" className="wrap">
          <Behind piece="knight" at="left mid-low" />
          <div className="head">
            <h2 id="our-team-heading">Our team</h2>
            <p className="text">Our nine-person team of directors and coaches runs every part of Rule the Board, from curriculum to tournaments to outreach.</p>
          </div>
          <Img image={images['about-team']} sizes="100vw" className="group" alt="Seven members of the Rule the Board team standing together on a black and white checkered floor." />
          {teamRows.map((row, i) => (
            <ul key={i} className="people">
              {row.map((m, n) => (
                <li key={m.name}>
                  {/* the name is right below, so the portrait takes an empty alt */}
                  <div className="face">{m.photo && <Img image={images[m.photo]} sizes="(min-width: 768px) 260px, 45vw" alt="" />}{m.founder && <FounderRing id={`founder-${i}-${n}`} />}</div>
                  <h3>{m.name}</h3>
                  <p>{m.role}</p>
                </li>
              ))}
            </ul>
          ))}
          <div className="founders">
            <Img image={images['about-founders']} sizes="(min-width: 768px) 520px, 100vw" alt="Rule the Board's three founders, Nathan Ye, Leonardo Castro-Balbi, and Arjun Garg, sitting together outdoors." />
            <p>Rule the Board was founded by <b>Nathan Ye</b>, <b>Leonardo Castro-Balbi</b>, and <b>Arjun Garg</b>, who built the Rule the Board Scholarship and Checkmate Your Summer programs from the ground up.</p>
          </div>
        </section>

        <section id="our-values" aria-labelledby="our-values-heading" className="flood">
          <Behind piece="bishop" at="left low" /><Behind piece="rook" at="right top" />
          <div className="head">
            <h2 id="our-values-heading">Our values</h2>
            <p className="text">The King is Rule the Board itself. The five pieces around it are what we hold ourselves to: excellence, resilience, integrity, passion, and service.</p>
          </div>
          <ValuesWeb />
        </section>

        <section id="impact-report" aria-labelledby="impact-report-heading" className="wrap report">
          <Behind piece="king" at="right low" />
          <button type="button" onClick={() => setShowReport(true)} aria-label="View the 2025-26 Impact Report"><Img image={images['impact-report-cover']} sizes="360px" alt="" /></button>
          <div>
            <h2 id="impact-report-heading">2025-2026 Impact Report</h2>
            <p className="row"><button type="button" onClick={() => setShowReport(true)} className="btn">View report</button></p>
          </div>
        </section>
      </div>
    </div>
  );
}

/* A navy ring around the portrait that swells into a band at the bottom, with the word curved along it. */
function FounderRing({ id }: { id: string }) {
  return (
    <svg className="founder" viewBox="0 0 200 200" role="img" aria-label="Founder">
      <circle cx="100" cy="100" r="97" />
      <path d="M36.6 166.1A91.6 91.6 0 0 0 163.4 166.1" />
      <path id={id} className="line" d="M2.4 100A97.6 97.6 0 0 0 197.6 100" />
      <text textAnchor="middle"><textPath href={`#${id}`} startOffset="50%">Founder</textPath></text>
    </svg>
  );
}

const KING = {
  piece: 'King',
  value: 'Rule the Board',
  description: 'The name and the mission. Everything else on this board builds on it.',
};

const VALUES = [
  {
    piece: 'Queen',
    value: 'Excellence',
    description: 'The standard we hold ourselves to in every classroom, tournament, and decision.',
  },
  {
    piece: 'Knight',
    value: 'Resilience',
    description: 'Losing a game, setting the pieces back up, and sitting down for the next one.',
  },
  {
    piece: 'Rook',
    value: 'Integrity',
    description: 'Our students learn to compete honestly, on the board and off it.',
  },
  {
    piece: 'Bishop',
    value: 'Passion',
    description: 'Students chasing their next rating, and coaches who keep showing up for them.',
  },
  {
    piece: 'Pawn',
    value: 'Service',
    description: 'Coaches, board members, and volunteers who give their time so a student never has to sit out.',
  },
];

const ART: Record<string, string> = { King: king, Queen: queen, Knight: knight, Rook: rook, Bishop: bishop, Pawn: pawn };

// Ring geometry for the desktop layout, in px inside a square stage.
const STAGE = 1040;
const CENTER = STAGE / 2;
const RADIUS = 372;
const RING = VALUES.map((_, i) => {
  const angle = -Math.PI / 2 + (i * 2 * Math.PI) / VALUES.length; // start at 12 o'clock
  return { x: CENTER + RADIUS * Math.cos(angle), y: CENTER + RADIUS * Math.sin(angle) };
});

function ValueCircle({
  item,
  king = false,
  className = '',
  style,
  motion,
}: {
  item: { piece: string; value: string; description: string };
  king?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Entrance transform/opacity, applied to the inner circle so it doesn't
   *  fight the <li>'s own positioning. */
  motion?: CSSProperties;
}) {
  return (
    <li style={style} className={className}>
      <div style={motion} className={king ? 'value king' : 'value'}>
        <span className="art" aria-hidden="true" style={{ backgroundImage: `url(${ART[item.piece]})` }} />
        <h3>{item.value}</h3>
        <small>{item.piece}</small>
        <p>{item.description}</p>
      </div>
    </li>
  );
}

type RevealPhase = 'static' | 'hidden' | 'shown';

/**
 * Scroll-in for the values ring. The pieces are in their final places in the
 * prerendered HTML ('static'), so a visitor without JS, or one who has asked
 * for reduced motion, just sees the finished layout. After hydration, and only
 * if the ring is still below the fold, the pieces are pulled to the centre and
 * hidden ('hidden'); once it scrolls into view they travel out to the ring
 * ('shown'). If it's already on screen at load nothing moves, for the same
 * reason useMicroInteractions leaves above-the-fold sections alone.
 */
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [phase, setPhase] = useState<RevealPhase>('static');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    setPhase('hidden');
    let raf = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        // One frame in the hidden state is enough for the transition to have
        // a starting point.
        raf = requestAnimationFrame(() => setPhase('shown'));
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return { ref, phase };
}

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/** `from` is where the piece starts relative to its final spot. */
function entrance(phase: RevealPhase, delayMs: number, from = 'translate(0, 24px)'): CSSProperties | undefined {
  if (phase === 'static') return undefined;
  const hidden = phase === 'hidden';
  return {
    opacity: hidden ? 0 : 1,
    transform: hidden ? `${from} scale(0.6)` : 'none',
    transition: `opacity 500ms ease ${delayMs}ms, transform 900ms ${EASE} ${delayMs}ms`,
  };
}

/**
 * Desktop: an absolutely positioned ring on a fixed square stage, with an SVG
 * underneath drawing spokes from the King and a pentagon between neighbours.
 * Below lg the ring cannot fit, so it falls back to the King on top and the
 * five values wrapping beneath it. Both branches share one list for
 * assistive tech: the DOM order is King first, then the five values.
 */
function ValuesWeb() {
  const mobile = useReveal<HTMLUListElement>();
  const desktop = useReveal<HTMLDivElement>();

  return (
    <>
      {/* Phone / tablet: the King, then each value fading up in turn. */}
      <ul ref={mobile.ref} className="xl:hidden flex flex-wrap justify-center gap-x-6 gap-y-24 px-4 pt-20">
        <ValueCircle item={KING} king className="basis-full flex justify-center" motion={entrance(mobile.phase, 0)} />
        {VALUES.map((v, i) => (
          <ValueCircle key={v.piece} item={v} motion={entrance(mobile.phase, 200 + i * 120)} />
        ))}
      </ul>

      {/* Desktop web: the King appears, then the five pieces travel out from
          behind it to their places on the ring, and the lines draw in last. */}
      <div ref={desktop.ref} className="hidden xl:block relative mx-auto mt-24" style={{ width: STAGE, height: STAGE }}>
        <svg
          className="absolute inset-0 w-full h-full text-white/70"
          viewBox={`0 0 ${STAGE} ${STAGE}`}
          aria-hidden="true"
          style={
            desktop.phase === 'static'
              ? undefined
              : { opacity: desktop.phase === 'shown' ? 1 : 0, transition: 'opacity 700ms ease 900ms' }
          }
        >
          {RING.map((p, i) => (
            <line key={`spoke-${i}`} x1={CENTER} y1={CENTER} x2={p.x} y2={p.y} stroke="currentColor" strokeWidth="5" />
          ))}
          <polygon points={RING.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />
        </svg>
        <ul className="absolute inset-0">
          <ValueCircle
            item={KING}
            king
            // z-10 so the five pieces slide out from behind it on entrance.
            className="absolute z-10"
            // Centered by offsetting half the circle's own size (320px).
            style={{ left: CENTER - 160, top: CENTER - 160 }}
            motion={entrance(desktop.phase, 0, 'translate(0, 0)')}
          />
          {VALUES.map((v, i) => (
            <ValueCircle
              key={v.piece}
              item={v}
              className="absolute"
              style={{ left: RING[i].x - 132, top: RING[i].y - 132 }}
              motion={entrance(desktop.phase, 250 + i * 110, `translate(${CENTER - RING[i].x}px, ${CENTER - RING[i].y}px)`)}
            />
          ))}
        </ul>
      </div>
    </>
  );
}
