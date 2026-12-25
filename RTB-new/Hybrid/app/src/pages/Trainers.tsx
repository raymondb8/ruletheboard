import PageTop from '../components/PageTop';
import Behind from '../components/Behind';
import Img from '../components/Img';
import { images } from '../assets/images';
import { CONTACT_EMAIL, TRAINER_APPLY_EMAIL } from '../data/org';

const steps = [
  ['Apply', 'Email us with the button below. Tell us what you play and when you’re free.'],
  ['Talk it through', 'We read every application and set up a call. We’ll ask how you would teach a position, not quiz you on theory.'],
  ['Start coaching', 'You get matched with a student, and we hand you the lesson plan we’re already using with them.'],
];
const ask = ['Full name', 'Grade, if you are in school', 'Phone', 'US Chess rating, or Chess.com or Lichess username', 'When you are free each week', 'Any teaching you have done', 'Why you want to coach with us'];

export default function Trainers() {
  return (
    <>
      <PageTop world="blue" behind="knight" title="Coach a student through a season">
        <p className="lead">Our coaches run the weekly lessons and the office hours. You don’t need a title or a master rating. You need to know the game well enough to explain it to a fourth grader, and you need to show up every week.</p>
        <p className="row"><a className="btn" href="#apply">Apply to coach</a></p>
      </PageTop>
      <div className="page t-blue">
        <section id="how-it-works" className="wrap band">
          <Behind piece="bishop" at="under" />
          <h2>How it works</h2>
          <dl className="rows two card">{steps.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        </section>
        <figure className="wide">
          <Img image={images['programs-academy-interior']} sizes="100vw" alt="Students playing over-the-board games during a Checkmate Your Summer session." />
        </figure>
        <section id="apply" className="tone">
          <Behind piece="knight" at="under" />
          <div className="wrap band">
            <h2>Send us an email to apply</h2>
            <div>
              <p className="lead">The button opens an email with these questions already in it. Fill in your answers and press send.</p>
              <ol className="ask">{ask.map((a) => <li key={a}>{a}</li>)}</ol>
              <p className="row"><a className="btn" href={TRAINER_APPLY_EMAIL}>Start your application</a></p>
              <p className="note">Button not working? Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
