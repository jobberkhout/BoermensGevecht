import { bob, swing } from '../../../humanoid.ts';
import type { Clip, ClipSet, Key, Track } from '../../../types.ts';

/** How far the legs swing, in degrees. */
const STEP = 17;
/** A quarter of a wheel's radius of 18 in a full turn: the cart rolls 113 pixels per turn, the horse steps 113 per two cycles. */
const TURN: Key[] = [[0, 0], [1, 360, 'linear']];
const WHEELS: Record<string, Track> = { wheel_back: { rot: TURN }, wheel_front: { rot: TURN } };

/** The halo floats, a little behind everything else. */
const HOVER: Key[] = [[0, 0], [0.5, -2.4, 'sineInOut'], [1, 0, 'sineInOut']];

/** The horse walks in diagonal pairs, two cycles to a turn of the wheels. */
const gait = (step: number, drop: number): Record<string, Track> => ({
  leg_front: { rot: swing(-step), rate: 2 },
  leg_back_far: { rot: swing(-step), rate: 2 },
  leg_back: { rot: swing(step), rate: 2 },
  leg_front_far: { rot: swing(step), rate: 2 },
  horse: { y: bob(drop), rate: 2 },
});

/** The cart is dragged `x` pixels, and its wheels turn with it. */
const drag = (x: readonly Key[]): Record<string, Track> => ({
  chassis: { x },
  wheel_back: { rot: x.map((k): Key => [k[0], (k[1] / 18) * (180 / Math.PI), k[2]]) },
  wheel_front: { rot: x.map((k): Key => [k[0], (k[1] / 18) * (180 / Math.PI), k[2]]) },
});

const walk: Clip = {
  loop: true,
  stride: 2 * Math.PI * 18,
  tracks: {
    ...WHEELS,
    ...gait(STEP, 2),
    neck: { rot: bob(3, 0), rate: 2 },
    body: { y: bob(-1.2), rot: [[0, 0], [0.25, 0.6, 'sineInOut'], [0.75, -0.6, 'sineInOut'], [1, 0, 'sineInOut']] },
    loeks: { rot: bob(2.4, 0) },
    halo: { y: HOVER, rot: swing(5, 0, 0.2) },
  },
};

/**
 * 't Peerd van Ome Loeks. It stands there asleep, or worse, with its halo
 * floating over it; now and then it blinks awake with a jerk. It plods, it
 * does not trot. To attack it rears up a little, which costs it everything it
 * has, and comes down with both front hooves.
 */
const peerd: ClipSet = {
  idle: {
    loop: true,
    seconds: 4.2,
    tracks: {
      horse: { sy: [[0, 1], [0.5, 1.015, 'sineInOut'], [1, 1, 'sineInOut']] },
      // The head sinks and sinks, and jerks up again.
      neck: { rot: [[0, 0], [0.6, 15, 'sineInOut'], [0.66, 15, 'hold'], [0.7, -5, 'out'], [0.8, 0, 'inOut'], [1, 0, 'hold']] },
      loeks: { rot: [[0, 0], [0.3, 2, 'sineInOut'], [0.6, 0, 'sineInOut'], [0.7, -4, 'out'], [0.82, 0, 'inOut'], [1, 0, 'hold']] },
      halo: { y: HOVER, rate: 2 },
    },
  },

  walk,

  attack: {
    loop: false,
    markers: { hit: 0.42 },
    tracks: {
      ...drag([[0, 0], [0.24, -8, 'out'], [0.42, 12, 'in'], [0.66, 5, 'out'], [1, 0, 'inOut']]),
      horse: { rot: [[0, 0], [0.26, -15, 'out'], [0.42, 4, 'in'], [0.6, -1, 'out'], [1, 0, 'inOut']], y: [[0, 0], [0.26, -7, 'out'], [0.42, 0, 'in'], [1, 0, 'hold']] },
      neck: { rot: [[0, 0], [0.26, -10, 'out'], [0.42, 16, 'in'], [0.7, 4, 'out'], [1, 0, 'inOut']] },
      leg_front: { rot: [[0, 0], [0.26, -62, 'out'], [0.42, -12, 'in'], [1, 0, 'inOut']] },
      leg_front_far: { rot: [[0, 0], [0.26, -48, 'out'], [0.42, -4, 'in'], [1, 0, 'inOut']] },
      leg_back: { rot: [[0, 0], [0.26, 15, 'out'], [0.42, 4, 'in'], [1, 0, 'inOut']] },
      leg_back_far: { rot: [[0, 0], [0.26, 15, 'out'], [0.42, -2, 'in'], [1, 0, 'inOut']] },
      body: { rot: [[0, 0], [0.26, 3, 'out'], [0.42, -2, 'in'], [1, 0, 'inOut']] },
      loeks: { rot: [[0, 0], [0.26, -14, 'out'], [0.42, 12, 'in'], [0.7, -3, 'out'], [1, 0, 'inOut']] },
      halo: { x: [[0, 0], [0.26, -6, 'out'], [0.5, 5, 'inOut'], [1, 0, 'inOut']], y: [[0, 0], [0.3, 3, 'out'], [0.5, -5, 'out'], [1, 0, 'inOut']] },
    },
  },

  hit: {
    loop: false,
    seconds: 0.3,
    tracks: {
      horse: { x: [[0, 0], [0.25, -5, 'out'], [1, 0, 'inOut']], rot: [[0, 0], [0.25, -2, 'out'], [1, 0, 'inOut']] },
      neck: { rot: [[0, 0], [0.3, -9, 'out'], [1, 0, 'inOut']] },
      body: { rot: [[0, 0], [0.25, -1.4, 'out'], [0.6, 0.8, 'inOut'], [1, 0, 'inOut']] },
      loeks: { rot: [[0, 0], [0.3, -9, 'out'], [1, 0, 'inOut']] },
      halo: { rot: [[0, 0], [0.3, -16, 'out'], [0.6, 8, 'inOut'], [1, 0, 'inOut']] },
    },
  },

  // Head almost on the road, the halo lagging behind. It is not dead. It is dead tired.
  die: {
    loop: true,
    stride: 2 * Math.PI * 18,
    tracks: {
      ...WHEELS,
      ...gait(STEP * 0.8, 2.6),
      neck: { rot: bob(3, 34), rate: 2 },
      body: { y: bob(-1.6) },
      loeks: { rot: bob(3, 12) },
      halo: { y: HOVER, rot: swing(9, 0, 0.2) },
    },
  },
};

export default peerd;
