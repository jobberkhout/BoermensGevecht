import { swing } from '../../../humanoid.ts';
import type { Clip } from '../../../types.ts';

/** Het huis op veren: every few seconds a small one. The roof lifts in its strap, the chimney follows, the cat sleeps on. */
const huisOpVeren: { idle: Clip } = {
  idle: {
    loop: true,
    seconds: 6,
    tracks: {
      roof: {
        rot: [[0, 0], [0.7, 0, 'hold'], [0.72, 1.6, 'out'], [0.74, -1.2, 'inOut'], [0.76, 1.6, 'inOut'], [0.78, -1, 'inOut'], [0.8, 0.8, 'inOut'], [0.84, 0, 'inOut'], [1, 0, 'hold']],
        y: [[0, 0], [0.7, 0, 'hold'], [0.73, -3, 'out'], [0.76, 0, 'in'], [0.79, -2, 'out'], [0.82, 0, 'in'], [1, 0, 'hold']],
      },
      chimney: { rot: [[0, 0], [0.71, 0, 'hold'], [0.75, 9, 'out'], [0.79, -7, 'inOut'], [0.84, 5, 'inOut'], [0.9, 0, 'inOut'], [1, 0, 'hold']] },
      cat: { sy: [[0, 1], [0.25, 1.05, 'sineInOut'], [0.5, 1, 'sineInOut'], [0.75, 1.05, 'sineInOut'], [1, 1, 'sineInOut']] },
      tail: { rot: swing(14), rate: 2 },
    },
  },
};

export default huisOpVeren;
