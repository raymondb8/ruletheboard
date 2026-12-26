import { useEffect, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import useBoard from '../world/useBoard';
import hours from '../assets/stats/hours.webp';
import puzzles from '../assets/stats/puzzles.webp';
import students from '../assets/stats/students.webp';
import games from '../assets/stats/games.webp';
import PartnerMarquee from '../components/PartnerMarquee';
import Behind from '../components/Behind';
import Walk from '../components/Walk';
import RollingWord from '../components/RollingWord';
import { images } from '../assets/images';
import thinking from '../assets/images/hero/thinking.webp';
import playing from '../assets/images/hero/playing.webp';
import { currentStats, scholarsServed } from '../data/stats';
import { IMPACT_REPORT_PDF } from '../data/org';

const live = currentStats();

// The four numbers from the first site, in its order and colours. The pictures are our own 3D models (tools/things.mjs). Three go up every week on their own (src/data/stats.ts).
const stats = [
  { value: live.lessonHours, suffix: '', label: 'Lesson Hours', art: hours, color: '#12a09c' },
  { value: live.puzzles, suffix: '', label: 'Puzzles Solved', art: puzzles, color: '#ee7d12' },
  { value: scholarsServed, suffix: '+', label: 'Students Served', art: students, color: '#2b73c8' },
  { value: live.games, suffix: '', label: 'Games Played', art: games, color: '#5fa833' },
];

function Stat({ value, suffix, label, art, color, on }: (typeof stats)[number] & { on: boolean }) {
  const [seen, setSeen] = useState(false), [live, setLive] = useState(false);
  useEffect(() => { if (on) setSeen(true); }, [on]);
  // the page is built once and the numbers grow weekly, so draw them again in the browser
  useEffect(() => setLive(true), []);
  const text = value.toLocaleString('en-US') + suffix;
  return (
    <div className={seen ? 'go' : undefined} style={{ '--c': color } as CSSProperties}>
      <dt>{label}</dt>
      <dd key={String(live)} suppressHydrationWarning>
        <i className="thing" aria-hidden="true"><b style={{ backgroundImage: `url(${art})` }} /></i>
        <span className="sr-only" suppressHydrationWarning>{text}</span>
        <span className="roll" aria-hidden="true" suppressHydrationWarning>
          {[...text].map((c, i) => (/\d/.test(c) ? <i key={i} className={c === '1' ? 'one' : undefined} style={{ '--d': c, '--i': i } as CSSProperties} suppressHydrationWarning /> : <b key={i}>{c}</b>))}
        </span>
      </dd>
    </div>
  );
}

const gets = [
  ['Weekly lessons', 'plus optional office hours'],
  ['Tournaments', 'up to 3 paid entries'],
  ['US Chess membership', 'for 1 year'],
  ['A chess set', 'and Chess.com Diamond'],
];

const roles = [
  { who: 'Student', text: 'Grades K-12. You don’t need a rating, a club or any tournament experience, just time for a lesson every week.', to: '/scholars', cta: 'See the scholarship' },
  { who: 'Coach', text: 'Coach a student through a season. You don’t need a master title, just the game and a free hour each week.', to: '/trainers', cta: 'See how coaching works' },
  { who: 'Donor', text: 'Donations pay for our coaching, our boards and the entry fees that get students into rated tournaments.', to: '/get-involved#donate', cta: 'Donate' },
];

const mission = [
  ['Mission', 'Empower students to pursue their passion for chess through high-quality instruction and opportunities.'],
  ['Vision', 'Build a nationwide, tight-knit chess community where every student has the opportunity to discover the joy of learning, playing, and growing through chess.'],
  ['Purpose', 'Uplift learners from marginalized communities by encouraging discipline, critical thinking, resilience, and other principles that are highly valuable in all areas of life.'],
];

const loadBoard = async () => {
  const { chapters, shots, build, cityX } = await import('../world/home');
  const pick = (k: keyof typeof images) => images[k].srcSet.split(', ').find((s) => s.endsWith(' 1280w'))?.split(' ')[0] ?? images[k].src;
  return { chapters: chapters(innerWidth / innerHeight < 0.95), shots, build, cityX, photos: { a: thinking, b: playing, cys: pick('home-cys-preview'), founders: pick('about-founders') }, crowd: { chapter: 1, n: 100 } };
};

export default function Home() {
  const { root, canvas } = useBoard(loadBoard);
  const [at, setAt] = useState(0);
  const [role, setRole] = useState(0);
  const r = roles[role];

  useEffect(() => {
    const el = root.current!;
    const on = (e: Event) => setAt((e as CustomEvent<number>).detail);
    el.addEventListener('stop', on);
    setAt(Number(el.dataset.at ?? 0));
    return () => el.removeEventListener('stop', on);
  }, [root]);

  const squares = ['e2', 'e4', 'e5', 'e6', 'e7', 'e8'];
  const names = ['Start', 'Our students', 'Summer class', 'Scholarship', 'Who we are', 'Join'];

  return (
    <>
      <div className="world home" ref={root}>
        <canvas ref={canvas} className="world-canvas" aria-hidden="true" />

        <nav className="file" aria-label="On this page">
          <span aria-hidden="true">{names[at]}</span>
          {squares.map((q, i) => (
            <a key={q} href={`#${q}`} aria-label={names[i]} title={names[i]} aria-current={at === i ? 'step' : undefined}><i /></a>
          ))}
        </nav>

        <section className="stop first" id="e2" data-stop>
          <div className="say">
            <h1 className="huge rolls"><span>We teach </span><span>kids chess </span><span>and <RollingWord on={at === 0} /></span></h1>
            <div className="front">
              <p className="lead">
                It’s free. We’re a nonprofit in Atlanta. Students in grades <span className="whitespace-nowrap">K-12</span> from underserved communities get a year of coaching,
                paid tournament entries and a chess set to keep.
              </p>
              <p className="row">
                <Link className="btn" to="/scholars">See the scholarship</Link>
                <Link className="btn ghost" to="/get-involved#donate">Donate</Link>
              </p>
            </div>
          </div>
        </section>

        <section className="stop tally" id="e4" data-stop>
          <span id="impact" className="anchor" />
          <div className="say">
            <h2 className="big">What our students have done</h2>
            <div className="front">
              <p className="row"><a className="btn" href={IMPACT_REPORT_PDF} target="_blank" rel="noopener noreferrer">Read our impact report<span className="sr-only"> (PDF, opens in a new tab)</span></a></p>
              <dl className="nums">{stats.map((x) => <Stat key={x.label} {...x} on={at === 1} />)}</dl>
            </div>
          </div>
        </section>

        <section className="stop" id="e5" data-stop>
          <span id="programs" className="anchor" />
          <div className="say">
            <h2 className="big">Checkmate Your Summer</h2>
            <div className="front">
              <p className="lead">
                Our summer class at Odyssey Atlanta. Students learn and practice in groups with our coaches and volunteers.
              </p>
              <p className="row"><Link className="btn" to="/programs#programs">Learn more<span className="sr-only"> about Checkmate Your Summer</span></Link></p>
            </div>
          </div>
        </section>

        <section className="stop" id="e6" data-stop>
          <span id="scholarship" className="anchor" />
          <div className="say">
            <h2 className="big">Get a coach for a year.</h2>
            <div className="front">
              <p className="lead">The scholarship pays for all of it.</p>
              <ul className="gets">
                {gets.map(([a, b]) => <li key={a}><b>{a}</b> {b}</li>)}
              </ul>
              <p className="row"><Link className="btn" to="/scholars">See who can join</Link></p>
            </div>
          </div>
        </section>

        <section className="stop" id="e7" data-stop>
          <div className="say">
            <h2 className="big">We didn’t want the class to end.</h2>
            <div className="front">
              <p className="lead">
                We taught chess at Odyssey for a summer and were blown away by how fast the students learned.
                Nathan, Leonardo and Arjun started Rule the Board so they could keep playing.
              </p>
              <p className="row"><Link className="btn" to="/about#our-team">Meet the team</Link></p>
            </div>
          </div>
        </section>

        <section className="stop" id="e8" data-stop>
          <span id="get-involved" className="anchor" />
          <div className="say">
            <h2 className="big">How do you want to join us?</h2>
            <div className="front">
              <div className="roles" role="group" aria-label="Join as">
                {roles.map((x, i) => (
                  <button key={x.who} type="button" aria-pressed={role === i} onClick={() => setRole(i)}>{x.who}</button>
                ))}
              </div>
              <div aria-live="polite" className="role-text">
                <div className="swap" key={r.who}>
                  <p className="lead">{r.text}</p>
                  <p className="row"><Link className="btn" to={r.to}>{r.cta}</Link></p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="sheet page t-gold">
        <div id="partners"><PartnerMarquee /></div>

        {/* Mission, vision and purpose, word for word from the founders' 2025-26 Impact Report (page 2). */}
        <section id="what-we-do" aria-labelledby="what-we-do-heading" className="flood">
          <Behind piece="queen" at="right top" />
          <div className="wrap">
            <div className="head"><h2 id="what-we-do-heading">Mission, Vision, and Purpose</h2></div>
            <Walk items={mission} />
          </div>
        </section>

        <section aria-labelledby="give-heading" className="call">
          <h2 id="give-heading">Make a difference</h2>
          <p className="text">We’re run by volunteers and paid for by donations. Everything we get goes to our students.</p>
          <p className="row"><Link className="btn ghost" to="/get-involved#donate">Donate</Link></p>
        </section>
      </div>
    </>
  );
}
