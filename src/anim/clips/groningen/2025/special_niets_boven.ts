import type { Clip } from '../../../types.ts';

/**
 * Er gaat niets boven Groningen, taken at its word. The controller on the
 * tower waves everything down, a paper plane tries anyway, bumps its nose on
 * the line and drops, and the pigeon has given up and walks.
 */
const nietsBoven: { idle: Clip } = {
  idle: {
    loop: true,
    seconds: 2.4,
    tracks: {
      line: { sy: [[0, 1], [0.38, 1, 'hold'], [0.42, 1.9, 'out'], [0.56, 1, 'inOut'], [1, 1, 'hold']], y: [[0, 0], [0.38, 0, 'hold'], [0.42, -3, 'out'], [0.56, 0, 'inOut'], [1, 0, 'hold']] },
      arm_l: { rot: [[0, 52], [0.25, -30, 'inOut'], [0.5, 52, 'inOut'], [0.75, -30, 'inOut'], [1, 52, 'inOut']] },
      arm_r: { rot: [[0, -52], [0.25, 30, 'inOut'], [0.5, -52, 'inOut'], [0.75, 30, 'inOut'], [1, -52, 'inOut']] },
      man: { y: [[0, 0], [0.25, 1.6, 'inOut'], [0.5, 0, 'inOut'], [0.75, 1.6, 'inOut'], [1, 0, 'inOut']] },
      // Up, bump, and down, spinning.
      plane: {
        x: [[0, -34], [0.4, 0, 'linear'], [0.9, 14, 'linear'], [1, 14, 'hold']],
        y: [[0, 46], [0.4, 0, 'out'], [0.9, 138, 'in'], [1, 138, 'hold']],
        rot: [[0, -48], [0.38, -40, 'linear'], [0.44, 60, 'out'], [0.9, 420, 'linear'], [1, 420, 'hold']],
        sx: [[0, 0], [0.08, 1, 'out'], [0.86, 1, 'hold'], [0.92, 0, 'in'], [1, 0, 'hold']],
        sy: [[0, 0], [0.08, 1, 'out'], [0.86, 1, 'hold'], [0.92, 0, 'in'], [1, 0, 'hold']],
      },
      sign: { rot: [[0, 0], [0.42, 0, 'hold'], [0.5, 3, 'out'], [0.6, -2, 'inOut'], [0.72, 0, 'inOut'], [1, 0, 'hold']] },
      pigeon: {
        x: [[0, -8], [0.5, 10, 'linear'], [0.5001, 10, 'hold'], [1, -8, 'linear']],
        y: [[0, 0], [0.125, -2, 'sineInOut'], [0.25, 0, 'sineInOut'], [0.375, -2, 'sineInOut'], [0.5, 0, 'sineInOut'], [0.625, -2, 'sineInOut'], [0.75, 0, 'sineInOut'], [0.875, -2, 'sineInOut'], [1, 0, 'sineInOut']],
        rot: [[0, 0], [0.0625, 5, 'out'], [0.125, 0, 'in'], [0.25, 5, 'out'], [0.375, 0, 'in'], [0.5, 5, 'out'], [0.625, 0, 'in'], [0.75, 5, 'out'], [0.875, 0, 'in'], [1, 0, 'hold']],
      },
    },
  },
};

export default nietsBoven;
