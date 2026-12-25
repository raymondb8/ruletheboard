/* The top of every other page: the same pawn, one big quiet piece behind it, one colour. */
/* eslint-disable @typescript-eslint/no-explicit-any */
export function inner(world: string, behind: string) {
  return {
    cityX: 5.2,
    chapters: [{ world, fog: [14, 46], city: 0.8 }],
    shots: [{ d: { pos: [-1.9, 1.7, 11], look: [-2.9, 1.5, 0], fov: 32 }, m: { pos: [0.5, 1.9, 14], look: [0.1, 4.55, 0], fov: 38, fit: [0.72, 0.985] } }],
    build({ place, piece, gm }: any) {
      place(0, piece(behind, gm(0), gm(0), 72), [0.62, -2.6, 2.9, 0.4], [0.92, -2, 1.9, 0.4], 0);
    },
  };
}
