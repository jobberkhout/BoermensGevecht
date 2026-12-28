import { flinch, idle, slinkOff, swing, walk } from '../../../humanoid.ts';
import type { ClipSet } from '../../../types.ts';

/**
 * Rooier Reint: leans on his beet fork and chews his straw while he waits,
 * plods along with a field on each clog, and attacks the way he lifts beets:
 * the fork down level, a pull back, and a jab with his whole weight.
 */
const rooierReint: ClipSet = {
  idle: idle(
    { seconds: 3.4, breathe: 0.03, armSway: 0 },
    {
      // Now and then he looks at the sky. Could be worse.
      head: {
        y: [[0, 0], [0.5, -1.2, 'sineInOut'], [1, 0, 'sineInOut']],
        rot: [[0, 0], [0.4, 0, 'hold'], [0.5, -14, 'inOut'], [0.72, -14, 'hold'], [0.82, 0, 'inOut'], [1, 0, 'hold']],
      },
      arm_back: { rot: [[0, 0], [0.5, -3, 'sineInOut'], [1, 0, 'sineInOut']] },
    },
  ),

  walk: walk(
    { stride: 44, legSwing: 24, legLen: 38, armSwing: 0, lean: 5, sway: 3, headNod: 2 },
    {
      arm_front: { rot: swing(5, -4) },
      fork: { rot: swing(-6, -4) },
      arm_back: { rot: swing(-16, 0) },
    },
  ),

  attack: {
    loop: false,
    markers: { hit: 0.42 },
    tracks: {
      hips: { x: [[0, 0], [0.26, -6, 'out'], [0.42, 12, 'in'], [0.66, 4, 'out'], [1, 0, 'inOut']] },
      torso: { rot: [[0, 0], [0.26, -10, 'out'], [0.42, 18, 'in'], [0.66, 8, 'out'], [1, 0, 'inOut']] },
      head: { rot: [[0, 0], [0.26, 6, 'out'], [0.42, -12, 'in'], [1, 0, 'inOut']] },
      arm_front: { rot: [[0, 0], [0.26, 26, 'out'], [0.42, -34, 'in'], [0.66, -10, 'out'], [1, 0, 'inOut']] },
      fork: { rot: [[0, 0], [0.26, 65, 'out'], [0.42, 95, 'in'], [0.66, 57, 'out'], [1, 0, 'inOut']] },
      arm_back: { rot: [[0, 0], [0.26, 20, 'out'], [0.42, -50, 'in'], [1, 0, 'inOut']] },
      leg_front: { rot: [[0, 0], [0.26, 8, 'out'], [0.42, -22, 'in'], [0.66, -14, 'out'], [1, 0, 'inOut']] },
      leg_back: { rot: [[0, 0], [0.26, -6, 'out'], [0.42, 18, 'in'], [0.66, 8, 'out'], [1, 0, 'inOut']] },
    },
  },

  hit: flinch({
    arm_front: { rot: [[0, 0], [0.3, -10, 'out'], [1, 0, 'inOut']] },
    fork: { rot: [[0, 0], [0.3, -14, 'out'], [1, 0, 'inOut']] },
  }),

  die: slinkOff(
    { legLen: 38, stride: 56 },
    {
      // The fork over his shoulder: tomorrow the beets are still there.
      arm_front: { rot: swing(6, -30) },
      fork: { rot: swing(6, -62) },
      arm_back: { rot: swing(-24, 6) },
      head: { rot: swing(3, 10) },
    },
  ),
};

export default rooierReint;
