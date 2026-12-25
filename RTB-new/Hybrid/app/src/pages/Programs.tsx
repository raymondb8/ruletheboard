import { Link } from 'react-router-dom';
import PageTop from '../components/PageTop';
import Behind from '../components/Behind';
import { faqs } from '../data/faqs';
import Img from '../components/Img';
import { images } from '../assets/images';
import { CYS_DOC_PDF, ODYSSEY_URL, SCHOLARSHIP_DOC_PDF } from '../data/org';
import { currentStats } from '../data/stats';
import { formatCount } from '../hooks/useCountUp';

// Same accruing figure as the homepage stat row (see src/data/stats.ts), so
// the two pages can't disagree. Module scope, like Home, so the prerender and
// the first client render compute it once.
const live = currentStats();

// The only tournament we have real, confirmed details for. Everything else is
// still to be set, so nothing else is listed.
const pastTournament = {
  name: 'Emory Castle Chess Grand Prix',
  date: '2026 Season',
  location: 'Emory University, Atlanta',
  entry: 'Covered by scholarship',
  recap:
    'Our students played a serious field here. One beat a 1000-rated USCF player, and another got an unofficial game against the highest-rated player in the state.',
};

export default function Programs() {
  return (
    <>
      <PageTop world="teal" behind="bishop" title="Chess programs for grades K-12">
        <p className="lead">Our year-long Rule the Board scholarship is awarded to highly committed, aspiring chess students, and our Checkmate Your Summer class is intended for students eager to get their feet wet, participate in workshops, group lessons, and more. Checkmate Your Summer is hosted at Odyssey Atlanta.</p>
        <p className="row"><a className="btn" href="#programs">See both programs</a></p>
      </PageTop>
      <div className="page t-teal">
        <section id="programs" className="wrap pair">
          <div>
            <Img image={images['home-scholarship-preview']} sizes="(min-width: 768px) 50vw, 100vw" alt="Two Rule the Board students at their boards at the Emory Castle Chess Grand Prix, clocks and scoresheets set up." loading="eager" fetchPriority="high" />
            <h2>Rule the Board</h2>
            <p className="text">A one-year scholarship for Odyssey students who want to keep going with chess. Coaching, tournaments, and a set of their own.</p>
            <ul className="lines">
              {['Weekly lessons plus optional office hours', 'Up to 3 paid tournament entries', '1-year US Chess membership', 'Professional chess set and Chess.com Diamond'].map((x) => <li key={x}>{x}</li>)}
            </ul>
            <p className="row"><Link to="/scholars" className="btn">Apply for the scholarship</Link></p>
            <p className="note"><a href={SCHOLARSHIP_DOC_PDF} target="_blank" rel="noopener noreferrer">Read the scholarship document<span className="sr-only"> (PDF, opens in a new tab)</span></a></p>
          </div>
          <div>
            <Img image={images['home-cys-preview']} sizes="(min-width: 768px) 50vw, 100vw" alt="A Checkmate Your Summer coach explaining a position to a small group of students at Odyssey." />
            <h2>Checkmate Your Summer</h2>
            <p className="text">Our summer class at Odyssey Atlanta, where most students play their first real game of chess. No prior experience required.</p>
            <ul className="lines">
              {['Group lessons: openings, tactics and checkmates', 'Guided puzzle solving', 'Over-the-board play against peers', 'Small-group stations and teamwork', 'Students must be part of Odyssey’s summer program'].map((x) => <li key={x}>{x}</li>)}
            </ul>
            {/* Odyssey runs and enrols this class, so the next step is their site rather than our inbox. */}
            <p className="row"><a href={ODYSSEY_URL} target="_blank" rel="noopener noreferrer" className="btn">Learn more<span className="sr-only"> about Checkmate Your Summer at Odyssey Atlanta (opens in a new tab)</span></a></p>
            <p className="note"><a href={CYS_DOC_PDF} target="_blank" rel="noopener noreferrer">Read the program document<span className="sr-only"> (PDF, opens in a new tab)</span></a></p>
          </div>
        </section>

        <section id="strategy" aria-labelledby="strategy-heading" className="flood">
          <div className="wrap duo">
            <div>
              <h2 id="strategy-heading">Why chess?</h2>
              <p className="text">Chess makes you sit with a hard position and actually think instead of guessing. You lose, you work out why, and you set the pieces back up. Our coaches spend as much time on how a student approaches a problem as on the moves themselves.</p>
              <p className="text">It also travels. The patience it takes to calculate four moves ahead is the same patience a student needs on a long homework problem, and the students notice that before we point it out.</p>
              <dl className="figs">
                {/* the hours go up weekly, so the prerendered page can be a week behind the visitor's clock */}
                <div><dt suppressHydrationWarning>{formatCount(live.lessonHours)}</dt><dd>Lesson hours delivered to students this year.</dd></div>
                <div><dt>1,961</dt><dd>Highest US Chess rating reached by a Rule the Board student.</dd></div>
              </dl>
            </div>
            <div className="shot"><Img image={images['programs-academy-interior']} sizes="(min-width: 768px) 50vw, 100vw" alt="Students playing over-the-board games during a Checkmate Your Summer session." /></div>
          </div>
        </section>

        <section id="events" aria-labelledby="events-heading" className="wrap">
          <Behind piece="knight" at="right top" />
          <div className="head">
            <h2 id="events-heading">Tournaments and events</h2>
            <p className="text">Our students compete in rated tournaments through the year. Here is where we have been.</p>
          </div>
          <div className="event">
            <Img image={images['programs-emory-grand-prix']} sizes="(min-width: 768px) 60vw, 100vw" alt="Students competing at the Emory Castle Chess Grand Prix, a tournament hall filled with chess boards." />
            <div>
              <h3 className="mid">{pastTournament.name}</h3>
              <p className="text"><b>{pastTournament.date}. {pastTournament.location}. {pastTournament.entry}.</b></p>
              <p className="text">{pastTournament.recap}</p>
            </div>
          </div>
        </section>

        <section className="call">
          <h2>Ready to compete?</h2>
          <p className="text">The scholarship covers your tournament entries, your coaching, and your equipment. Applications are open for the next class of students.</p>
          <p className="row"><Link to="/scholars" className="btn ghost">Apply for the scholarship</Link><Link to="/tournament-guide" className="btn line">Read the tournament guide</Link></p>
        </section>

        <section id="faq" aria-labelledby="faq-heading" className="wrap narrow">
          <Behind piece="rook" at="left low" /><Behind piece="bishop" at="right top" />
          <div className="head">
            <h2 id="faq-heading">First tournament?</h2>
            <p className="text">The questions parents ask us most before a first tournament.</p>
          </div>
          <div className="faq">{faqs.map((f, i) => <details key={f.q} open={i === 0}><summary><h3>{f.q}</h3></summary><p>{f.a}</p></details>)}</div>
          <p className="note">Still have questions? <Link to="/tournament-guide">Read our full guide to getting ready for tournaments</Link></p>
        </section>
      </div>
    </>
  );
}
