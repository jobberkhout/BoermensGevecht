import type { Clip, Key } from '../../../types.ts';

/** The slab leaves his hand at the throw; by the end he has taken the next one off the plate. */
const GONE_THEN_BACK: Key[] = [[0, 1], [0.38, 1, 'hold'], [0.4, 0, 'hold'], [0.86, 0, 'hold'], [1, 1, 'backOut']];

/**
 * Kovvie mit kouk. The clock ticks. Grandmother takes a sip. A good while
 * later the uncle nods. Then, after ample thought, the neighbour nods too.
 * When there is trouble he throws a slab of koek, and nobody at the table
 * thinks that calls for comment.
 */
const kovvieClips: { idle: Clip; attack: Clip } = {
  idle: {
    loop: true,
    seconds: 6,
    tracks: {
      pendulum: { rot: [[0, 16], [0.5, -16, 'sineInOut'], [1, 16, 'sineInOut']], rate: 4 },
      lamp: { rot: [[0, 0], [0.25, 1.2, 'sineInOut'], [0.75, -1.2, 'sineInOut'], [1, 0, 'sineInOut']] },
      steam: { y: [[0, 3], [1, -5, 'linear']], sy: [[0, 0], [0.25, 1, 'out'], [0.8, 1.1, 'linear'], [1, 0, 'in']], sx: [[0, 1], [0.5, -1, 'sineInOut'], [1, 1, 'sineInOut']], rate: 2 },
      a_arm: { rot: [[0, 0], [0.06, 0, 'hold'], [0.14, -36, 'inOut'], [0.24, -40, 'linear'], [0.32, 0, 'inOut'], [1, 0, 'hold']] },
      a_head: { rot: [[0, 0], [0.1, 0, 'hold'], [0.16, -8, 'inOut'], [0.24, -10, 'linear'], [0.32, 0, 'inOut'], [1, 0, 'hold']] },
      // "Ja."
      b_head: { rot: [[0, 0], [0.45, 0, 'hold'], [0.5, 12, 'inOut'], [0.56, 0, 'inOut'], [1, 0, 'hold']] },
      // "Ja, ja."
      c_head: { rot: [[0, 0], [0.74, 0, 'hold'], [0.79, 11, 'inOut'], [0.84, 0, 'inOut'], [0.89, 11, 'inOut'], [0.94, 0, 'inOut'], [1, 0, 'hold']] },
    },
  },

  attack: {
    loop: false,
    seconds: 0.8,
    tracks: {
      c_arm: { rot: [[0, 0], [0.24, -150, 'out'], [0.4, 6, 'in'], [0.6, 16, 'out'], [1, 0, 'inOut']] },
      c_body: { rot: [[0, 0], [0.24, -6, 'out'], [0.4, 7, 'in'], [1, 0, 'inOut']] },
      c_head: { rot: [[0, 0], [0.24, -8, 'out'], [0.4, 6, 'in'], [1, 0, 'inOut']] },
      koek: { sx: GONE_THEN_BACK, sy: GONE_THEN_BACK },
      // The other two look up, just this once.
      b_head: { rot: [[0, 0], [0.44, 0, 'hold'], [0.56, -10, 'out'], [0.86, -10, 'hold'], [1, 0, 'inOut']] },
      a_head: { rot: [[0, 0], [0.5, 0, 'hold'], [0.62, -7, 'out'], [0.86, -7, 'hold'], [1, 0, 'inOut']] },
      lamp: { rot: [[0, 0], [0.4, 0, 'hold'], [0.54, 7, 'out'], [0.74, -5, 'sineInOut'], [1, 0, 'sineInOut']] },
    },
  },
};

export default kovvieClips;
