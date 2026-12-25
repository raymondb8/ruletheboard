import type { ImageName } from '../assets/images';

/*
 * The homepage as a pawn's walk up the e-file: e2, e4, e5, e6, e7, e8.
 * `d` and `m` are the camera on a wide and on a tall screen, measured from the
 * square the pawn stands on. One square is 3.2 units, the pawn is 2.4 tall.
 */
export const chapters = [
  { world: 'coral', fog: [14, 48], city: 0.8 },
  { world: 'blue', fog: [18, 46], city: 0.8 },
  { world: 'teal', fog: [15, 42], city: 0.8 },
  { world: 'orange', fog: [16, 42], city: 0.8 },
  { world: 'green', fog: [15, 40], city: 0.8 },
  { world: 'gold', fog: [18, 52], city: 1 },
];

export const shots = [
  { d: { pos: [-1.9, 1.35, 9], look: [-2.55, 2.02, 0], fov: 32 }, m: { pos: [0.5, 1.8, 11], look: [0.15, 3.15, 0], fov: 38, fit: [0.6, 0.94] } },
  { d: { pos: [-4.4, 5, 13.5], look: [-3.3, 2.2, -2], fov: 34 }, m: { pos: [-0.6, 5, 14.4], look: [0, 3.9, -1], fov: 40, fit: [0.6, 0.9] } },
  { d: { pos: [0.2, 2, 13.4], look: [-0.75, 2.75, 0], fov: 32 }, m: { pos: [0.3, 2.3, 14.4], look: [0.1, 4.35, 0], fov: 38, fit: [0.46, 0.96] } },
  { d: { pos: [-3, 4.9, 14], look: [-2.5, 2.1, 0], fov: 32 }, m: { pos: [0, 5.2, 15], look: [0, 3.7, 0], fov: 38, fit: [0.6, 0.93] } },
  { d: { pos: [-1.6, 2, 13.4], look: [-0.9, 2.75, 0], fov: 32 }, m: { pos: [-0.3, 2.3, 14.4], look: [0, 4.35, 0], fov: 38, fit: [0.455, 0.95] } },
  { d: { pos: [-1.6, 1.3, 11.4], look: [-3, 3, 0], fov: 36 }, m: { pos: [0.4, 1.6, 12.6], look: [0, 4.2, 0], fov: 42, fit: [0.655, 0.96] } },
];
export const cityX = 5.2;

/* eslint-disable @typescript-eslint/no-explicit-any */
export function build({ place, piece, photo, chessSet, lessonBoard, mat, gm, tex, photos }: any) {
  // e2: small in front of the big ones
  place(0, piece('queen', gm(0)), [0.45, -3, 3.5, 0], [0.86, -2.2, 2.4, 0], 0);

  // e5: the summer class
  place(2, photo(tex(photos.cys), 5.7, 3.8, mat), [1.36, -0.95, 0.92, -0.14, 0.8], [0.05, -1.1, 0.84, 0, 1.85], 0.05);

  // e6: what the scholarship pays for, one thing on each square
  place(3, lessonBoard(mat), [-0.3, -1.35, 1.1, 0.24], [-0.72, -1.1, 0.95, 0.3], 0.05);
  place(3, chessSet(mat), [1.15, -0.1, 1.2, -0.35], [0.66, -0.35, 0.82, -0.35], 0.14);

  // e7: the three who started it
  place(4, photo(tex(photos.founders), 5.2, 3.9, mat), [1.32, -0.95, 0.94, -0.1, 0.8], [0.03, -1.1, 0.86, 0, 1.75], 0.05);

}

export const photoNames: Record<string, ImageName> = { cys: 'home-cys-preview', founders: 'about-founders' };
