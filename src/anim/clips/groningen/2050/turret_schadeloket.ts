import { rattle } from '../../../props.ts';
import type { Clip, Key } from '../../../types.ts';

/** The stamp leaves his hand at the throw; there is a drawer full of them. */
const GONE_THEN_BACK: Key[] = [[0, 1], [0.38, 1, 'hold'], [0.4, 0, 'hold'], [0.86, 0, 'hold'], [1, 1, 'backOut']];

/** Two stamps in a row: thud, thud. */
const THUD: Key[] = [[0, 0], [0.06, -34, 'out'], [0.1, 16, 'in'], [0.14, 16, 'hold'], [0.2, -34, 'out'], [0.24, 16, 'in'], [0.3, 0, 'inOut'], [1, 0, 'hold']];

/**
 * Het Schadeloket. One stamps, the other drinks his coffee, the needle
 * scratches along, and the files lean over a bit further. Then the needle goes
 * wild, everything on the counter rattles, and neither of them looks up. In
 * need they throw the stamp itself.
 */
const schadeloket: { idle: Clip; attack: Clip } = {
  idle: {
    loop: true,
    seconds: 5,
    tracks: {
      b_arm: { rot: THUD },
      b_head: { rot: [[0, 0], [0.06, -4, 'out'], [0.1, 6, 'in'], [0.14, 6, 'hold'], [0.2, -4, 'out'], [0.24, 6, 'in'], [0.3, 0, 'inOut'], [1, 0, 'hold']] },
      a_arm: { rot: [[0, 0], [0.38, 0, 'hold'], [0.46, -34, 'inOut'], [0.56, -38, 'linear'], [0.64, 0, 'inOut'], [1, 0, 'hold']] },
      a_head: { rot: [[0, 0], [0.4, 0, 'hold'], [0.47, -8, 'inOut'], [0.56, -10, 'linear'], [0.64, 0, 'inOut'], [1, 0, 'hold']] },
      // Between 0.72 and 0.92 it comes again: the needle first, then the rest.
      needle: { rot: [[0, 0], [0.2, 4, 'inOut'], [0.4, -3, 'inOut'], [0.6, 3, 'inOut'], [0.7, 0, 'inOut'], [0.73, 22, 'linear'], [0.76, -20, 'linear'], [0.79, 26, 'linear'], [0.82, -24, 'linear'], [0.85, 18, 'linear'], [0.88, -10, 'linear'], [0.92, 0, 'out'], [1, 0, 'hold']] },
      desk: { x: [[0, 0], [0.74, 0, 'hold'], [0.76, 1.4, 'linear'], [0.78, -1.4, 'linear'], [0.8, 1.4, 'linear'], [0.82, -1.4, 'linear'], [0.84, 1, 'linear'], [0.87, 0, 'out'], [1, 0, 'hold']] },
      files: { rot: [[0, 0], [0.7, 1.5, 'sineInOut'], [0.76, 5, 'out'], [0.8, -3, 'inOut'], [0.84, 4, 'inOut'], [0.9, 0, 'inOut'], [1, 0, 'hold']] },
      display: { rot: [[0, 0], [0.74, 0, 'hold'], [0.78, 5, 'out'], [0.84, -4, 'inOut'], [0.9, 2, 'inOut'], [0.96, 0, 'inOut'], [1, 0, 'hold']] },
    },
  },

  attack: {
    loop: false,
    seconds: 0.8,
    tracks: {
      b_arm: { rot: [[0, 0], [0.24, -140, 'out'], [0.4, 4, 'in'], [0.6, 18, 'out'], [1, 0, 'inOut']] },
      b_body: { rot: [[0, 0], [0.24, -7, 'out'], [0.4, 8, 'in'], [1, 0, 'inOut']] },
      b_head: { rot: [[0, 0], [0.24, -8, 'out'], [0.4, 6, 'in'], [1, 0, 'inOut']] },
      stamp: { sx: GONE_THEN_BACK, sy: GONE_THEN_BACK },
      a_head: { rot: [[0, 0], [0.4, 0, 'hold'], [0.54, -8, 'out'], [0.86, -8, 'hold'], [1, 0, 'inOut']] },
      needle: { rot: rattle(22, 6) },
      files: { rot: [[0, 0], [0.4, 0, 'hold'], [0.52, 5, 'out'], [0.7, -3, 'inOut'], [1, 0, 'inOut']] },
      display: { rot: [[0, 0], [0.4, 0, 'hold'], [0.52, 4, 'out'], [0.72, -3, 'inOut'], [1, 0, 'inOut']] },
    },
  },
};

export default schadeloket;
