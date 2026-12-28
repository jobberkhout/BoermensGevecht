import { flinch, idle, slinkOff, swing, walk } from '../../../humanoid.ts';
import type { ClipSet } from '../../../types.ts';

/**
 * Stut-Stiena: never quite stands still, because nothing here does. She rides
 * it out on her spring shoes, bounces along, and swings her prop from the hip
 * at whoever is in the way of the work.
 */
const stutStiena: ClipSet = {
  idle: idle(
    { seconds: 1.8, breathe: 0.03, armSway: 0 },
    {
      hips: { y: [[0, 0], [0.25, -3, 'sineInOut'], [0.5, 0, 'sineInOut'], [0.75, -3, 'sineInOut'], [1, 0, 'sineInOut']] },
      // The boots stay put; the springs give.
      leg_front: { sy: [[0, 1], [0.25, 1.08, 'sineInOut'], [0.5, 1, 'sineInOut'], [0.75, 1.08, 'sineInOut'], [1, 1, 'sineInOut']] },
      leg_back: { sy: [[0, 1], [0.25, 1.08, 'sineInOut'], [0.5, 1, 'sineInOut'], [0.75, 1.08, 'sineInOut'], [1, 1, 'sineInOut']] },
      head: { rot: [[0, 0], [0.25, -2, 'sineInOut'], [0.75, 3, 'sineInOut'], [1, 0, 'sineInOut']] },
      arm_front: { rot: [[0, 0], [0.5, 3, 'sineInOut'], [1, 0, 'sineInOut']] },
      spare: { rot: [[0, 0], [0.5, 2.5, 'sineInOut'], [1, 0, 'sineInOut']] },
    },
  ),

  walk: walk(
    { stride: 46, legSwing: 23, legLen: 38, armSwing: 0, lean: 5, sway: 2, headNod: 2 },
    {
      hips: { y: [[0, 0], [0.12, -6, 'out'], [0.25, 3, 'in'], [0.5, 0, 'out'], [0.62, -6, 'out'], [0.75, 3, 'in'], [1, 0, 'out']] },
      arm_front: { rot: swing(7, 0) },
      arm_back: { rot: swing(-6, 0) },
      spare: { rot: swing(4, 0, 0.2) },
    },
  ),

  attack: {
    loop: false,
    markers: { hit: 0.42 },
    tracks: {
      hips: { x: [[0, 0], [0.26, -6, 'out'], [0.42, 9, 'in'], [1, 0, 'inOut']], y: [[0, 0], [0.26, 3, 'out'], [0.42, -3, 'in'], [0.6, 0, 'out'], [1, 0, 'hold']] },
      torso: { rot: [[0, 0], [0.26, -15, 'out'], [0.42, 20, 'in'], [0.66, 8, 'out'], [1, 0, 'inOut']] },
      head: { rot: [[0, 0], [0.26, 8, 'out'], [0.42, -12, 'in'], [1, 0, 'inOut']] },
      arm_front: { rot: [[0, 0], [0.26, 24, 'out'], [0.42, -46, 'in'], [0.66, -20, 'out'], [1, 0, 'inOut']] },
      stut: { rot: [[0, 0], [0.26, -64, 'out'], [0.42, 92, 'in'], [0.66, 60, 'out'], [1, 0, 'inOut']] },
      arm_back: { rot: [[0, 0], [0.26, 16, 'out'], [0.42, -40, 'in'], [1, 0, 'inOut']] },
      spare: { rot: [[0, 0], [0.26, 6, 'out'], [0.42, -8, 'in'], [1, 0, 'inOut']] },
      leg_front: { rot: [[0, 0], [0.26, 6, 'out'], [0.42, -20, 'in'], [1, 0, 'inOut']] },
      leg_back: { rot: [[0, 0], [0.26, -6, 'out'], [0.42, 16, 'in'], [1, 0, 'inOut']] },
    },
  },

  hit: flinch({
    arm_front: { rot: [[0, 0], [0.3, -12, 'out'], [1, 0, 'inOut']] },
    arm_back: { rot: [[0, 0], [0.3, 10, 'out'], [1, 0, 'inOut']] },
    spare: { rot: [[0, 0], [0.3, 10, 'out'], [1, 0, 'inOut']] },
  }),

  die: slinkOff(
    { legLen: 38, stride: 64 },
    {
      hips: { y: [[0, 0], [0.14, -8, 'out'], [0.25, 6, 'in'], [0.5, 0, 'out'], [0.64, -8, 'out'], [0.75, 6, 'in'], [1, 0, 'out']] },
      arm_front: { rot: swing(12, 14) },
      stut: { rot: swing(6, -86) },
      arm_back: { rot: swing(-20, 10) },
      spare: { rot: swing(8, 0, 0.2) },
    },
  ),
};

export default stutStiena;
