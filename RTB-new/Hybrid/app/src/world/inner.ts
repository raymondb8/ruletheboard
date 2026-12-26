/*
 * The top of every other page: the same pawn and one colour, with something behind it that says what the page is about.
 * A piece's name puts that one piece there. The named scenes are below.
 * place(stop, thing, [x, z, size, turn] on a wide screen, the same on a tall one, delay): x and z in squares from the pawn.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
type Piece = 'king' | 'queen' | 'knight' | 'rook' | 'bishop';
export type Scene = Piece | 'team' | 'lesson' | 'set' | 'students' | 'clock';

const camera = { d: { pos: [-1.9, 1.7, 12.6], look: [-3.1, 1.25, 0], fov: 32 }, m: { pos: [0.5, 1.9, 14], look: [0.1, 4.55, 0], fov: 38, fit: [0.72, 0.985], end: 0.9 } };
const higher = { d: { pos: [-1.4, 3.5, 13], look: [-2.2, 1.1, 0], fov: 32 }, m: { pos: [0.3, 4.2, 14.6], look: [0, 4.95, 0], fov: 38, fit: [0.72, 0.985], end: 0.9 } };
// the pawn moves left so all of the thing next to it fits on the screen
const beside = { d: { pos: [-0.1, 2, 13], look: [-1.1, 1.25, 0], fov: 32 }, m: { pos: [1.2, 2.2, 14.4], look: [0.95, 4.5, 0], fov: 38, fit: [0.72, 0.985], end: 0.9 } };
const besideHigh = { d: { pos: [-0.1, 3.8, 13], look: [-1.1, 1.1, 0], fov: 32 }, m: { pos: [1.2, 4.4, 15], look: [0.95, 4.95, 0], fov: 38, fit: [0.72, 0.985], end: 0.9 } };

const scenes: Record<string, { shot: typeof camera; build(o: any): void }> = {
  // About: the pieces from Our values, standing with the pawn
  team: { shot: higher, build({ place, piece, gm }) {
    ([['rook', -0.66, -1.0, -0.62], ['knight', -0.34, -1.35, -0.36], ['king', 0.52, -1.2, 0.36], ['queen', 0.86, -0.9, 0.62], ['bishop', 1.16, -1.3, 0.02]] as const).forEach(([k, x, z, tall], i) =>
      place(0, piece(k, gm(0), gm(0), 56), [x, z, 0.84, 0.3], [tall, k === 'bishop' ? -2.2 : z, 0.62, 0.3], i * 0.03));
  } },
  // Programs: the coach's board
  lesson: { shot: beside, build({ place, lessonBoard, mat }) { place(0, lessonBoard(mat), [0.86, -0.6, 1.36, -0.22], [0.66, -0.7, 1.02, -0.25], 0); } },
  // Scholars: the set they keep and the clock they play with
  set: { shot: besideHigh, build({ place, chessSet, clock, mat }) {
    place(0, chessSet(mat), [0.76, -0.12, 1.06, -0.35], [0.61, -0.15, 0.84, -0.35], 0);
    place(0, clock(mat), [0.66, -1.3, 0.92, -0.15], [0.56, -1.2, 0.8, -0.15], 0.05);
  } },
  // Donate: the students it pays for
  students: { shot: higher, build({ place, piece, gm }) {
    for (let i = 0; i < 7; i++) place(0, piece('pawn', gm(0), gm(0), 40), [-0.45 + (i % 4) * 0.48 + (i > 3 ? 0.24 : 0), i > 3 ? -1.55 : -0.95, 0.78, 0], [-0.6 + (i % 4) * 0.4 + (i > 3 ? 0.2 : 0), i > 3 ? -1.5 : -0.95, 0.6, 0], i * 0.02);
  } },
  // Tournament guide: the clock on the table
  clock: { shot: beside, build({ place, clock, mat }) { place(0, clock(mat), [0.86, -0.3, 1.3, -0.3], [0.65, -0.4, 0.98, -0.3], 0); } },
};

export function inner(world: string, scene: Scene) {
  const it = scenes[scene] ?? { shot: camera, build: ({ place, piece, gm }: any) => place(0, piece(scene, gm(0), gm(0), 72), [0.85, -1.5, 1.4, 0.4], [0.9, -1.6, 1.36, 0.4], 0) };
  return { cityX: 5.2, chapters: [{ world, fog: [14, 46], city: 0.8 }], shots: [it.shot], build: it.build };
}
