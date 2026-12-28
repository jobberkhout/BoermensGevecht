import type { Clip, Key, Track } from '../../../types.ts';

/** How far things come down out of the cloud before they are gone. */
const DROP = 112;

/** Something that falls out of the cloud from `from` to `to`, turning, and grows back in its place by `back`. */
function fall(from: number, to: number, back: number, turn: number): Track {
  if (back > to) {
    const s: Key[] = [[0, 1], [to - 0.08, 1, 'hold'], [to, 0, 'in'], [back - 0.1, 0, 'hold'], [back, 1, 'backOut'], [1, 1, 'hold']];
    return {
      y: [[0, 0], [from, 0, 'hold'], [to, DROP, 'in'], [to + 0.01, 0, 'hold'], [1, 0, 'hold']],
      rot: [[0, 0], [from, 0, 'hold'], [to, turn, 'linear'], [to + 0.01, 0, 'hold'], [1, 0, 'hold']],
      sx: s,
      sy: s,
    };
  }
  const s: Key[] = [[0, 0], [back - 0.1, 0, 'hold'], [back, 1, 'backOut'], [to - 0.08, 1, 'hold'], [to, 0, 'in']];
  return { y: [[0, 0], [from, 0, 'hold'], [to, DROP, 'in']], rot: [[0, 0], [from, 0, 'hold'], [to, turn, 'linear']], sx: s, sy: s };
}

/** A wisp of smell that sinks towards the noses, thins out, and starts again. */
function sink(from: number): Track {
  const steps = 12;
  const y: Key[] = [];
  const s: Key[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = (i / steps + 1 - from) % 1;
    y.push([i / steps, 60 * u, 'linear']);
    s.push([i / steps, u < 0.2 ? u / 0.2 : u > 0.7 ? Math.max(0, 1 - (u - 0.7) / 0.28) : 1, 'linear']);
  }
  return { y, sx: s, sy: s };
}

/**
 * De Bietenlucht. The cloud from the sugar factory hangs over the enemy and
 * takes one deep, happy breath after another. The smell sinks down in wisps,
 * and clothes pegs fall out, for anyone whose nose is not from around here.
 */
const bietenlucht: { idle: Clip } = {
  idle: {
    loop: true,
    seconds: 2.8,
    tracks: {
      cloud: {
        y: [[0, 0], [0.5, -4, 'sineInOut'], [1, 0, 'sineInOut']],
        sx: [[0, 1], [0.4, 1.05, 'sineInOut'], [0.6, 1.05, 'hold'], [1, 1, 'sineInOut']],
        sy: [[0, 1], [0.4, 1.04, 'sineInOut'], [0.6, 1.04, 'hold'], [1, 1, 'sineInOut']],
      },
      beet: { rot: [[0, -4], [0.5, 5, 'sineInOut'], [1, -4, 'sineInOut']] },
      wisp_a: sink(0),
      wisp_b: sink(0.35),
      wisp_c: sink(0.7),
      peg_a: fall(0.1, 0.62, 0.9, 200),
      peg_b: fall(0.46, 1, 0.26, -220),
    },
  },
};

export default bietenlucht;
