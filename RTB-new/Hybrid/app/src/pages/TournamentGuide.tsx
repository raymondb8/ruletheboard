import { Link } from 'react-router-dom';
import PageTop from '../components/PageTop';
import Behind from '../components/Behind';
import { CONTACT_EMAIL } from '../data/org';

const format = [
  {
    title: 'Arrival & Roster Check',
    body: "Look for the advance roster on a wall or online when you arrive to make sure your name, rating, and USCF information are correct. You don't need a formal check-in if you pre-registered. See the director right away if you notice an error.",
  },
  {
    title: 'Finding Your Pairing',
    body: 'Check the pairings sheets about 10 to 15 minutes before the round starts to find your assigned board number, your opponent, and the color of your pieces.',
  },
  {
    title: 'The Swiss System',
    body: 'Our events use the Swiss system, so there are no eliminations. You play every round regardless of your results, and the director pairs you against players with scores similar to yours.',
  },
  {
    title: 'Finding the Board & Playing',
    body: "Head to your assigned board number and set up your equipment. The player with the black pieces usually provides the set and clock, but White's gear is used if Black doesn't have it. Wait to touch the clock until the director gives the official signal to begin.",
  },
  {
    title: 'Reporting the Result',
    body: 'Report your game score to the director right after the match ends. Write "1-0" if White won, "0-1" if Black won, or "0.5-0.5" for a draw. Both players should report together to prevent mistakes.',
  },
  {
    title: 'Waiting for the Next Round',
    body: 'Leave the playing hall right after turning in your score. Rounds follow a fixed schedule, so finishing early means waiting in the common area until the next round starts.',
  },
];

const etiquette = [
  {
    phase: 'Before the Game',
    rules: [
      'Turn off all cell phones, smartwatches, and other electronic items completely and store them away out of sight before your match begins.',
      'Offer a handshake, make clear eye contact, and say a polite phrase like "Good luck" right before the clocks start ticking.',
    ],
  },
  {
    phase: 'During the Game',
    rules: [
      'Keep completely quiet inside the playing hall. If you must communicate to offer a draw, do it in a quiet whisper.',
      "Follow the touch-move rule exactly. If you touch one of your pieces on purpose, you must move it if a legal move is possible. Your choice is final the moment your hand leaves the piece on a new square.",
      'Say "Adjust" clearly before touching a piece if you only want to center it on its square, and only on your turn.',
      "Press the clock button with the same hand you used to move your piece. Never slam the clock.",
      'Avoid distracting behaviors at the table, like humming, tapping your feet, or making unnecessary noise.',
    ],
  },
  {
    phase: 'Ending the Game',
    rules: [
      'Do not argue with your opponent if an issue or an illegal move happens. Pause the clock and raise your hand to summon a tournament director.',
      'To offer a draw, make your move, say "I offer a draw," then hit your clock. Your opponent can accept out loud or decline by making their next move.',
      'Stop the clock, offer a handshake, and say "I resign" if you\'re in a losing position and want to end the game gracefully.',
      'Say "Good game" and offer a handshake after your match concludes, no matter who wins.',
      'Reset all pieces to their starting squares before you leave the table.',
    ],
  },
];

const packingList = [
  'Your chess set: the roll-up board and pieces you received through the scholarship',
  'Your chess clock, set with the correct time delay or increment required by the organizers',
  'A pen or pencil, since you have to write down your moves during standard time controls',
  'A sweater or light jacket, because playing halls are usually cold',
  'A water bottle and quiet snacks',
  'A book or homework for downtime between games',
];

const pieceLetters = [
  { piece: 'King', letter: 'K' },
  { piece: 'Queen', letter: 'Q' },
  { piece: 'Rook', letter: 'R' },
  { piece: 'Bishop', letter: 'B' },
  { piece: 'Knight', letter: 'N' },
  { piece: 'Pawn', letter: '(none, just write the square)' },
];

const notationExamples = [
  { move: 'Nf3', meaning: 'Knight moves to f3' },
  { move: 'e4', meaning: 'Pawn moves to e4 (no letter for pawns)' },
  { move: 'Bxf7', meaning: 'Bishop captures on f7' },
  { move: 'exd5', meaning: 'Pawn from the e-file captures on d5' },
  { move: 'O-O / O-O-O', meaning: 'Kingside / Queenside castling' },
  { move: 'e8=Q', meaning: 'Pawn promotes to a queen on e8' },
  { move: 'Qh5+', meaning: 'Check' },
  { move: 'Qg7#', meaning: 'Checkmate' },
];

export default function TournamentGuide() {
  return (
    <div className="relative">
      <PageTop world="orange" behind="bishop" title="A guide to your first chess tournament">
        <p className="lead">Tournaments are exciting, but they can be overwhelming the first time. Here’s everything Rule the Board students need to know before the clock starts.</p>
        <nav aria-label="On this page" className="row jump">
          <a href="#format">Format</a><a href="#etiquette">Etiquette</a><a href="#what-to-bring">What to bring</a><a href="#notation">Notation</a>
        </nav>
      </PageTop>
      <div className="page t-orange">
        <section id="format" aria-labelledby="format-heading" className="wrap">
          <Behind piece="king" at="right top" />
          <div className="head left">
            <h2 id="format-heading">Format of a tournament</h2>
            <p className="text">Tournaments can feel chaotic, but they always follow this structure.</p>
          </div>
          <ol className="steps">{format.map((x) => <li key={x.title}><h3>{x.title}</h3><p>{x.body}</p></li>)}</ol>
        </section>

        <section id="etiquette" aria-labelledby="etiquette-heading" className="flood">
          <Behind piece="knight" at="right top" />
          <div className="wrap">
            <div className="head left">
              <h2 id="etiquette-heading">Chess tournament etiquette</h2>
              <p className="text">When competing, students represent Odyssey and Rule the Board. Sportsmanship, respect, and focus are expected at all times.</p>
            </div>
            <div className="thirds">{etiquette.map((x) => <div key={x.phase}><h3 className="mid">{x.phase}</h3><ul className="lines soft">{x.rules.map((q) => <li key={q}>{q}</li>)}</ul></div>)}</div>
          </div>
        </section>

        <section id="what-to-bring" aria-labelledby="what-to-bring-heading" className="wrap">
          <Behind piece="rook" at="right top" />
          <div className="head left">
            <h2 id="what-to-bring-heading">What to bring</h2>
            <p className="text">The scholarship provides your chess gear. Packing it on tournament day is on you.</p>
          </div>
          <ul className="lines cols">{packingList.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>

        <section id="notation" aria-labelledby="notation-heading" className="flood">
          <Behind piece="queen" at="right top" />
          <div className="wrap">
            <div className="head left">
              <h2 id="notation-heading">Notation basics</h2>
              <p className="text">Every student is required to notate their own games. Here’s the quick version.</p>
            </div>
            <div className="halves">
              <div><h3 className="mid">Piece letters</h3><dl className="moves">{pieceLetters.map((x) => <div key={x.piece}><dt>{x.piece}</dt><dd>{x.letter}</dd></div>)}</dl></div>
              <div><h3 className="mid">Reading a move</h3><dl className="moves said">{notationExamples.map((x) => <div key={x.move}><dt>{x.move}</dt><dd>{x.meaning}</dd></div>)}</dl></div>
            </div>
          </div>
        </section>

        <section className="wrap head end">
          <Behind piece="bishop" at="left low" />
          <h2>Have a question this guide didn’t cover?</h2>
          <p className="row"><a className="btn" href={`mailto:${CONTACT_EMAIL}`}>Email us</a></p>
          <p className="note">Not a student with us yet? <Link to="/scholars">Apply for the chess scholarship</Link>.</p>
        </section>
      </div>
    </div>
  );
}
