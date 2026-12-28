import { bob, slinkOff, swing, walk } from '../../../humanoid.ts';
import { rattle } from '../../../props.ts';
import type { ClipSet, Key } from '../../../types.ts';

const STILL: Key[] = [[0, 0]];

/**
 * Automatiek-Annie: behind her own wall of snack hatches. She peers round it
 * to see who is there, gives it a pat, and shoves with her hip. What hits the
 * wall rattles the hatches. Beaten, she wheels it home at a run: the takings
 * are still in there.
 */
const automatiekAnnie: ClipSet = {
  idle: {
    loop: true,
    seconds: 3.4,
    tracks: {
      torso: { sy: [[0, 1], [0.5, 1.02, 'sineInOut'], [1, 1, 'sineInOut']] },
      head: { rot: [[0, 0], [0.2, -7, 'inOut'], [0.44, -7, 'hold'], [0.56, 4, 'inOut'], [0.72, 0, 'inOut'], [1, 0, 'hold']], y: [[0, 0], [0.5, -1.4, 'sineInOut'], [1, 0, 'sineInOut']] },
      // A pat: that is my wall.
      arm_front: { rot: [[0, 0], [0.62, 0, 'hold'], [0.67, 18, 'out'], [0.72, -4, 'in'], [0.77, 14, 'out'], [0.82, 0, 'in'], [1, 0, 'hold']] },
      wall: { rot: [[0, 0], [0.72, 0, 'hold'], [0.75, 0.8, 'out'], [0.8, 0, 'in'], [0.84, 0.8, 'out'], [0.9, 0, 'in'], [1, 0, 'hold']] },
    },
  },

  walk: walk(
    { stride: 44, legSwing: 22, legLen: 38, armSwing: 0, lean: 7, sway: 1, headNod: 1.5 },
    { arm_front: { rot: STILL }, arm_back: { rot: STILL }, wall: { rot: bob(1, 0) } },
  ),

  attack: {
    loop: false,
    markers: { hit: 0.4 },
    tracks: {
      hips: { x: [[0, 0], [0.24, -4, 'out'], [0.4, 9, 'in'], [1, 0, 'inOut']] },
      torso: { rot: [[0, 0], [0.24, -6, 'out'], [0.4, 10, 'in'], [0.66, 4, 'out'], [1, 0, 'inOut']] },
      head: { rot: [[0, 0], [0.24, 4, 'out'], [0.4, -8, 'in'], [1, 0, 'inOut']] },
      wall: { rot: [[0, 0], [0.24, -7, 'out'], [0.4, 5, 'in'], [0.66, 0, 'out'], [1, 0, 'inOut']] },
      arm_front: { rot: [[0, 0], [0.24, 10, 'out'], [0.4, -14, 'in'], [1, 0, 'inOut']] },
      arm_back: { rot: STILL },
      leg_front: { rot: [[0, 0], [0.24, 6, 'out'], [0.4, -14, 'in'], [1, 0, 'inOut']] },
      leg_back: { rot: [[0, 0], [0.24, -4, 'out'], [0.4, 14, 'in'], [1, 0, 'inOut']] },
    },
  },

  hit: { loop: false, seconds: 0.3, tracks: { wall: { x: rattle(3, 5), rot: rattle(2, 5) } } },

  die: slinkOff(
    { legLen: 38, stride: 56 },
    {
      wall: { rot: bob(3, 12), x: [[0, 2]] },
      arm_front: { rot: swing(4, -10) },
      arm_back: { rot: swing(-4, -4) },
      torso: { rot: bob(2, 12) },
    },
  ),
};

export default automatiekAnnie;
