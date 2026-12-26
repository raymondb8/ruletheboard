import { Link } from 'react-router-dom';
import PageTop from '../components/PageTop';
import Behind from '../components/Behind';
import Img from '../components/Img';
import { images } from '../assets/images';
import { CONTACT_EMAIL, SCHOLARSHIP_DOC_PDF } from '../data/org';

const who = [
  'Currently enrolled in grades K-12',
  'Demonstrated financial need',
  'Willing to commit to weekly lessons',
  'No chess experience required',
];
const get = [
  ['Weekly lessons', 'Plus optional office hours.'],
  ['Tournaments', 'Up to 3 paid entries.'],
  ['US Chess membership', 'For 1 year.'],
  ['A chess set', 'A professional set, and Chess.com Diamond.'],
];

export default function Scholars() {
  return (
    <>
      <PageTop world="coral" behind="set" title="A year of free chess coaching">
        <p className="lead">Open to students in grades K-12 who want to take chess seriously. You don’t need a rating, a club or any tournament experience.</p>
        <p className="row"><a className="btn" href="#what-you-get">See what you get</a></p>
      </PageTop>
      <div className="page t-coral">
        <section id="eligibility" className="wrap band">
          <Behind piece="knight" at="under" />
          <h2>Who can join</h2>
          <div>
            <ul className="rows card">{who.map((w) => <li key={w}>{w}</li>)}</ul>
            <p className="note">Never played in a rated event? <Link to="/tournament-guide">Our tournament guide</Link> covers what to expect.</p>
          </div>
        </section>
        <figure className="wide">
          <Img image={images['home-scholarship-preview']} sizes="100vw" alt="Two Rule the Board students at their boards at the Emory Castle Chess Grand Prix, clocks and scoresheets set up." />
        </figure>
        <section id="what-you-get" className="wrap band">
          <Behind piece="rook" at="under" />
          <h2>What you get</h2>
          <div>
            <dl className="rows two card">{get.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
            <p className="note"><a href={SCHOLARSHIP_DOC_PDF} target="_blank" rel="noopener noreferrer">Read the scholarship document<span className="sr-only"> (PDF, opens in a new tab)</span></a></p>
          </div>
        </section>
        <section id="questions" className="tone">
          <Behind piece="queen" at="under" />
          <div className="wrap band">
            <h2>Have a question?</h2>
            <div>
              <p className="lead">Email us at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
              <p className="row"><a className="btn" href={`mailto:${CONTACT_EMAIL}`}>Email us</a></p>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
