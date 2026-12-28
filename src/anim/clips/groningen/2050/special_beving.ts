import { rattle } from '../../../props.ts';
import type { Clip, Key } from '../../../types.ts';

/** A shudder with a few small breaks in it, twice as strong at the start. */
const SHAKE: Key[] = rattle(5, 14);

/** De Beving: the slabs of road clatter against each other and the cup hops on its saucer. Not a drop is lost. */
const beving: { idle: Clip } = {
  idle: {
    loop: true,
    seconds: 1.5,
    tracks: {
      crack: { x: rattle(3, 14) },
      slab_a: { rot: SHAKE, y: [[0, 0], [0.2, -4, 'out'], [0.4, 0, 'in'], [1, 0, 'hold']] },
      slab_b: { rot: rattle(-6, 14), y: [[0, 0], [0.3, -5, 'out'], [0.5, 0, 'in'], [1, 0, 'hold']] },
      cup: { y: [[0, 0], [0.12, -7, 'out'], [0.24, 0, 'in'], [0.34, -4, 'out'], [0.44, 0, 'in'], [1, 0, 'hold']], rot: rattle(8, 8) },
      steam: { sx: [[0, 1], [0.5, -1, 'sineInOut'], [1, 1, 'sineInOut']], y: [[0, 0], [0.5, -3, 'sineInOut'], [1, 0, 'sineInOut']] },
    },
  },
};

export default beving;
