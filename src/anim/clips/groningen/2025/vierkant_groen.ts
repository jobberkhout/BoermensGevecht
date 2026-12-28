import { bob, swing } from '../../../humanoid.ts';
import type { ClipSet, Key, Track } from '../../../types.ts';
import { jolt, limpHome, roll, shove, type RollStyle } from '../../../vehicle.ts';

const WHEELS: RollStyle = {
  bigWheel: 21,
  wheels: { wheel_back: 21, wheel_b: 21, wheel_c: 21, wheel_front: 21 },
  bounce: 1.8,
  rock: 0.8,
};

/** The green light rings out: green, green, green. */
const RING: Record<string, Track> = { glow: { sx: [[0, 0.6], [1, 1.9, 'out']], sy: [[0, 0.6], [1, 1.9, 'out']] } };

/** Pointing: at him, at the light, at him again. */
const ARGUE: Key[] = [[0, 0], [0.12, -14, 'out'], [0.24, 6, 'inOut'], [0.36, -16, 'inOut'], [0.5, 52, 'inOut'], [0.68, 52, 'hold'], [0.8, -8, 'inOut'], [0.9, 4, 'inOut'], [1, 0, 'inOut']];

const pedal = (amp: number): Record<string, Track> => ({
  leg_a: { rot: swing(amp), rate: 2 },
  leg_b: { rot: swing(-amp, 0, 0.3), rate: 2 },
  leg_c: { rot: swing(amp, 0, 0.5), rate: 2 },
});

/**
 * Vierkant Groen: every direction got green at once, and this is what came of
 * it. Two of them pedal one way, she pedals the other, and it moves all the
 * same. Standing still they settle who had right of way. They attack by
 * carrying on.
 */
const vierkantGroen: ClipSet = {
  idle: {
    loop: true,
    seconds: 3.2,
    tracks: {
      ...RING,
      arm_b: { rot: ARGUE },
      rider_b: { rot: [[0, 0], [0.36, -5, 'inOut'], [0.5, 3, 'inOut'], [0.68, 3, 'hold'], [0.8, -4, 'inOut'], [1, 0, 'inOut']] },
      rider_a: { rot: [[0, 0], [0.4, 0, 'hold'], [0.48, 7, 'inOut'], [0.56, -2, 'inOut'], [0.64, 7, 'inOut'], [0.74, 0, 'inOut'], [1, 0, 'hold']] },
      // He looks at his watch, that is to say at the light.
      rider_c: { rot: [[0, 0], [0.7, 0, 'hold'], [0.78, -7, 'inOut'], [0.9, -7, 'hold'], [1, 0, 'inOut']] },
      body: { y: [[0, 0], [0.5, -0.8, 'sineInOut'], [1, 0, 'sineInOut']] },
    },
  },

  walk: roll(WHEELS, {
    ...pedal(16),
    rider_a: { rot: bob(4, 3), rate: 2 },
    rider_b: { rot: bob(-4, 2), rate: 2 },
    rider_c: { rot: bob(5, 5), rate: 2 },
    arm_b: { rot: swing(9, 0), rate: 2 },
    light: { rot: swing(3, -4), rate: 2 },
    glow: { ...RING.glow, rate: 2 },
  }),

  attack: {
    loop: false,
    markers: { hit: 0.36 },
    tracks: {
      ...shove([[0, 0], [0.22, -14, 'out'], [0.36, 18, 'in'], [0.62, 6, 'out'], [1, 0, 'inOut']], WHEELS),
      body: { rot: [[0, 0], [0.22, -2.4, 'out'], [0.36, 4, 'in'], [0.6, -1, 'out'], [1, 0, 'inOut']] },
      rider_a: { rot: [[0, 0], [0.22, -10, 'out'], [0.36, 16, 'in'], [0.62, 4, 'out'], [1, 0, 'inOut']] },
      rider_b: { rot: [[0, 0], [0.22, -8, 'out'], [0.36, 14, 'in'], [0.62, -4, 'out'], [1, 0, 'inOut']] },
      rider_c: { rot: [[0, 0], [0.22, -12, 'out'], [0.36, 20, 'in'], [0.62, 5, 'out'], [1, 0, 'inOut']] },
      arm_b: { rot: [[0, 0], [0.22, 30, 'out'], [0.36, 70, 'in'], [0.7, 20, 'out'], [1, 0, 'inOut']] },
      light: { rot: [[0, 0], [0.22, -10, 'out'], [0.36, 14, 'in'], [0.6, -5, 'inOut'], [1, 0, 'inOut']] },
      glow: { sx: [[0, 0.6], [0.36, 2.6, 'out'], [0.7, 1, 'inOut'], [1, 0.6, 'inOut']], sy: [[0, 0.6], [0.36, 2.6, 'out'], [0.7, 1, 'inOut'], [1, 0.6, 'inOut']] },
    },
  },

  hit: jolt({
    rider_a: { rot: [[0, 0], [0.3, -10, 'out'], [1, 0, 'inOut']] },
    rider_b: { rot: [[0, 0], [0.3, -8, 'out'], [1, 0, 'inOut']] },
    rider_c: { rot: [[0, 0], [0.3, -12, 'out'], [1, 0, 'inOut']] },
    arm_b: { rot: [[0, 0], [0.3, 40, 'out'], [1, 0, 'inOut']] },
    light: { rot: [[0, 0], [0.3, -14, 'out'], [0.65, 6, 'inOut'], [1, 0, 'inOut']] },
  }),

  // Still arguing on the way home.
  die: limpHome(WHEELS, {
    ...pedal(20),
    rider_a: { rot: bob(5, 12), rate: 2 },
    rider_b: { rot: bob(-6, -4), rate: 2 },
    rider_c: { rot: bob(5, 16), rate: 2 },
    arm_b: { rot: swing(26, 20), rate: 3 },
    light: { rot: swing(9, 14), rate: 2 },
    glow: { sx: [[0, 0]], sy: [[0, 0]] },
  }),
};

export default vierkantGroen;
