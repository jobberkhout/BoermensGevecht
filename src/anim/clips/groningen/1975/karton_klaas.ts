import { bob, slinkOff, swing, walk } from '../../../humanoid.ts';
import { rattle } from '../../../props.ts';
import type { ClipSet, Key } from '../../../types.ts';

const STILL: Key[] = [[0, 0]];
/** A part that is not there in this clip. */
const GONE = { sx: STILL, sy: STILL };

/**
 * Karton-Klaas: a man in a dust coat behind a hand truck stacked with
 * strawboard. He counts his boxes while he waits, wheels them along tipped
 * back, and shoves with the whole load. What hits the load is the load's
 * problem. Beaten, he leaves with one box over his head.
 */
const kartonKlaas: ClipSet = {
  idle: {
    loop: true,
    seconds: 3.6,
    tracks: {
      torso: { sy: [[0, 1], [0.5, 1.02, 'sineInOut'], [1, 1, 'sineInOut']] },
      // He counts them, from the bottom up, nodding. Four. Still four.
      head: { rot: [[0, 0], [0.12, 9, 'inOut'], [0.24, 5, 'inOut'], [0.36, 0, 'inOut'], [0.48, -6, 'inOut'], [0.66, -6, 'hold'], [0.78, 0, 'inOut'], [1, 0, 'hold']] },
      hat: GONE,
    },
  },

  walk: walk(
    { stride: 44, legSwing: 22, legLen: 38, armSwing: 0, lean: 6, sway: 1, headNod: 1.5 },
    {
      arm_front: { rot: STILL },
      arm_back: { rot: STILL },
      stack: { rot: bob(1.4, -4) },
      hat: GONE,
    },
  ),

  attack: {
    loop: false,
    markers: { hit: 0.4 },
    tracks: {
      hips: { x: [[0, 0], [0.24, -4, 'out'], [0.4, 9, 'in'], [1, 0, 'inOut']] },
      torso: { rot: [[0, 0], [0.24, -6, 'out'], [0.4, 10, 'in'], [0.66, 4, 'out'], [1, 0, 'inOut']] },
      head: { rot: [[0, 0], [0.24, 4, 'out'], [0.4, -8, 'in'], [1, 0, 'inOut']] },
      stack: { rot: [[0, 0], [0.24, -9, 'out'], [0.4, 5, 'in'], [0.66, 0, 'out'], [1, 0, 'inOut']] },
      arm_front: { rot: [[0, 0], [0.24, 12, 'out'], [0.4, -16, 'in'], [1, 0, 'inOut']] },
      arm_back: { rot: STILL },
      leg_front: { rot: [[0, 0], [0.24, 6, 'out'], [0.4, -14, 'in'], [1, 0, 'inOut']] },
      leg_back: { rot: [[0, 0], [0.24, -4, 'out'], [0.4, 14, 'in'], [1, 0, 'inOut']] },
      hat: GONE,
    },
  },

  // The boxes take it. That is what they are for.
  hit: { loop: false, seconds: 0.3, tracks: { stack: { x: rattle(3, 5), rot: rattle(2.4, 5) } } },

  die: slinkOff(
    { legLen: 38, stride: 62 },
    {
      stack: GONE,
      hat: { rot: bob(4, 0) },
      head: { rot: bob(3, 8) },
      arm_front: { rot: swing(30, 10) },
      arm_back: { rot: swing(-30, 60) },
    },
  ),
};

export default kartonKlaas;
