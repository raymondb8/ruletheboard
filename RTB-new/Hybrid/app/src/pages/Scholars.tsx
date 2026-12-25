import { Link } from 'react-router-dom';
import PageTop from '../components/PageTop';
import Behind from '../components/Behind';
import Img from '../components/Img';
import { images } from '../assets/images';
import { CONTACT_EMAIL, SCHOLARSHIP_DOC_PDF, STUDENT_APPLY_EMAIL } from '../data/org';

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
const ask = ['Student’s full name', 'Grade', 'School', 'Parent or guardian’s name, email and phone', 'Why the student wants to join Rule the Board'];

export default function Scholars() {
  return (
    <>
      <PageTop world="coral" behind="queen" title="Apply for a year of free chess coaching">
        <p className="lead">Open to students in grades K-12 who want to take chess seriously. You don’t need a rating, a club or any tournament experience.</p>
        <p className="row"><a className="btn" href="#apply">Apply</a></p>
      </PageTop>
      <div className="page t-coral">
        <section id="eligibility" className="wrap band">
          <Behind piece="knight" at="under" />
          <h2>Who can apply</h2>
          <div>
            <ul className="rows card">{who.map((w) => <li key={w}>{w}</li>)}</ul>
            <p className="note">Never played in a rated event? <Link to="/tournament-guide">Our tournament guide</Link> covers what to expect.</p>
          </div>
        </section>
        <figure className="wide">
          <Img image={images['home-scholarship-preview']} sizes="100vw" alt="Two Rule the Board students at their boards at the Emory Castle Chess Grand Prix, clocks and scoresheets set up." />
        </figure>
        <section className="wrap band">
          <Behind piece="rook" at="under" />
          <h2>What you get</h2>
          <div>
            <dl className="rows two card">{get.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
            <p className="note"><a href={SCHOLARSHIP_DOC_PDF} target="_blank" rel="noopener noreferrer">Read the scholarship document<span className="sr-only"> (PDF, opens in a new tab)</span></a></p>
          </div>
        </section>
        <section id="apply" className="tone">
          <Behind piece="queen" at="under" />
          <div className="wrap band">
            <h2>Send us an email to apply</h2>
            <div>
              <p className="lead">The button opens an email with these questions already in it. Fill in your answers and press send.</p>
              <ol className="ask">{ask.map((a) => <li key={a}>{a}</li>)}</ol>
              <p className="row"><a className="btn" href={STUDENT_APPLY_EMAIL}>Start your application</a></p>
              <p className="note">Button not working? Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
