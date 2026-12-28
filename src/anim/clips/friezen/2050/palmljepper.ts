import { idle, swing } from '../../../humanoid.ts';
import type { Clip, ClipSet, Key, Track } from '../../../types.ts';
import fierljepper from '../1975/fierljepper.ts';

const STILL: Key[] = [[0, 0]];

/** The same clip, with tracks of his own on top. */
const and = (clip: Clip, extra: Record<string, Track>): Clip => ({ ...clip, tracks: { ...clip.tracks, ...extra } });

/**
 * De Palmljepper is De Fierljepper, seventy-five years and thirty degrees on:
 * the same sport, the same leap, the same landing. He moves as his grandfather
 * did, with a palm trunk for a pole and a swim ring that wobbles along. Only
 * waiting is different: he no longer shivers, he fans himself.
 */
const palmljepper: ClipSet = {
  idle: idle(
    { seconds: 3, breathe: 0.035, armSway: 0 },
    {
      // Too hot. The free hand comes up and fans his face, then drops again.
      arm_back: { rot: [[0, 0], [0.3, 0, 'hold'], [0.4, -128, 'inOut'], [0.46, -112, 'inOut'], [0.52, -130, 'inOut'], [0.58, -112, 'inOut'], [0.64, -130, 'inOut'], [0.7, -112, 'inOut'], [0.82, 0, 'inOut'], [1, 0]] },
      arm_front: { rot: STILL },
      pole: { rot: [[0, 0], [0.5, -3, 'sineInOut'], [1, 0, 'sineInOut']] },
      head: { rot: [[0, 0], [0.35, 0, 'hold'], [0.46, -8, 'inOut'], [0.7, -8, 'hold'], [0.82, 0, 'inOut'], [1, 0]] },
      ring: { rot: swing(1.5) },
      scarf: { rot: swing(4) },
    },
  ),
  walk: and(fierljepper.walk, { ring: { rot: swing(5), y: swing(1.5), rate: 2 } }),
  attack: and(fierljepper.attack, { ring: { rot: [[0, 0], [0.28, 6, 'out'], [0.45, -9, 'in'], [0.7, 4, 'out'], [1, 0, 'inOut']] } }),
  hit: and(fierljepper.hit, { ring: { rot: [[0, 0], [0.3, 12, 'out'], [1, 0, 'inOut']] } }),
  die: and(fierljepper.die, { ring: { rot: swing(6, 4), rate: 2 } }),
  vault: and(fierljepper.vault!, {
    // The ring stays with him, more or less, and takes the landing.
    ring: { rot: [[0, 0], [0.3, -14, 'out'], [0.6, 16, 'inOut'], [0.85, -10, 'inOut'], [1, 0, 'out']], sy: [[0, 1], [0.9, 1, 'hold'], [0.96, 0.7, 'out'], [1, 1, 'out']] },
  }),
  dazed: and(fierljepper.dazed!, { ring: { rot: swing(3), y: [[0, -4], [0.5, -6, 'sineInOut'], [1, -4, 'sineInOut']] } }),
};

export default palmljepper;
