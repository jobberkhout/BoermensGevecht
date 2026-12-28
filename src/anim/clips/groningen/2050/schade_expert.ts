import { flinch, idle, slinkOff, swing, walk } from '../../../humanoid.ts';
import type { ClipSet, Key } from '../../../types.ts';

/** The file leaves his hand at the throw; by the end he has opened the next one. */
const GONE_THEN_BACK: Key[] = [[0, 1], [0.45, 1, 'hold'], [0.46, 0, 'hold'], [0.82, 0, 'hold'], [0.95, 1, 'backOut'], [1, 1, 'hold']];

/**
 * De Schade-expert: follows a crack up and down with his glass, sees nothing,
 * and gives the file back at speed. When he is hit he examines that too.
 */
const schadeExpert: ClipSet = {
  idle: idle(
    { seconds: 3.6, breathe: 0.02, armSway: 0 },
    {
      // Up along the crack, down along the crack. No crack.
      head: { rot: [[0, 0], [0.25, -12, 'inOut'], [0.55, 12, 'inOut'], [0.72, 0, 'inOut'], [0.78, 5, 'inOut'], [0.82, -5, 'inOut'], [0.86, 5, 'inOut'], [0.92, 0, 'inOut'], [1, 0, 'hold']] },
      arm_back: { rot: [[0, 0], [0.25, -10, 'inOut'], [0.55, 11, 'inOut'], [0.72, 0, 'inOut'], [1, 0, 'hold']] },
      arm_front: { rot: [[0, 0], [0.5, 3, 'sineInOut'], [1, 0, 'sineInOut']] },
    },
  ),

  walk: walk(
    { stride: 40, legSwing: 21, legLen: 38, armSwing: 0, lean: 8, sway: 1, headNod: 1 },
    { arm_front: { rot: swing(7, 0) }, arm_back: { rot: swing(-2, 0) } },
  ),

  attack: {
    loop: false,
    markers: { hit: 0.45 },
    tracks: {
      hips: { x: [[0, 0], [0.28, -4, 'out'], [0.45, 6, 'in'], [1, 0, 'inOut']] },
      torso: { rot: [[0, 0], [0.28, -13, 'out'], [0.45, 16, 'in'], [0.68, 5, 'out'], [1, 0, 'inOut']] },
      head: { rot: [[0, 0], [0.28, 7, 'out'], [0.45, -10, 'in'], [1, 0, 'inOut']] },
      arm_front: { rot: [[0, 0], [0.28, 58, 'out'], [0.45, -62, 'in'], [0.62, -72, 'out'], [0.84, 10, 'inOut'], [1, 0, 'inOut']] },
      file: { sx: GONE_THEN_BACK, sy: GONE_THEN_BACK, rot: [[0, 0], [0.28, -30, 'out'], [0.45, 40, 'in'], [0.46, 0, 'hold'], [1, 0, 'hold']] },
      arm_back: { rot: [[0, 0], [0.28, 16, 'out'], [0.45, 34, 'in'], [0.7, 20, 'inOut'], [1, 0, 'inOut']] },
      leg_front: { rot: [[0, 0], [0.28, -8, 'out'], [0.45, -15, 'in'], [1, 0, 'inOut']] },
      leg_back: { rot: [[0, 0], [0.28, 4, 'out'], [0.45, 13, 'in'], [1, 0, 'inOut']] },
    },
  },

  hit: flinch({
    arm_front: { rot: [[0, 0], [0.3, -20, 'out'], [1, 0, 'inOut']] },
    arm_back: { rot: [[0, 0], [0.3, 8, 'out'], [1, 0, 'inOut']] },
  }),

  die: slinkOff(
    { legLen: 38, stride: 62 },
    {
      // Away from here, the file over his head.
      arm_front: { rot: swing(6, -118) },
      arm_back: { rot: swing(-10, 40) },
      file: { rot: [[0, 116]] },
      head: { rot: swing(3, 12) },
    },
  ),
};

export default schadeExpert;
