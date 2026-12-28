import { flinch, idle, slinkOff, swing, walk } from '../../../humanoid.ts';
import type { ClipSet } from '../../../types.ts';

/**
 * De Eeuwige Student: dozes off on his feet and catches himself, shuffles
 * along in his slippers, and swings the textbook of the first year. It is the
 * first time that book has been any use to him.
 */
const eeuwigeStudent: ClipSet = {
  idle: idle(
    { seconds: 3.6, breathe: 0.04, armSway: 0 },
    {
      // Nodding off. Nodding off. Awake!
      head: {
        rot: [[0, 0], [0.55, 20, 'sineInOut'], [0.6, 20, 'hold'], [0.64, -7, 'out'], [0.74, 0, 'inOut'], [1, 0, 'hold']],
        y: [[0, 0], [0.55, 3, 'sineInOut'], [0.64, -1, 'out'], [0.74, 0, 'inOut'], [1, 0, 'hold']],
      },
      colander: { rot: [[0, 0], [0.6, 0, 'hold'], [0.67, -12, 'out'], [0.76, 6, 'inOut'], [0.84, 0, 'inOut'], [1, 0, 'hold']], y: [[0, 0], [0.6, 0, 'hold'], [0.65, -5, 'out'], [0.72, 0, 'in'], [1, 0, 'hold']] },
      arm_front: { rot: [[0, 0], [0.55, 10, 'sineInOut'], [0.64, -4, 'out'], [0.74, 0, 'inOut'], [1, 0, 'hold']] },
    },
  ),

  walk: walk(
    { stride: 40, legSwing: 21, legLen: 38, armSwing: 0, lean: 6, sway: 3, headNod: 3 },
    { arm_front: { rot: swing(9, 4) }, arm_back: { rot: swing(-3, 0) }, colander: { rot: swing(4, 0, 0.2) } },
  ),

  attack: {
    loop: false,
    markers: { hit: 0.42 },
    tracks: {
      hips: { x: [[0, 0], [0.26, -5, 'out'], [0.42, 9, 'in'], [1, 0, 'inOut']] },
      torso: { rot: [[0, 0], [0.26, -14, 'out'], [0.42, 20, 'in'], [0.66, 8, 'out'], [1, 0, 'inOut']] },
      head: { rot: [[0, 0], [0.26, 8, 'out'], [0.42, -12, 'in'], [1, 0, 'inOut']] },
      arm_front: { rot: [[0, 0], [0.26, -118, 'out'], [0.42, 4, 'in'], [0.66, 26, 'out'], [1, 0, 'inOut']] },
      book: { rot: [[0, 0], [0.26, -30, 'out'], [0.42, 62, 'in'], [0.66, 40, 'out'], [1, 0, 'inOut']] },
      colander: { rot: [[0, 0], [0.26, 10, 'out'], [0.42, -14, 'in'], [0.7, 6, 'inOut'], [1, 0, 'inOut']], y: [[0, 0], [0.42, 0, 'hold'], [0.52, -6, 'out'], [0.64, 0, 'in'], [1, 0, 'hold']] },
      leg_front: { rot: [[0, 0], [0.26, -8, 'out'], [0.42, -20, 'in'], [1, 0, 'inOut']] },
      leg_back: { rot: [[0, 0], [0.26, 4, 'out'], [0.42, 16, 'in'], [1, 0, 'inOut']] },
    },
  },

  hit: flinch({
    colander: { rot: [[0, 0], [0.3, -20, 'out'], [0.65, 8, 'inOut'], [1, 0, 'inOut']] },
    arm_front: { rot: [[0, 0], [0.3, -18, 'out'], [1, 0, 'inOut']] },
    arm_back: { rot: [[0, 0], [0.3, 6, 'out'], [1, 0, 'inOut']] },
  }),

  die: slinkOff(
    { legLen: 38, stride: 58 },
    {
      // Back to bed, the colander over his eyes and the book as a pillow.
      arm_front: { rot: swing(16, 14) },
      arm_back: { rot: swing(-6, 0) },
      colander: { x: [[0, 4]], y: [[0, 7]], rot: swing(5, 12) },
    },
  ),
};

export default eeuwigeStudent;
