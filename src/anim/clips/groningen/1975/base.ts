import type { Clip, Key, Track } from '../../../types.ts';

/** A puff leaves the chimney at `from`, swells, drifts off with the wind and is gone one loop later. */
function puff(from: number): Track {
  const at = (u: number): number => Math.round(((from + u) % 1) * 1000) / 1000;
  // Keys for a puff born at 0; shifted by sampling, so the loop closes wherever it starts.
  const shape = (u: number): { x: number; y: number; s: number } => ({
    x: 46 * u * u,
    y: -44 * u,
    s: u < 0.15 ? u / 0.15 : u < 0.7 ? 1 + 0.5 * ((u - 0.15) / 0.55) : 1.5 * (1 - (u - 0.7) / 0.3),
  });
  const times = [...new Set([0, 1, ...Array.from({ length: 20 }, (_, i) => at(i / 20)), at(0.999)])].sort((a, b) => a - b);
  const keys = (pick: (p: { x: number; y: number; s: number }) => number): Key[] =>
    times.map((t): Key => [t, pick(shape((((t - from) % 1) + 1) % 1)), 'linear']);
  return { x: keys((p) => p.x), y: keys((p) => p.y), sx: keys((p) => p.s), sy: keys((p) => p.s) };
}

/** De suikerfabriek: three puffs of smoke chase each other out of the chimney, and a crow inspects the beets. */
const suikerfabriek: { idle: Clip } = {
  idle: {
    loop: true,
    seconds: 6,
    tracks: {
      puff_a: puff(0),
      puff_b: puff(1 / 3),
      puff_c: puff(2 / 3),
      crow: {
        rot: [[0, 0], [0.3, 0, 'hold'], [0.34, 26, 'out'], [0.38, 6, 'inOut'], [0.42, 26, 'out'], [0.48, 0, 'inOut'], [1, 0, 'hold']],
        x: [[0, 0], [0.62, 0, 'hold'], [0.66, 9, 'out'], [0.86, 9, 'hold'], [0.9, 0, 'out'], [1, 0, 'hold']],
        y: [[0, 0], [0.62, 0, 'hold'], [0.64, -7, 'out'], [0.66, 2, 'in'], [0.86, 2, 'hold'], [0.88, -6, 'out'], [0.9, 0, 'in'], [1, 0, 'hold']],
      },
    },
  },
};

export default suikerfabriek;
