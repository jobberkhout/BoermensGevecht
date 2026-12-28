import { bob, swing } from '../../../humanoid.ts';
import { rattle } from '../../../props.ts';
import type { ClipSet, Key } from '../../../types.ts';

/** How far his legs swing, in degrees. Not far. */
const STEP = 15;

/** The lids come all the way down now and then, and take their time. */
const BLINK: Key[] = [[0, 1], [0.62, 1, 'hold'], [0.68, 1.9, 'inOut'], [0.78, 1.9, 'hold'], [0.86, 1, 'inOut'], [1, 1, 'hold']];

/**
 * d'Olle Grieze: the old grey tower got up, put its slippers on and took its
 * stick. It leans on that while it waits, eyes half shut, the pigeon asleep on
 * its shoulder. It shuffles. Then the stick goes up, the bell swings, and it
 * comes down on whoever was in a hurry.
 */
const olleGrieze: ClipSet = {
  idle: {
    loop: true,
    seconds: 5,
    tracks: {
      body: { sy: [[0, 1], [0.5, 1.012, 'sineInOut'], [1, 1, 'sineInOut']], rot: [[0, 0], [0.5, 0.8, 'sineInOut'], [1, 0, 'sineInOut']] },
      head: { rot: [[0, 0], [0.62, 3, 'sineInOut'], [0.8, 3, 'hold'], [0.92, 0, 'inOut'], [1, 0, 'hold']] },
      lids: { sy: BLINK },
      brows: { y: [[0, 0], [0.62, 0, 'hold'], [0.68, 2, 'inOut'], [0.78, 2, 'hold'], [0.86, 0, 'inOut'], [1, 0, 'hold']] },
      pupils: { x: [[0, 0], [0.2, 0, 'hold'], [0.27, 3, 'inOut'], [0.45, 3, 'hold'], [0.52, -2, 'inOut'], [0.62, 0, 'inOut'], [1, 0, 'hold']], y: [[0, 1]] },
      beard: { rot: [[0, 0], [0.25, 1.6, 'sineInOut'], [0.75, -1.6, 'sineInOut'], [1, 0, 'sineInOut']] },
      bell: { rot: swing(4) },
      vane: { sx: [[0, 1], [0.7, 1, 'hold'], [0.76, -1, 'inOut'], [0.9, -1, 'hold'], [0.96, 1, 'inOut'], [1, 1, 'hold']] },
      pigeon: { rot: [[0, 0], [0.4, 0, 'hold'], [0.44, 12, 'out'], [0.48, 0, 'in'], [0.52, 12, 'out'], [0.56, 0, 'in'], [1, 0, 'hold']] },
      arm_back: { rot: [[0, 0], [0.5, 2, 'sineInOut'], [1, 0, 'sineInOut']] },
    },
  },

  walk: {
    loop: true,
    stride: 58,
    tracks: {
      walker: { y: bob(1.6), rot: swing(1.4, 0, 0.1) },
      leg_front: { rot: swing(-STEP) },
      leg_back: { rot: swing(STEP) },
      body: { rot: bob(1, 2) },
      head: { rot: swing(1.6, 0, 0.2) },
      lids: { sy: [[0, 1]] },
      beard: { rot: swing(4, 0, 0.3) },
      bell: { rot: swing(16, 0, 0.2) },
      pigeon: { y: bob(-2) },
      vane: { rot: swing(4, 0, 0.3) },
      arm_back: { rot: swing(-6) },
      // The stick goes ahead with every other step.
      arm_front: { rot: swing(6, 0) },
      cane: { rot: swing(9, 0) },
    },
  },

  attack: {
    loop: false,
    markers: { hit: 0.46 },
    tracks: {
      walker: { x: [[0, 0], [0.3, -6, 'out'], [0.46, 8, 'in'], [0.7, 4, 'out'], [1, 0, 'inOut']], y: [[0, 0], [0.46, 0, 'hold'], [0.52, 3, 'out'], [0.64, 0, 'inOut'], [1, 0, 'hold']] },
      body: { rot: [[0, 0], [0.3, -7, 'out'], [0.46, 10, 'in'], [0.7, 5, 'out'], [1, 0, 'inOut']] },
      head: { rot: [[0, 0], [0.3, -5, 'out'], [0.46, 8, 'in'], [0.7, 2, 'out'], [1, 0, 'inOut']] },
      arm_front: { rot: [[0, 0], [0.3, -104, 'out'], [0.46, -14, 'in'], [0.7, -10, 'out'], [1, 0, 'inOut']] },
      cane: { rot: [[0, 0], [0.3, 60, 'out'], [0.46, -66, 'in'], [0.7, -40, 'out'], [1, 0, 'inOut']] },
      arm_back: { rot: [[0, 0], [0.3, 16, 'out'], [0.46, -20, 'in'], [1, 0, 'inOut']] },
      leg_front: { rot: [[0, 0], [0.3, 4, 'out'], [0.46, -12, 'in'], [1, 0, 'inOut']] },
      leg_back: { rot: [[0, 0], [0.3, -4, 'out'], [0.46, 10, 'in'], [1, 0, 'inOut']] },
      // For once the eyes are wide open.
      lids: { sy: [[0, 1], [0.24, 0.3, 'out'], [0.6, 0.3, 'hold'], [0.9, 1, 'inOut'], [1, 1, 'hold']] },
      brows: { y: [[0, 0], [0.24, -5, 'out'], [0.6, -5, 'hold'], [0.9, 0, 'inOut'], [1, 0, 'hold']] },
      pupils: { x: [[0, 0], [0.3, 2, 'out'], [0.7, 3, 'hold'], [1, 0, 'inOut']], y: [[0, 0], [0.46, 3, 'in'], [0.7, 3, 'hold'], [1, 0, 'inOut']] },
      beard: { rot: [[0, 0], [0.3, -9, 'out'], [0.5, 14, 'in'], [0.72, -4, 'inOut'], [1, 0, 'inOut']] },
      bell: { rot: [[0, 0], [0.3, -30, 'out'], [0.48, 42, 'in'], [0.64, -32, 'inOut'], [0.8, 18, 'inOut'], [1, 0, 'inOut']] },
      pigeon: { y: [[0, 0], [0.42, 0, 'hold'], [0.54, -14, 'out'], [0.76, 0, 'in'], [1, 0, 'hold']], rot: [[0, 0], [0.42, 0, 'hold'], [0.54, -20, 'out'], [0.76, 0, 'in'], [1, 0, 'hold']] },
      vane: { sx: [[0, 1], [0.3, -1, 'inOut'], [0.5, 1, 'inOut'], [0.7, -1, 'inOut'], [0.9, 1, 'inOut'], [1, 1, 'hold']] },
    },
  },

  // Bombardments, sieges, fire. This is nothing.
  hit: {
    loop: false,
    seconds: 0.34,
    tracks: {
      body: { rot: [[0, 0], [0.25, -1.4, 'out'], [0.6, 0.6, 'inOut'], [1, 0, 'inOut']] },
      bell: { rot: rattle(26, 4) },
      beard: { rot: rattle(5, 3) },
      lids: { sy: [[0, 1], [0.3, 1.5, 'out'], [1, 1, 'inOut']] },
      brows: { y: [[0, 0], [0.3, 2, 'out'], [1, 0, 'inOut']] },
    },
  },

  die: {
    loop: true,
    stride: 56,
    tracks: {
      walker: { y: bob(2.4) },
      leg_front: { rot: swing(-STEP * 0.9) },
      leg_back: { rot: swing(STEP * 0.9) },
      body: { rot: bob(1.4, 7) },
      head: { rot: bob(1.6, 7) },
      lids: { sy: [[0, 1.5]] },
      brows: { y: [[0, 2]] },
      pupils: { y: [[0, 3]] },
      beard: { rot: swing(5, -8, 0.3) },
      bell: { rot: swing(20, 0, 0.2) },
      pigeon: { y: bob(-3) },
      arm_back: { rot: swing(-8, -12) },
      arm_front: { rot: swing(7, 8) },
      cane: { rot: swing(11, -12) },
    },
  },
};

export default olleGrieze;
