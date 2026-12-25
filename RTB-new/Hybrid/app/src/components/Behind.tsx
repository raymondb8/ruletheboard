import bishop from '../assets/ghost/bishop.webp';
import king from '../assets/ghost/king.webp';
import knight from '../assets/ghost/knight.webp';
import queen from '../assets/ghost/queen.webp';
import rook from '../assets/ghost/rook.webp';

const art = { bishop, king, knight, queen, rook };

/* One quiet piece in the page's own colour, standing behind a section. `at` picks the spot (see .behind in world.css). */
export default function Behind({ piece, at }: { piece: keyof typeof art; at: string }) {
  return <span aria-hidden="true" className={`behind ${at.split(' ').map((a) => 'at-' + a).join(' ')}`} style={{ '--art': `url(${art[piece]})` } as React.CSSProperties} />;
}
