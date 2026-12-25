import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useBoard from '../world/useBoard';
import { IoSchoolOutline, IoRibbonOutline, IoPeopleOutline, IoHeartOutline } from 'react-icons/io5';
import PartnerMarquee from '../components/PartnerMarquee';
import Behind from '../components/Behind';
import useCountUp, { formatCount } from '../hooks/useCountUp';
import { images } from '../assets/images';
import { currentStats, scholarsServed } from '../data/stats';
import { IMPACT_REPORT_PDF } from '../data/org';

const live = currentStats();

// The four numbers from the first site, with their icons. Three go up every week on their own (src/data/stats.ts).
const stats = [
  { value: scholarsServed, suffix: '+', label: 'Students served', icon: IoPeopleOutline },
  { value: live.lessonHours, suffix: '', label: 'Lesson hours', icon: IoSchoolOutline },
  { value: live.puzzles, suffix: '', label: 'Puzzles solved', icon: IoRibbonOutline },
  { value: live.games, suffix: '', label: 'Games played', icon: IoHeartOutline },
];

function Stat({ value, suffix, label, icon: I, on }: (typeof stats)[number] & { on: boolean }) {
  const [seen, setSeen] = useState(false);
  useEffect(() => { if (on) setSeen(true); }, [on]);
  const ref = useCountUp<HTMLSpanElement>(value, seen);
  return (
    <div>
      <dt>{label}</dt>
      <dd><I aria-hidden="true" /><span ref={ref} suppressHydrationWarning>{formatCount(value)}</span>{suffix}</dd>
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
  { who: 'Student', text: 'Grades K-12, with financial need. You don’t need a rating, a club or any experience, just time for a lesson every week.', to: '/scholars#apply', cta: 'Apply as a student' },
  { who: 'Coach', text: 'Coach a student through a season. You don’t need a master title, just the game and a free hour each week.', to: '/trainers', cta: 'Apply as a coach' },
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
  return { chapters, shots, build, cityX, photos: { cys: pick('home-cys-preview'), founders: pick('about-founders') }, crowd: { chapter: 1, n: 100 } };
};

export default function Home() {
  const { root, canvas } = useBoard(loadBoard);
  const [role, setRole] = useState(0);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const el = root.current!;
    const on = (e: Event) => setAt((e as CustomEvent<number>).detail);
    el.addEventListener('stop', on);
    setAt(Number(el.dataset.at ?? 0));
    return () => el.removeEventListener('stop', on);
  }, [root]);

  const r = roles[role];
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
            <h1 className="huge">Free chess coaching for kids</h1>
            <div className="front">
              <p className="lead">
                We’re a nonprofit in Atlanta. Students in grades K-12 with financial need get a coach, tournament entries
                and a chess set, all paid for.
              </p>
              <p className="row">
                <Link className="btn" to="/scholars#apply">Apply</Link>
                <Link className="btn ghost" to="/get-involved#donate">Donate</Link>
              </p>
            </div>
          </div>
        </section>

        <section className="stop" id="e4" data-stop>
          <span id="impact" className="anchor" />
          <div className="say">
            <h2 className="big">What our students have done</h2>
            <div className="front">
                            <dl className="nums">{stats.map((x) => <Stat key={x.label} {...x} on={at === 1} />)}</dl>
              <p className="row"><a className="btn" href={IMPACT_REPORT_PDF} target="_blank" rel="noopener noreferrer">Read our impact report<span className="sr-only"> (PDF, opens in a new tab)</span></a></p>
            </div>
          </div>
        </section>

        <section className="stop" id="e5" data-stop>
          <span id="programs" className="anchor" />
          <div className="say">
            <h2 className="big">Never played? Start here.</h2>
            <div className="front">
              <p className="lead">
                Checkmate Your Summer is our class for students in Odyssey Atlanta’s summer program. Most of them play their
                first real game of chess there.
              </p>
              <p className="row"><Link className="btn" to="/programs#programs">About the summer class</Link></p>
            </div>
          </div>
        </section>

        <section className="stop" id="e6" data-stop>
          <div className="say">
            <h2 className="big">Then get a coach for a year.</h2>
            <div className="front">
              <p className="lead">The scholarship pays for all of it.</p>
              <ul className="gets">
                {gets.map(([a, b]) => <li key={a}><b>{a}</b> {b}</li>)}
              </ul>
              <p className="row"><Link className="btn" to="/scholars">See who can apply</Link></p>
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
                <p className="lead" key={r.who}>{r.text}</p>
                <p className="row"><Link className="btn" to={r.to}>{r.cta}</Link></p>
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
            <div className="head"><h2 id="what-we-do-heading">Mission, vision, and purpose</h2></div>
            <div className="thirds">{mission.map(([t, d]) => <div key={t}><h3 className="mid">{t}</h3><p className="text">{d}</p></div>)}</div>
          </div>
        </section>

        <section aria-labelledby="give-heading" className="call">
          <h2 id="give-heading">Make a difference</h2>
          <p className="text">We operate through volunteers and your support. All funds and resources are directed to our students.</p>
          <p className="row"><Link className="btn ghost" to="/get-involved#donate">Donate</Link></p>
        </section>
      </div>
    </>
  );
}
