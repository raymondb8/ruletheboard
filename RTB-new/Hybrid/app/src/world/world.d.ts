/* eslint-disable @typescript-eslint/no-explicit-any */
export interface World {
  go(i: number, instant?: boolean): void;
  resize(): void;
  scroll(f: number): void;
  pointer(x: number, y: number): void;
  hit(px: number, py: number): { me?: boolean; x?: number; z?: number };
  tap(px: number, py: number): { me?: boolean; x?: number; z?: number };
  run(b: boolean): void;
  state(): { chapter: number; quality: number; calls: number; tris: number; time: number };
  dispose(): void;
}
export const WORLDS: Record<string, { sky: string; a: string; b: string; g: string; ink: string }>;
export const RANKS: number[];
export function createWorld(canvas: HTMLCanvasElement, opts: any): World;
