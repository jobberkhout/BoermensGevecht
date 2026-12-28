import { swing } from '../../../humanoid.ts';
import type { Clip } from '../../../types.ts';

/** Het studentenhuis: the neon eierbal turns, a lone sock waves on the line, and whoever is on the couch snores. */
const studentenhuis: { idle: Clip } = {
  idle: {
    loop: true,
    seconds: 5,
    tracks: {
      neon: { sx: [[0, 1], [0.3, 1, 'hold'], [0.4, 0.1, 'in'], [0.5, 1, 'out'], [0.8, 1, 'hold'], [0.9, 0.1, 'in'], [1, 1, 'out']] },
      washing: { rot: swing(7, -4), rate: 2 },
      sleeper: { sy: [[0, 1], [0.5, 1.05, 'sineInOut'], [1, 1, 'sineInOut']], rot: [[0, 0], [0.5, -1.5, 'sineInOut'], [1, 0, 'sineInOut']], rate: 2 },
    },
  },
};

export default studentenhuis;
