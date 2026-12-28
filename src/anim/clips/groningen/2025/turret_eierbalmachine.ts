import type { Clip, Key } from '../../../types.ts';

/**
 * De Eierbalmachine: it stirs, it steams, the operator holds each egg against
 * the light (no two are the same) and the gentleman from the province keeps
 * smiling with the cheque, in case there is another photographer. When it
 * fires the whole cabinet jumps, and he hides behind the money.
 */
const PUFF: Key[] = [[0, 0], [0.2, 0.9, 'out'], [0.6, 1.4, 'linear'], [0.8, 0, 'in'], [1, 0, 'hold']];

const eierbalmachine: { idle: Clip; attack: Clip } = {
  idle: {
    loop: true,
    seconds: 4,
    tracks: {
      paddle: { rot: [[0, 0], [1, 360, 'linear']], rate: 2 },
      needle: { rot: [[0, 0], [0.2, 34, 'inOut'], [0.35, 26, 'inOut'], [0.55, 60, 'inOut'], [0.7, 48, 'inOut'], [1, 0, 'inOut']] },
      machine: { y: [[0, 0], [0.5, -0.7, 'sineInOut'], [1, 0, 'sineInOut']], rate: 12 },
      steam: { sx: PUFF, sy: PUFF, y: [[0, 0], [0.8, -20, 'out'], [1, -20, 'hold']], rate: 2 },
      // Up to the light, a good look, and in it goes.
      o_arm: { rot: [[0, 0], [0.1, 0, 'hold'], [0.2, -34, 'inOut'], [0.5, -34, 'hold'], [0.62, 0, 'inOut'], [1, 0, 'hold']] },
      o_head: { rot: [[0, 0], [0.12, 0, 'hold'], [0.22, -14, 'inOut'], [0.36, -8, 'inOut'], [0.5, -14, 'inOut'], [0.62, 0, 'inOut'], [1, 0, 'hold']] },
      cheque: { rot: [[0, 0], [0.7, 0, 'hold'], [0.77, -5, 'inOut'], [0.84, 4, 'inOut'], [0.92, 0, 'inOut'], [1, 0, 'hold']], y: [[0, 0], [0.7, 0, 'hold'], [0.8, -3, 'out'], [0.92, 0, 'in'], [1, 0, 'hold']] },
      p_head: { rot: [[0, 0], [0.7, 0, 'hold'], [0.8, -6, 'inOut'], [0.92, 0, 'inOut'], [1, 0, 'hold']] },
    },
  },

  attack: {
    loop: false,
    seconds: 0.8,
    tracks: {
      machine: { rot: [[0, 0], [0.3, 2, 'out'], [0.4, -6, 'in'], [0.6, 2, 'out'], [0.8, 0, 'inOut'], [1, 0, 'hold']], sy: [[0, 1], [0.3, 0.94, 'out'], [0.42, 1.05, 'in'], [0.6, 1, 'out'], [1, 1, 'hold']] },
      barrel: { x: [[0, 0], [0.38, 0, 'hold'], [0.42, -9, 'out'], [0.7, 0, 'inOut'], [1, 0, 'hold']] },
      steam: { sx: [[0, 0], [0.38, 0, 'hold'], [0.46, 1.9, 'out'], [0.8, 0, 'in'], [1, 0, 'hold']], sy: [[0, 0], [0.38, 0, 'hold'], [0.46, 1.9, 'out'], [0.8, 0, 'in'], [1, 0, 'hold']], y: [[0, 0], [0.4, 0, 'hold'], [0.8, -22, 'out'], [1, -22, 'hold']] },
      paddle: { rot: [[0, 0], [1, 360, 'inOut']] },
      needle: { rot: [[0, 0], [0.38, 92, 'in'], [0.6, 70, 'out'], [1, 0, 'inOut']] },
      o_arm: { rot: [[0, 0], [0.3, 0, 'hold'], [0.44, -60, 'out'], [0.8, -40, 'inOut'], [1, 0, 'inOut']] },
      o_head: { rot: [[0, 0], [0.36, 0, 'hold'], [0.46, -12, 'out'], [1, 0, 'inOut']] },
      cheque: { y: [[0, 0], [0.38, 0, 'hold'], [0.46, -30, 'out'], [0.8, -30, 'hold'], [1, 0, 'inOut']] },
      p_head: { y: [[0, 0], [0.38, 0, 'hold'], [0.46, 5, 'out'], [0.8, 5, 'hold'], [1, 0, 'inOut']] },
    },
  },
};

export default eierbalmachine;
