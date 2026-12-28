import { BOUNTY_PERCENT, BURNOUT, LUGGAGE, PRICE_STEP, RELIEF, RIDER, RIDER_STATS, SCATTER, SPECIAL, STATS, TOSS, twisted, type EraKey, type RoleStats, type Temper, type TurretStats, type Twist } from './balance.ts';
import type { EraDef, Role, ShotDef, SpecialDef, TurretDef, UnitDef } from './types.ts';

type Look = Omit<ShotDef, 'speed'>;

/** Combines the shared stats for a role with one faction's art. */
function makeUnit(id: string, role: Role, rig: string, stats: RoleStats, shot?: Look): UnitDef {
  const def: UnitDef = {
    id,
    role,
    rig,
    cost: stats.cost,
    buildTicks: stats.buildTicks,
    hp: stats.hp,
    speed: stats.speed,
    len: stats.len,
    range: stats.range,
    dmg: stats.dmg,
    windup: stats.windup,
    recover: stats.recover,
    bounty: stats.bounty,
    cleave: stats.cleave ?? false,
    sweep: stats.sweep ?? stats.range,
    immune: stats.immune ?? false,
    turretPercent: stats.turretPercent ?? 100,
    drawsFire: stats.drawsFire ?? false,
    dodge: stats.dodge ?? 0,
  };
  if (shot) {
    if (stats.shotSpeed === undefined) throw new Error(`${id}: a shot needs shotSpeed in its role stats`);
    def.shot = { ...shot, speed: stats.shotSpeed };
  }
  return def;
}

/** A rider in the heavy slot: its own numbers, no temperament. See RIDER in defs/balance.ts. */
function makeRider(id: string, rig: string): UnitDef {
  return { ...makeUnit(id, 'heavy', rig, RIDER_STATS), rider: { baseDmg: RIDER.baseDmg } };
}

function makeTurret(id: string, rig: string, stats: TurretStats, shot: Look): TurretDef {
  return {
    id,
    rig,
    cost: stats.cost,
    range: stats.range,
    dmg: stats.dmg,
    cooldown: stats.cooldown,
    shot: { ...shot, speed: stats.shotSpeed },
  };
}

/** What a faction supplies for one era: names of drawings and how its projectiles fly. */
export interface EraLook {
  key: EraKey;
  year: number;
  /** Art file names inside art/<faction>/<era>/. */
  light: string;
  ranged: string;
  /** What the ranged unit throws. Not needed when it poses the enemy instead. */
  rangedShot?: Look;
  /**
   * The ranged unit throws nothing and poses the enemy instead: Influencer-Ivy.
   * This is the drawing of the mark over a posing unit. See POSE in defs/balance.ts.
   */
  rangedPoses?: string;
  heavy: string;
  /** The heavy slot sells a rider instead, with its own numbers: the fatbike. */
  heavyRides?: boolean;
  /**
   * One aboard the heavy tosses this as well as the heavy's own blows, and the
   * heavy has its own price and speed: the beer bikes. See TOSS in defs/balance.ts.
   */
  heavyTosses?: Look;
  /** The fourth unit: the schild in the first two eras, the super unit in the last. */
  shield?: string;
  /**
   * The schild scatters into a group when it falls, and has its own price and
   * speed: Paraplu-Pam. This is the drawing of one of the group, who comes as
   * `<era id>.scattered`. See SCATTER in defs/balance.ts.
   */
  shieldScatters?: string;
  super?: string;
  /**
   * The drawing of whoever a summoning special calls in. It comes as
   * `<era id>.summoned`: a light unit of the era with the faction's temperament,
   * free, and not for sale.
   */
  summoned?: string;
  /** Numbers of its own for whoever is called in, as shares of the shared light unit's, in place of the temperament. */
  summonedStats?: Twist;
  /**
   * Whoever is called in also throws this on its own beat, as well as its blows,
   * the way the beer bikes toss beers: shares of the era's ranged unit's damage
   * and reach, every `every` ticks. De Hologramneef's voice messages.
   */
  summonedTosses?: { shot: Look } & TossShare;
  /** The light unit throws this over everyone at the nearest enemy thrower, on top of its blows: De Gastvrouw's slipper. */
  lightTosses?: { shot: Look } & TossShare;
  /** What happens when the light unit is beaten: it burns out, it leaves its luggage, or the next shift takes over (as `<era id>.relief`, with the same drawing). */
  lightLeaves?: 'burnout' | 'luggage' | 'relief';
  turret: string;
  turretShot: Look;
  special: SpecialKind;
  /**
   * Rules of their own for some of its units, on top of their role: the pole
   * vaulter, the skater who cannot brake, sticky throws, soup, a padel player
   * who returns throws, bouncing beets, a big drum, a banana peel, a box that
   * drops the beat, the key of the city, Rotterdam's sparks, tempo, sauce,
   * havengeld and the crane's lift, and a unit that shrugs specials off. Their
   * numbers are in defs/balance.ts. The fourth slot is the super unit in 2050.
   * A drawing a rule names (the peel, the key) is a file name in the era's folder.
   */
  perks?: Partial<Record<'light' | 'ranged' | 'heavy' | 'shield', Perk>>;
}

/** What a unit can do that its role does not, see UnitDef; and, for one that is worth more for it, its price as a share of the usual one. */
export type Perk = Pick<
  UnitDef,
  | 'vault' | 'charge' | 'sticky' | 'soup' | 'returns' | 'bounce' | 'regrows' | 'feeds' | 'drum' | 'peel' | 'party' | 'keys' | 'sparks' | 'tempo' | 'sauce' | 'earns' | 'lift'
  | 'squat' | 'respawn' | 'giant' | 'mud' | 'promote' | 'hold' | 'haircut' | 'crowd' | 'timeslot' | 'shoulder' | 'clay' | 'snack' | 'prop'
> & {
  /** It shrugs enemy specials off, as super units do: De Poetsrobot. */
  immune?: true;
  costPercent?: number;
  /** The share of a turret's shot it takes, for a super unit that does not shrug turrets off: De Reuzenprins. */
  turretPercent?: number;
};

/** A throw on top of a unit's own blows, as shares of the era's ranged unit's damage and reach. */
export interface TossShare {
  dmgPercent: number;
  rangePercent: number;
  every: number;
}

/** What a unit throws on its own beat, from the faction's ranged unit of the era: the beer bikes, De Hologramneef. */
function tossFrom(thrower: RoleStats, shot: Look, share: TossShare): NonNullable<UnitDef['toss']> {
  return {
    dmg: Math.round((thrower.dmg * share.dmgPercent) / 100),
    range: Math.round((thrower.range * share.rangePercent) / 100),
    every: share.every,
    shot: { ...shot, speed: thrower.shotSpeed! },
  };
}

/** A special without the bookkeeping fields, which makeEra fills in. */
export type SpecialKind = SpecialDef extends infer S ? (S extends unknown ? Omit<S, 'id' | 'cooldown' | 'firstReady'> : never) : never;

/**
 * Builds one era for one faction: the shared numbers for that era with the
 * faction's temperament on them, and this faction's drawings. `prefix` is the
 * short id ('hm', 'ah'), `folder` the art folder.
 */
export function makeEra(prefix: string, folder: string, look: EraLook, temper: Temper = {}): EraDef {
  const stats = STATS[look.key];
  const id = `${prefix}.${look.key}`;
  const art = (name: string): string => `${folder}/${look.key}/${name}`;
  const withArt = (shot: Look): Look => ({ ...shot, rig: art(shot.rig) });
  const special = {
    ...look.special,
    ...(look.special.rig ? { rig: art(look.special.rig) } : {}),
    id: `${id}.special`,
    cooldown: SPECIAL.cooldown,
    firstReady: SPECIAL.firstReady,
  } as SpecialDef;
  const extras: UnitDef[] = [];
  /** A unit that is not trained: free, not for sale, and nobody is paid for beating it. */
  const extra = (extraId: string, name: string, numbers: RoleStats): UnitDef => ({
    ...makeUnit(extraId, 'light', art(name), { ...numbers, cost: 0, buildTicks: 0, bounty: 0 }),
    summoned: true,
  });

  let ranged: UnitDef;
  if (look.rangedPoses) {
    ranged = { ...makeUnit(`${id}.ranged`, 'ranged', art(look.ranged), twisted(stats.ranged, temper.ranged)), poser: { rig: art(look.rangedPoses) } };
  } else {
    if (!look.rangedShot) throw new Error(`${id}: the ranged unit needs something to throw, or to pose the enemy`);
    ranged = makeUnit(`${id}.ranged`, 'ranged', art(look.ranged), twisted(stats.ranged, temper.ranged), withArt(look.rangedShot));
  }
  // Whoever tosses something on top of its blows throws a share of what the ranged unit throws.
  const thrower = twisted(stats.ranged, temper.ranged);
  let heavy: UnitDef;
  if (look.heavyRides) {
    heavy = makeRider(`${id}.heavy`, art(look.heavy));
  } else if (look.heavyTosses) {
    const own = twisted(stats.heavy, { ...temper.heavy, cost: TOSS.costPercent, speed: TOSS.speedPercent });
    heavy = { ...makeUnit(`${id}.heavy`, 'heavy', art(look.heavy), own), toss: tossFrom(thrower, withArt(look.heavyTosses), TOSS) };
  } else {
    heavy = makeUnit(`${id}.heavy`, 'heavy', art(look.heavy), twisted(stats.heavy, temper.heavy));
  }
  const light = makeUnit(`${id}.light`, 'light', art(look.light), twisted(stats.light, temper.light));
  if (look.lightTosses) light.toss = { ...tossFrom(thrower, withArt(look.lightTosses.shot), look.lightTosses), atThrowers: true };
  if (look.lightLeaves === 'burnout') light.farewell = { reach: BURNOUT.reach, dmg: Math.round((light.dmg * BURNOUT.dmgPercent) / 100), dazeTicks: 0 };
  if (look.lightLeaves === 'luggage') light.farewell = { reach: LUGGAGE.reach, dmg: 0, dazeTicks: LUGGAGE.dazeTicks };
  if (look.lightLeaves === 'relief') {
    light.relief = { unit: `${id}.relief` };
    extras.push(extra(`${id}.relief`, look.light, twisted(stats.light, RELIEF)));
  }
  const units = [light, ranged, heavy];
  if (stats.shield) {
    if (!look.shield) throw new Error(`${id}: this era has a schild, so it needs a drawing for one`);
    if (look.shieldScatters) {
      const own = twisted(stats.shield, { ...temper.shield, cost: SCATTER.costPercent, speed: SCATTER.speedPercent });
      const group = `${id}.scattered`;
      units.push({ ...makeUnit(`${id}.shield`, 'shield', art(look.shield), own), scatter: { unit: group, count: SCATTER.count } });
      extras.push(extra(group, look.shieldScatters, twisted(stats.light, SCATTER.group)));
    } else {
      units.push(makeUnit(`${id}.shield`, 'shield', art(look.shield), twisted(stats.shield, temper.shield)));
    }
  }
  if (stats.super) {
    if (!look.super) throw new Error(`${id}: this era has a super unit, so it needs a drawing for one`);
    units.push(makeUnit(`${id}.super`, 'super', art(look.super), twisted(stats.super, temper.super)));
  }
  if (look.special.kind === 'summon') {
    if (!look.summoned) throw new Error(`${id}: its special calls units in, so it needs a drawing for them`);
    if (look.special.unit !== `${id}.summoned`) throw new Error(`${id}: the special must call in ${id}.summoned`);
    const light = look.summonedStats ? twisted(stats.light, look.summonedStats) : twisted(stats.light, temper.light);
    const called = extra(`${id}.summoned`, look.summoned, light);
    const tosses = look.summonedTosses;
    extras.push(tosses ? { ...called, toss: tossFrom(thrower, withArt(tosses.shot), tosses) } : called);
  }
  const slots = ['light', 'ranged', 'heavy', 'shield'] as const;
  slots.forEach((slot, i) => {
    const perk = look.perks?.[slot];
    if (!perk || !units[i]) return;
    const { costPercent, ...rules } = perk;
    if (rules.peel) rules.peel = { ...rules.peel, rig: art(rules.peel.rig) };
    if (rules.keys) rules.keys = { ...rules.keys, rig: art(rules.keys.rig) };
    const unit: UnitDef = { ...units[i]!, ...rules };
    if (costPercent !== undefined) {
      unit.cost = Math.round((unit.cost * costPercent) / 100 / PRICE_STEP) * PRICE_STEP;
      unit.bounty = Math.round((unit.cost * BOUNTY_PERCENT) / 100);
    }
    units[i] = unit;
  });
  return {
    id,
    key: look.key,
    year: look.year,
    baseRig: art('base'),
    baseHp: stats.baseHp,
    progressNeeded: stats.progressNeeded,
    eraUpCost: stats.eraUpCost,
    units,
    extras,
    turret: makeTurret(`${id}.turret`, art(look.turret), stats.turret, withArt(look.turretShot)),
    special,
  };
}
