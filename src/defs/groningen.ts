import { EIERBAL, KLEI, PEERD, SPECIAL, STUT, type Temper } from './balance.ts';
import { makeEra } from './make.ts';
import type { FactionDef } from './types.ts';

/**
 * Grunnen: oersterk, geen haast. The owner, 28 December 2026: "We had the idea
 * to make the units very high HP and slow". The exact twist is mine.
 * The light unit pauses a little longer than the rest, so that a street full of Reints loses to heavy units with throwers.
 *
 * Also the owner's: the slogan as a special of today, and an earthquake that
 * hurts its own side too. The other rules are mine (docs/factions.md, section
 * 9): Rooier Reint's clay, 't Peerd that gets up again, the student's eierbal
 * and Stut-Stiena's prop. They live in sim/grunnen.ts, except 't Peerd, which
 * has the extra life of VR-Vik (sim/lights.ts). All three specials are of kinds
 * of their own: stench, ceiling and quake.
 */
const TEMPER: Temper = {
  light: { hp: 130, speed: 70, recover: 125 },
  ranged: { hp: 130, speed: 70, recover: 120 },
  heavy: { hp: 130, speed: 70, recover: 120 },
  shield: { hp: 130, speed: 70 },
};

/** Grunnen: from the beet fields to shaky ground. Display names live in ui/factions/groningen.ts. */
export const groningen: FactionDef = {
  id: 'groningen',
  flagRig: 'flags/groningen',
  backdropRig: 'groningen/backdrop',
  voice: 'country',
  colors: { main: '#c8323c', dark: '#8c1f28', light: '#f8e3e2' },
  temper: TEMPER,
  eras: [
    // Bieten: clay up to the knees.
    makeEra('gr', 'groningen', {
      key: '1975',
      year: 1975,
      light: 'rooier_reint',
      ranged: 'bieten_trientje',
      rangedShot: { rig: 'shot_suikerbiet', arc: 65, spin: 1.8, splash: '#f1e9d2' },
      heavy: 'peerd',
      shield: 'karton_klaas',
      turret: 'turret_kovvie',
      turretShot: { rig: 'shot_koek', arc: 50, spin: 2, splash: '#9a6236' },
      special: { kind: 'stench', ticks: SPECIAL.bietenlucht.ticks, dmgPercent: SPECIAL.bietenlucht.dmgPercent, rig: 'special_bietenlucht' },
      perks: { light: { clay: { ...KLEI } }, heavy: { respawn: { ...PEERD } } },
    }, TEMPER),
    // Stad: students, bikes and eierballen.
    makeEra('gr', 'groningen', {
      key: '2025',
      year: 2025,
      light: 'eeuwige_student',
      ranged: 'eierbal_ellen',
      rangedShot: { rig: 'shot_eierbal', arc: 70, spin: 1.5, splash: '#ffcf4a' },
      heavy: 'vierkant_groen',
      shield: 'automatiek_annie',
      turret: 'turret_eierbalmachine',
      turretShot: { rig: 'shot_ei', arc: 45, spin: 2.5, splash: '#fffdf5' },
      special: { kind: 'ceiling', ticks: SPECIAL.nietsBoven.ticks, rig: 'special_niets_boven' },
      perks: { light: { snack: { ...EIERBAL } } },
    }, TEMPER),
    // The ground: everything stands on springs.
    makeEra('gr', 'groningen', {
      key: '2050',
      year: 2050,
      light: 'stut_stiena',
      ranged: 'schade_expert',
      rangedShot: { rig: 'shot_dossier', arc: 55, spin: 1.2, splash: '#f3e3b5' },
      heavy: 'stutboerderij',
      super: 'olle_grieze',
      turret: 'turret_schadeloket',
      turretShot: { rig: 'shot_stempel', arc: 45, spin: 2.5, splash: '#e0493b' },
      special: { kind: 'quake', ticks: SPECIAL.beving.ticks, dmg: SPECIAL.beving.dmg, baseDmg: SPECIAL.beving.baseDmg, quietTicks: SPECIAL.beving.quietTicks, rig: 'special_beving' },
      perks: { light: { prop: { ...STUT } } },
    }, TEMPER),
  ],
};
