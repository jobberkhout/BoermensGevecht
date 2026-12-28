import { bob, swing } from '../../../humanoid.ts';
import { rattle } from '../../../props.ts';
import type { ClipSet, Key, Track } from '../../../types.ts';
import { limpHome, roll, shove, type RollStyle } from '../../../vehicle.ts';

const WHEELS: RollStyle = {
  bigWheel: 13,
  wheels: { wheel_back: 13, wheel_b: 13, wheel_c: 13, wheel_front: 13 },
};

/** The springs are 15 pixels tall at rest. When the farm goes up by `y`, they stretch along. */
const HEIGHT = 15;
const onSprings = (y: readonly Key[], rot?: readonly Key[]): Record<string, Track> => ({
  body: rot ? { y, rot } : { y },
  springs: { sy: y.map((k): Key => [k[0], (HEIGHT - k[1]) / HEIGHT, k[2]]) },
});

const SWAY: Key[] = [[0, 0], [0.25, 0.9, 'sineInOut'], [0.75, -0.9, 'sineInOut'], [1, 0, 'sineInOut']];

/**
 * De Versterkte Boerderij: hums up and down on its springs, the chimney a beat
 * behind, and grandmother at the window keeps her cup perfectly level. It
 * attacks by sinking back on its springs and letting go.
 */
const stutboerderij: ClipSet = {
  idle: {
    loop: true,
    seconds: 2.6,
    tracks: {
      ...onSprings([[0, 0], [0.25, -3, 'sineInOut'], [0.5, 0, 'sineInOut'], [0.75, -3, 'sineInOut'], [1, 0, 'sineInOut']], SWAY),
      // Hers is the only thing here that stands still.
      oma: { y: [[0, 0], [0.25, 2.4, 'sineInOut'], [0.5, 0, 'sineInOut'], [0.75, 2.4, 'sineInOut'], [1, 0, 'sineInOut']] },
      chimney: { rot: swing(-5, 3), y: [[0, 0], [0.4, -2, 'sineInOut'], [0.6, 0, 'sineInOut'], [1, 0, 'hold']] },
    },
  },

  walk: roll(WHEELS, {
    ...onSprings([[0, 0], [0.25, -4, 'sineInOut'], [0.5, 1, 'sineInOut'], [0.75, -4, 'sineInOut'], [1, 0, 'sineInOut']], SWAY),
    oma: { y: [[0, 0], [0.25, 3, 'sineInOut'], [0.5, -1, 'sineInOut'], [0.75, 3, 'sineInOut'], [1, 0, 'sineInOut']] },
    chimney: { rot: swing(-8, 3) },
  }),

  attack: {
    loop: false,
    markers: { hit: 0.4 },
    tracks: {
      ...shove([[0, 0], [0.24, -13, 'out'], [0.4, 18, 'in'], [0.64, 6, 'out'], [1, 0, 'inOut']], WHEELS),
      ...onSprings(
        [[0, 0], [0.24, 7, 'out'], [0.4, -8, 'in'], [0.56, 4, 'out'], [0.74, -2, 'inOut'], [1, 0, 'inOut']],
        [[0, 0], [0.24, -3.4, 'out'], [0.4, 4.4, 'in'], [0.58, -2, 'out'], [0.76, 1, 'inOut'], [1, 0, 'inOut']],
      ),
      oma: { rot: [[0, 0], [0.24, 5, 'out'], [0.4, -7, 'in'], [0.6, 2, 'out'], [1, 0, 'inOut']] },
      chimney: { rot: [[0, 0], [0.24, -14, 'out'], [0.42, 24, 'in'], [0.6, -8, 'out'], [0.8, 3, 'inOut'], [1, 0, 'inOut']], y: [[0, 0], [0.4, 0, 'hold'], [0.5, -9, 'out'], [0.62, 0, 'in'], [1, 0, 'hold']] },
    },
  },

  hit: {
    loop: false,
    seconds: 0.34,
    tracks: {
      ...onSprings([[0, 0], [0.25, 4, 'out'], [0.55, -3, 'inOut'], [1, 0, 'inOut']], rattle(2.4, 4)),
      chimney: { rot: rattle(14, 4) },
    },
  },

  die: limpHome(WHEELS, {
    ...onSprings([[0, 2], [0.5, -5, 'sineInOut'], [1, 2, 'sineInOut']], [[0, -3], [0.5, 4, 'sineInOut'], [1, -3, 'sineInOut']]),
    oma: { y: bob(1.6) },
    chimney: { rot: swing(16, 14) },
  }),
};

export default stutboerderij;
