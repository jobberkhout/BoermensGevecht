import { flinch, idle, slinkOff, swing, walk } from '../../../humanoid.ts';
import type { ClipSet, Key } from '../../../types.ts';

/** The beet leaves her hand at the throw; the next one is out of the crate by the end. */
const GONE_THEN_BACK: Key[] = [[0, 1], [0.45, 1, 'hold'], [0.46, 0, 'hold'], [0.8, 0, 'hold'], [0.94, 1, 'backOut'], [1, 1, 'hold']];

/**
 * Bieten-Trientje: weighs a beet in her hand while she waits, hitches the
 * crate up on her hip, and throws overarm, with the leaves flapping behind it.
 */
const bietenTrientje: ClipSet = {
  idle: idle(
    { seconds: 2.6, breathe: 0.03, armSway: 0 },
    {
      // She tosses the beet up a little, and catches it.
      arm_front: { rot: [[0, 0], [0.3, 0, 'hold'], [0.38, 6, 'out'], [0.46, -8, 'in'], [0.62, 4, 'inOut'], [0.72, 0, 'inOut'], [1, 0, 'hold']] },
      beet: {
        y: [[0, 0], [0.45, 0, 'hold'], [0.54, -15, 'out'], [0.64, 0, 'in'], [1, 0, 'hold']],
        rot: [[0, 0], [0.45, 0, 'hold'], [0.64, 360, 'linear'], [1, 360, 'hold']],
      },
      head: { y: [[0, 0], [0.5, -1.2, 'sineInOut'], [1, 0, 'sineInOut']], rot: [[0, 0], [0.45, 0, 'hold'], [0.54, -6, 'out'], [0.66, 2, 'in'], [0.8, 0, 'inOut'], [1, 0, 'hold']] },
      crate: { rot: [[0, 0], [0.8, 0, 'hold'], [0.86, -4, 'out'], [0.94, 0, 'in'], [1, 0, 'hold']] },
    },
  ),

  walk: walk(
    { stride: 42, legSwing: 23, legLen: 38, armSwing: 0, lean: 3, sway: 2.5, headNod: 2 },
    { arm_front: { rot: swing(10, 0) }, arm_back: { rot: swing(-3, 0) }, crate: { rot: swing(4, 0, 0.15) } },
  ),

  attack: {
    loop: false,
    markers: { hit: 0.45 },
    tracks: {
      hips: { x: [[0, 0], [0.28, -5, 'out'], [0.45, 7, 'in'], [1, 0, 'inOut']] },
      torso: { rot: [[0, 0], [0.28, -14, 'out'], [0.45, 18, 'in'], [0.68, 6, 'out'], [1, 0, 'inOut']] },
      head: { rot: [[0, 0], [0.28, 8, 'out'], [0.45, -10, 'in'], [1, 0, 'inOut']] },
      arm_front: { rot: [[0, 0], [0.28, -190, 'out'], [0.45, -46, 'in'], [0.6, 30, 'out'], [0.8, 60, 'inOut'], [1, 0, 'inOut']] },
      beet: { sx: GONE_THEN_BACK, sy: GONE_THEN_BACK },
      crate: { rot: [[0, 0], [0.28, 5, 'out'], [0.45, -8, 'in'], [0.7, 2, 'out'], [1, 0, 'inOut']] },
      leg_front: { rot: [[0, 0], [0.28, -14, 'out'], [0.45, -18, 'in'], [1, 0, 'inOut']] },
      leg_back: { rot: [[0, 0], [0.28, 6, 'out'], [0.45, 16, 'in'], [1, 0, 'inOut']] },
    },
  },

  hit: flinch({
    arm_front: { rot: [[0, 0], [0.3, -16, 'out'], [1, 0, 'inOut']] },
    arm_back: { rot: [[0, 0], [0.3, 4, 'out'], [1, 0, 'inOut']] },
    crate: { rot: [[0, 0], [0.3, -8, 'out'], [0.65, 3, 'inOut'], [1, 0, 'inOut']] },
  }),

  die: slinkOff(
    { legLen: 38, stride: 58 },
    {
      // The crate goes home too. You do not leave good beets lying about.
      arm_front: { rot: swing(28, 20) },
      arm_back: { rot: [[0, 0]] },
      crate: { rot: swing(6, 2) },
      beet: { sx: [[0, 0]], sy: [[0, 0]] },
    },
  ),
};

export default bietenTrientje;
