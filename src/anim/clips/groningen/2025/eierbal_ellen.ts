import { flinch, idle, slinkOff, swing, walk } from '../../../humanoid.ts';
import type { ClipSet, Key } from '../../../types.ts';

/** The eierbal leaves her hand at the throw; the next one is out of the basket by the end. */
const GONE_THEN_BACK: Key[] = [[0, 1], [0.45, 1, 'hold'], [0.46, 0, 'hold'], [0.8, 0, 'hold'], [0.94, 1, 'backOut'], [1, 1, 'hold']];

/**
 * Eierbal-Ellen: blows on the one in her hand, because it is still glowing
 * inside, shakes the fat out of the basket, and throws underarm-to-overarm in
 * one go, the way you serve forty people at three in the morning.
 */
const eierbalEllen: ClipSet = {
  idle: idle(
    { seconds: 2.8, breathe: 0.03, armSway: 0 },
    {
      arm_front: { rot: [[0, 0], [0.1, 0, 'hold'], [0.2, -30, 'inOut'], [0.42, -30, 'hold'], [0.52, 0, 'inOut'], [1, 0, 'hold']] },
      head: { rot: [[0, 0], [0.12, 0, 'hold'], [0.22, 8, 'inOut'], [0.42, 8, 'hold'], [0.52, 0, 'inOut'], [1, 0, 'hold']], y: [[0, 0], [0.5, -1.2, 'sineInOut'], [1, 0, 'sineInOut']] },
      // Shake, shake.
      arm_back: { rot: [[0, 0], [0.62, 0, 'hold'], [0.67, 9, 'inOut'], [0.72, -4, 'inOut'], [0.77, 9, 'inOut'], [0.84, 0, 'inOut'], [1, 0, 'hold']] },
      basket: { rot: [[0, 0], [0.62, 0, 'hold'], [0.68, -9, 'inOut'], [0.73, 7, 'inOut'], [0.78, -9, 'inOut'], [0.86, 0, 'inOut'], [1, 0, 'hold']] },
    },
  ),

  walk: walk(
    { stride: 42, legSwing: 23, legLen: 38, armSwing: 0, lean: 4, sway: 2.5, headNod: 2 },
    { arm_front: { rot: swing(8, 0) }, arm_back: { rot: swing(-6, 0) }, basket: { rot: swing(6, 0, 0.15) } },
  ),

  attack: {
    loop: false,
    markers: { hit: 0.45 },
    tracks: {
      hips: { x: [[0, 0], [0.28, -5, 'out'], [0.45, 7, 'in'], [1, 0, 'inOut']] },
      torso: { rot: [[0, 0], [0.28, -14, 'out'], [0.45, 17, 'in'], [0.68, 6, 'out'], [1, 0, 'inOut']] },
      head: { rot: [[0, 0], [0.28, 8, 'out'], [0.45, -9, 'in'], [1, 0, 'inOut']] },
      arm_front: { rot: [[0, 0], [0.28, -176, 'out'], [0.45, -34, 'in'], [0.6, 36, 'out'], [0.8, 60, 'inOut'], [1, 0, 'inOut']] },
      ball: { sx: GONE_THEN_BACK, sy: GONE_THEN_BACK },
      arm_back: { rot: [[0, 0], [0.28, -14, 'out'], [0.45, 16, 'in'], [1, 0, 'inOut']] },
      basket: { rot: [[0, 0], [0.28, 12, 'out'], [0.45, -14, 'in'], [0.7, 6, 'out'], [1, 0, 'inOut']] },
      leg_front: { rot: [[0, 0], [0.28, -12, 'out'], [0.45, -17, 'in'], [1, 0, 'inOut']] },
      leg_back: { rot: [[0, 0], [0.28, 6, 'out'], [0.45, 15, 'in'], [1, 0, 'inOut']] },
    },
  },

  hit: flinch({
    arm_front: { rot: [[0, 0], [0.3, -16, 'out'], [1, 0, 'inOut']] },
    arm_back: { rot: [[0, 0], [0.3, 8, 'out'], [1, 0, 'inOut']] },
    basket: { rot: [[0, 0], [0.3, 14, 'out'], [0.65, -6, 'inOut'], [1, 0, 'inOut']] },
  }),

  die: slinkOff(
    { legLen: 38, stride: 60 },
    {
      // Closed. She takes the basket with her.
      arm_front: { rot: swing(30, 16) },
      arm_back: { rot: swing(-10, 0) },
      basket: { rot: swing(10, 0) },
      ball: { sx: [[0, 0]], sy: [[0, 0]] },
    },
  ),
};

export default eierbalEllen;
