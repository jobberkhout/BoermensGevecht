/**
 * Every tunable number in the game lives here.
 *
 * The simulation runs on integers: time in ticks, distance in lane sub-units.
 * Use px(), sec() and pxPerSec() so the tables below read in pixels and seconds.
 */

export const TPS = 30;
/** Lane sub-units per logical pixel. */
export const SUB = 10;

export const px = (n: number): number => Math.round(n * SUB);
export const sec = (n: number): number => Math.round(n * TPS);
export const pxPerSec = (n: number): number => Math.round((n * SUB) / TPS);

/**
 * How fast every unit walks, and the fatbike rides, in percent of the speeds
 * written in the tables below. The owner asked for 20% more on 23 November
 * 2026: the armies met too late and there was too little going on.
 */
export const PACE_PERCENT = 120;
/**
 * A walking or riding speed: pixels a second as written in the tables, times
 * the pace. Rounded up, so the slowest unit is not left behind by the rounding.
 */
const walk = (n: number): number => Math.ceil((n * PACE_PERCENT * SUB) / 100 / TPS);

// ---- World (logical pixels; the screen is a 1920x1080 stage) ----------------

export const WORLD_W = 1920;
export const WORLD_H = 1080;
/** x of each side's gate: where its units appear and where the enemy stops. */
export const GATE_X: readonly [number, number] = [320, 1600];
/** y of the road the units walk on. The button panels sit below it. */
export const GROUND_Y = 690;
/** Lane length in sub-units. A unit's position is its distance from its own gate. */
export const LANE = px(GATE_X[1] - GATE_X[0]);

// ---- Lane rules -------------------------------------------------------------

/** Closest two opposing units get to each other. Every unit's range must exceed it. */
export const CONTACT_GAP = px(4);
/** Closest a unit gets to the enemy gate. Every unit's range must exceed it. */
export const BASE_GAP = px(6);
/** Space a unit keeps behind the ally in front of it. */
export const FOLLOW_GAP = px(10);
/**
 * A unit stuck in its row steps into another row that has room for it where
 * it stands, if it can get at least this much further forward there. Less, and
 * units would hop to and fro between rows for a step or two.
 *
 * That, and close fighters walking past their own throwers once these stand
 * still, are the owner's of 25 November 2026: "melee units are allowed to
 * stand in front of the ranged units to attack if there is space and that
 * units properly cue up in the lanes". Until then a thrower that stopped to
 * fire held up its whole row: in bot matches a close fighter spent 35% of its
 * time on the lane standing behind one, and 16% fighting.
 */
export const SIDESTEP = px(40);
/**
 * With no enemy unit left to shoot at, ranged units walk up this close to the
 * enemy base before they open fire, so the ranks behind them come into range too.
 */
export const SIEGE_REACH = px(44);
/**
 * How long a blow that has landed plays on before the unit may leave, when nobody is left within its
 * reach. The rest of its pause runs on while it walks, so it never hits sooner for it.
 *
 * The owner, 28 December 2026: "attempting to hit and an enemy dies waste the hit animation. This
 * should be smoother. E.g. a next target (or base) is picked on a failed hit target by all units".
 * So a swing whose target is gone goes to the next one in reach, or is kept, wound up, until there is
 * one (decide() in sim/step.ts); and a blow struck at the enemy's gate lands on the base as well as on
 * whoever stands in front of it. Until then a super unit at the gate, with one light unit walking
 * out every five seconds, took 100 seconds over a base it otherwise had down in 40.
 */
export const FOLLOW_THROUGH = sec(0.13);
/** What is left of the wind-up of a swing that was kept because its target was gone, once there is a next one. */
export const KEPT_SWING = sec(0.13);
/** How far past its range a shot keeps flying before it fizzles. */
export const SHOT_SLACK = px(40);

/** Units march in this many rows. Up to one melee unit per row fights at the front. */
export const ROWS = 3;
/** Which row a new unit prefers when several are equally empty: middle, far, near. */
export const ROW_ORDER: readonly number[] = [1, 0, 2];

/**
 * Units a side may have on the lane at once. It was ten until 25 November
 * 2026. The owner then found that in the future nobody could break through:
 * "I am sitting at 10 units with money piling and unit construction stalls",
 * while one cheap unit at a time from the other side held the whole army up.
 * So twenty: whoever has the money can now overwhelm the other side.
 */
export const UNIT_CAP = 20;
export const QUEUE_MAX = 5;
export const TURRET_SLOTS = 2;

/**
 * Overtime: nobody gets to sit a match out.
 *
 * From `at`, every `every` ticks all units hit `stepPercent` of their normal
 * damage harder than before, on top of the last step, and turrets lose
 * `turretStepPercent` of theirs until they fall silent. So defences fall
 * behind, fights are over in a blow or two, and one side breaks through.
 *
 * If even that does not finish it, from `crumbleAt` both bases also lose
 * `crumblePercent` of their full strength every `crumbleEvery` ticks. That ends
 * any match within about a minute; the less damaged base outlasts the other.
 *
 * The subsidiekraan stays open. For a while it closed in overtime (`income`
 * false), which made bots break through more often. Between people it did the
 * opposite: both purses ran dry, fully upgraded turrets shot down what little
 * was left, and nobody could do anything until the bases crumbled. Now the
 * money keeps coming, and every era has a unit that takes the turrets' fire.
 *
 * Measured from exactly that spot (both sides in the last era, two fully
 * upgraded turrets each, empty purses, 216 bot matches): with the kraan closed
 * the lane stood empty for three minutes in every match. With it open there is
 * always something to buy, but nobody got past the turrets before the bases
 * crumbled. With turrets wearing out by 10% a step, 38% of those matches are
 * decided by play first, and with 20% a step 46%.
 */
export const OVERTIME = {
  at: sec(10 * 60),
  every: sec(10),
  stepPercent: 20,
  /** With every step turrets lose this much of their normal damage, until they fall silent. 0 leaves them alone. */
  turretStepPercent: 10 as number,
  /** Whether the regular income keeps coming in during overtime. Bounties always do. */
  income: true as boolean,
  crumbleAt: sec(13 * 60),
  crumbleEvery: sec(1),
  crumblePercent: 1.5,
} as const;

// ---- Money ------------------------------------------------------------------

export const START_GOLD = 150;
export const INCOME_EVERY = sec(1);

/**
 * "Subsidie aanvragen": pay now, earn more for the rest of the match.
 * `income[n]` is what comes in per INCOME_EVERY at level n; `cost[n]` is the
 * price of going from level n to n + 1.
 */
export const SUBSIDY = {
  income: [12, 18, 26, 36, 48, 62],
  cost: [120, 220, 380, 600, 900],
} as const;

// ---- Eras -------------------------------------------------------------------
// Three eras per faction. Modernizing is meant to hurt the side that did not:
// a unit of the next era has well over twice the strength for twice the price.

export const ERA_KEYS = ['1975', '2025', '2050'] as const;
export type EraKey = (typeof ERA_KEYS)[number];

interface EraScale {
  /** Multiplies hit points and damage. */
  power: number;
  /** Multiplies prices and bounties. */
  price: number;
  baseHp: number;
  /** Vooruitgang needed to modernize to the next era; null for the last one. */
  progressNeeded: number | null;
  /** Subsidie that modernizing to the next era costs on top of that; null for the last one. */
  eraUpCost: number | null;
}

const SCALE: Record<EraKey, EraScale> = {
  '1975': { power: 1, price: 1, baseHp: 2500, progressNeeded: 1500, eraUpCost: 500 },
  '2025': { power: 2.4, price: 2, baseHp: 5500, progressNeeded: 4200, eraUpCost: 1000 },
  '2050': { power: 5.6, price: 4, baseHp: 12000, progressNeeded: null, eraUpCost: null },
};

/**
 * Vooruitgang: what a side needs before it may modernize. It cannot be bought.
 * It comes with time and with fighting, for the winner of a fight and, less,
 * for the loser, so both sides get the chance to move on and neither is left
 * in the past. Once there is enough of it, modernizing still costs subsidie
 * (eraUpCost), which makes it a choice: save up for the next era, or spend on
 * the army of this one.
 */
export const PROGRESS = {
  /** Gained every INCOME_EVERY ticks, whatever happens. */
  perInterval: 3,
  /** Gained for beating a unit, as a percentage of its price. */
  killPercent: 50,
  /** Gained for losing a unit, as a percentage of its price. */
  lossPercent: 25,
} as const;

// ---- Stats per role ---------------------------------------------------------
// Every faction starts from the same numbers for the same role in the same
// era. On top of them comes its temperament, further down: a small twist per
// role that makes it feel like itself.

export interface RoleStats {
  cost: number;
  buildTicks: number;
  hp: number;
  /** Sub-units per tick. */
  speed: number;
  /** Body length along the lane. */
  len: number;
  /** Reach measured from the unit's front edge. */
  range: number;
  dmg: number;
  /** Ticks from the start of an attack until it lands. */
  windup: number;
  /** Ticks after the hit before the next attack can start. */
  recover: number;
  /** Subsidie the opponent earns for beating this unit. */
  bounty: number;
  /** A melee blow hits every enemy unit within reach instead of only the foremost. */
  cleave?: boolean;
  /**
   * How far a cleaving blow reaches from the unit's front edge. Left out, as far
   * as `range`: the front unit of each row. Further, and it hits the ranks behind them too.
   */
  sweep?: number;
  /** Ranged units only: projectile speed in sub-units per tick. */
  shotSpeed?: number;
  /** Enemy specials have no effect on it. */
  immune?: boolean;
  /** The share of a turret's shot it takes, in percent. Left out: all of it. */
  turretPercent?: number;
  /** Enemy turrets that can reach it fire at it, wherever it stands, instead of at the foremost unit. */
  drawsFire?: boolean;
  /** The chance that a blow up close misses it, in percent. Left out: none. Throws and turrets always hit. */
  dodge?: number;
}

export interface TurretStats {
  cost: number;
  range: number;
  dmg: number;
  cooldown: number;
  shotSpeed: number;
}

export interface EraStats {
  baseHp: number;
  progressNeeded: number | null;
  eraUpCost: number | null;
  light: RoleStats;
  ranged: RoleStats;
  heavy: RoleStats;
  /** The fourth unit of the eras before the last: the answer to turrets. */
  shield?: RoleStats;
  /** The fourth unit of the last era. */
  super?: RoleStats;
  turret: TurretStats;
}

/** The first era's numbers. Later eras are these, scaled. */
const FIRST = {
  light: {
    cost: 50,
    buildTicks: sec(1.6),
    hp: 120,
    speed: walk(60),
    len: px(54),
    range: px(18),
    dmg: 18,
    windup: sec(0.3),
    recover: sec(0.4),
    // The owner, 28 December 2026: the light unit "is almost useless in all cases", so "a flat dodge
    // chance (e.g. 25%)" on "melee attacks (making ranged attacks still counter them)". A unit that is
    // stunned or dazed does not dodge.
    dodge: 25,
  },
  ranged: {
    cost: 80,
    buildTicks: sec(2.4),
    hp: 65,
    speed: walk(45),
    len: px(48),
    // The owner asked for 250 on 25 November 2026 and went back to 220 the same day: with close
    // fighters now walking past their throwers, the longer throws made bot matches a minute
    // longer still (median 10:53 against 9:50), and the point is bases that fall sooner.
    range: px(220),
    dmg: 13,
    windup: sec(0.4),
    recover: sec(0.7),
    shotSpeed: pxPerSec(430),
  },
  heavy: {
    cost: 230,
    buildTicks: sec(5.5),
    hp: 800,
    speed: walk(32),
    len: px(190),
    range: px(26),
    dmg: 55,
    cleave: true,
    windup: sec(0.5),
    recover: sec(1.0),
  },
  turret: {
    cost: 190,
    range: px(300),
    dmg: 20,
    cooldown: sec(1.0),
    shotSpeed: pxPerSec(520),
  },
} satisfies { light: Omit<RoleStats, 'bounty'>; ranged: Omit<RoleStats, 'bounty'>; heavy: Omit<RoleStats, 'bounty'>; turret: TurretStats };

/**
 * Turrets. Each base has two slots and one button does it all: build, replace
 * an old one, upgrade. The owner, 26 November 2026: going from a fully
 * upgraded turret of one era to a fresh one of the next "can be quite the
 * downgrade", and the money in the old one was simply gone. So:
 *
 * - Reach is one ladder through all three eras. Every upgrade reaches
 *   `rangeStep` further, and a new era's turret starts where a fully upgraded
 *   one of the era before ends: 300, 360, 420 pixels in the Jaren '70, 420 to
 *   540 in the Jaren '20, 540 to 660 in the future. Damage already only goes up.
 * - A turret of the next era costs exactly what it took to upgrade one of
 *   this era all the way: 190, 494 and 1284 to build, 494, 1284 and 3338 for a
 *   fully upgraded one. Dearer than before in the later eras, as asked.
 * - Replacing an old turret trades it in: `tradeInPercent` of what went into
 *   it, at list prices, comes off the price of the new one. A fully upgraded
 *   turret of the Jaren '70 makes the first one of the Jaren '20 half price.
 */
export const TURRET = {
  maxLevel: 3,
  /** Damage at each level, as a percentage of the turret's own damage. */
  damagePercent: [100, 150, 200],
  /** How much further every upgrade reaches. */
  rangeStep: px(60),
  /** Price of each upgrade, as a percentage of the turret's price: level 1 to 2, level 2 to 3. */
  upgradePercent: [60, 100],
  /** Share of what went into an old turret that comes off the price of the one that replaces it. */
  tradeInPercent: 50,
} as const;

/** What a turret of the era at this index costs to build: what it took to upgrade one of the era before all the way. */
function turretCost(era: number): number {
  let cost = FIRST.turret.cost;
  for (let e = 0; e < era; e++) cost += TURRET.upgradePercent.reduce((sum, pct) => sum + Math.round((cost * pct) / 100), 0);
  return cost;
}

/** Share of a unit's price that the opponent earns for beating it. */
export const BOUNTY_PERCENT = 40;

/**
 * Every era has a fourth unit, and it is the answer to turrets.
 *
 * In the first two eras that is the schild: someone behind something big.
 * Every enemy turret that can reach it fires at it, wherever it stands in the
 * ranks, and their shots do it very little. For as long as it stands, the army
 * around it is safe from turrets: two fully upgraded ones need about a quarter
 * of a minute to wear one down. Against units it is a pushover, and that is
 * how to stop it: turrets alone no longer hold a base.
 */
const SHIELD: Omit<RoleStats, 'bounty'> = {
  cost: 120,
  buildTicks: sec(3),
  hp: 260,
  speed: walk(50),
  len: px(80),
  range: px(18),
  // A bit under half a light unit's blow: the owner, 26 November 2026, "reduce the damage of shield
  // enemies though, cause then they are really a shield". It was 10.
  dmg: 8,
  windup: sec(0.4),
  recover: sec(0.6),
  turretPercent: 20,
  drawsFire: true,
};

/**
 * In the last era the fourth unit is one machine that is an army by itself. It
 * costs a fortune and takes a long time to build, it hits everything within
 * reach, and enemy specials have no effect on it: it cannot be cancelled,
 * glued down, run over, bought or picked out by drones. It draws the fire of
 * turrets and shrugs it off, as the schild does. Only units really hurt it.
 *
 * Its blow sweeps further than a heavy's: 120 pixels from its front, so two
 * small units deep in every row, where a heavy reaches only the front one (30
 * pixels, as the super unit did too). The owner, 25 November 2026: "the Big
 * Super unit should do splash damage like the fat units. Otherwise you can just
 * spam the smaller units all the time because it walks slow". 150 pixels,
 * three deep, at first; the same day "slightly lower". A heavy unit is longer
 * than the sweep, so against heavies it still hits only the front rank.
 *
 * Tuned so that one of them beats its own price in any mix of units, but loses
 * to six heavies: the best buy late in the match, and still stoppable by an
 * opponent who keeps heavies and turrets coming.
 */
const SUPER: Omit<RoleStats, 'bounty'> = {
  cost: 3000,
  buildTicks: sec(12),
  hp: 12000,
  speed: walk(26),
  len: px(150),
  range: px(30),
  dmg: 460,
  cleave: true,
  sweep: px(120),
  windup: sec(0.6),
  recover: sec(0.9),
  immune: true,
  turretPercent: 20,
  drawsFire: true,
};

/**
 * A rider: the fatbike of De Gasten, which takes the heavy slot of 2025. It is
 * not a unit in the ranks. It rides through every enemy unit on its way,
 * hitting each once and taking one blow back from each, and goes for the
 * enemy base. A schild stops it and both go down; a super unit stops it and
 * walks on. Turrets fire at it before anything else. Enemy specials do not
 * touch it. One per side on the lane at a time, outside the unit cap.
 * The owner's rule of 23 November 2026, in docs/factions.md, section 8.
 *
 * Price and hit points are the owner's of 23 November 2026: 300, about two
 * thirds of a heavy of its era, and 400 hit points, about 40% more than a
 * light unit. Two fully upgraded turrets alone no longer quite stop it.
 * Fast enough to cross the lane in a little over three seconds.
 */
export const RIDER = {
  cost: 300,
  buildTicks: sec(4),
  hp: 400,
  speed: walk(330),
  len: px(160),
  /** What every enemy unit it rides through takes, and a super unit it crashes into. */
  ram: 130,
  /** What the enemy base takes when it gets there. */
  baseDmg: 500,
} as const;

/** A rider as a unit definition's numbers. Reach and blow timing are a light unit's, unused: it never stops to fight. */
export const RIDER_STATS: RoleStats = {
  cost: RIDER.cost,
  buildTicks: RIDER.buildTicks,
  hp: RIDER.hp,
  speed: RIDER.speed,
  len: RIDER.len,
  range: FIRST.light.range,
  dmg: RIDER.ram,
  windup: FIRST.light.windup,
  recover: FIRST.light.recover,
  bounty: Math.round((RIDER.cost * BOUNTY_PERCENT) / 100),
};

/**
 * Influencer-Ivy, the ranged unit of De Toeristen in 2025, throws nothing. Every
 * enemy unit within her reach is in her shot and poses: its blows and throws
 * do this share of their damage for as long as it stays there. Two Ivys do not
 * make it less: a unit is in a shot or not. Turrets and super units do not pose.
 * The owner's rule of 24 November 2026, in docs/factions.md, section 5.
 */
export const POSE = { dmgPercent: 50 } as const;

/**
 * Paraplu-Pam, the schild of De Toeristen in 2025. The owner, 24 November 2026:
 * "make the unit cost more and the scattered units weak and make Pam move quite
 * a bit slower then other shield units". Her price and walking speed are these
 * shares of the shared schild's, in place of the temperament: 360 instead of
 * 240, and the slowest unit De Toeristen have. When she falls her group of
 * `count` scatters where she stood: free lost tourists with these shares of a
 * light unit's numbers (the shared ones, not the faction's), who walk on.
 */
export const SCATTER = {
  costPercent: 150,
  speedPercent: 60,
  count: 4,
  group: { hp: 25, dmg: 50, speed: 100 },
} as const;

/**
 * The beer bikes, the heavies of De Toeristen in 2025 and 2050 (De Bierfiets,
 * De Zweefbierfiets): a heavy that hits as one, and one of the party aboard
 * tosses beers on top of that. The owner, 24 November 2026: dearer than a
 * heavy by about 30% ("around 30% more expensive compared to the normal heavy
 * unit price"), faster ("bierfiets go fast"), a melee blow and "1 person
 * tossing beers". Before that the Zweefbierfiets hovered out of reach of melee
 * instead; measured, no army without throwers could scratch it.
 *
 * `costPercent` and `speedPercent` are shares of the shared heavy's numbers,
 * in place of the temperament's; the damage of its blows keeps the
 * temperament. The toss is a share of the faction's own ranged unit of the
 * era: its damage and reach, every `every` ticks. A beer did a throw's damage
 * at first; the owner found the bike "quite weak for the price", so half again
 * as much: the 185 a Bierfiets costs over De Toeristen's plain heavy is more
 * than one of their ranged units, and now the beer throws a little more than
 * one does in the same time.
 */
export const TOSS = {
  costPercent: 130,
  speedPercent: 175,
  dmgPercent: 150,
  rangePercent: 80,
  every: sec(1.5),
} as const;

function scaleRole(base: Omit<RoleStats, 'bounty'>, s: EraScale): RoleStats {
  const cost = Math.round(base.cost * s.price);
  return {
    ...base,
    cost,
    hp: Math.round(base.hp * s.power),
    dmg: Math.round(base.dmg * s.power),
    bounty: Math.round((cost * BOUNTY_PERCENT) / 100),
  };
}

function scaleEra(key: EraKey): EraStats {
  const s = SCALE[key];
  const era = ERA_KEYS.indexOf(key);
  return {
    baseHp: s.baseHp,
    progressNeeded: s.progressNeeded,
    eraUpCost: s.eraUpCost,
    light: scaleRole(FIRST.light, s),
    ranged: scaleRole(FIRST.ranged, s),
    heavy: scaleRole(FIRST.heavy, s),
    turret: {
      ...FIRST.turret,
      cost: turretCost(era),
      // Each era's turret starts where a fully upgraded one of the era before ends.
      range: FIRST.turret.range + era * (TURRET.maxLevel - 1) * TURRET.rangeStep,
      dmg: Math.round(FIRST.turret.dmg * s.power),
    },
  };
}

export const STATS: Record<EraKey, EraStats> = {
  '1975': { ...scaleEra('1975'), shield: scaleRole(SHIELD, SCALE['1975']) },
  '2025': { ...scaleEra('2025'), shield: scaleRole(SHIELD, SCALE['2025']) },
  '2050': { ...scaleEra('2050'), super: { ...SUPER, bounty: Math.round((SUPER.cost * BOUNTY_PERCENT) / 100) } },
};


// ---- Units that do something of their own ----------------------------------
// The owner, 26 November 2026, building De Elf Steden: "have their polevaulters
// jump over the first enemy they encounter and make them extra funny and dumb",
// and "make some other units also do something special". The same day, for
// Havermelkelite and the Achterhoek: "A unit that fits the vibe that does
// something no other unit does". The rules are in sim/stunts.ts; the numbers
// are mine, not fitted (the owner: "No need to do the balancing").

/**
 * De Fierljepper (De Elf Steden, 1975) goes for the throwers. When it reaches
 * the enemy's front and a thrower stands no more than `reach` further on, it
 * vaults over the close fighters and lands `gap` in front of that thrower,
 * where it sits dazed in the snow for `dazeTicks` and then fights it. With no
 * thrower in reach it fights the front like anyone, and keeps its leap for
 * later. Once a life. The owner, 26 November 2026: it should jump over melee
 * units "to attack ranged units"; jumping and then fighting the unit it went
 * over "is a bit useless".
 */
export const VAULT = { gap: px(8), reach: px(300), dazeTicks: sec(0.5) } as const;

/**
 * De Kluner (De Elf Steden, 2025) cannot brake: until its first blow it goes
 * `speedPercent` as fast, that blow does `dmgPercent` of its damage and shoves
 * the unit it hits back by `shove`, and then it sits on its backside for
 * `dazeTicks`.
 */
export const CHARGE = { speedPercent: 170, dmgPercent: 300, shove: px(70), dazeTicks: sec(1.0) } as const;

/** Bakker Tjitske's sûkerbôle (De Elf Steden, 2025): whoever it hits walks and fights at half pace for this long. Super units shrug it off. */
export const STICKY = { ticks: sec(3) } as const;

/** Beppe's Koek-en-zopie (De Elf Steden, 2025): every `every` ticks her own units within `reach` get `healPercent` of their hit points back. Not she herself. */
export const SOUP = { every: sec(1), healPercent: 3, reach: px(160) } as const;

/** Padel-Pepijn (Havermelkelite, 2025): an enemy unit's throw that would hit him goes back down the lane instead, one every this many ticks. Turrets' shots he cannot reach. */
export const RETURN = { every: sec(2) } as const;

/**
 * What a unit that was given a rule of its own after the fact costs, as a
 * share of what it cost before. The owner, 26 November 2026: "increase the
 * prize of those units by a bit, since they are special now". Padel-Pepijn,
 * De Kweekvleesblob and De Vreter; Smijtink has his own (BOUNCE).
 */
export const PERK_COST_PERCENT = 110;

/**
 * Smijtink's voederbieten (Achterhoek, 1975) bounce on to the enemy unit
 * behind the one they hit, if it stands within `reach` of the first one's
 * back, with `dmgPercent` of the damage. Once. The owner, the same day: "just
 * make the voederbiet trower a bit more expensive", so Smijtink costs
 * `costPercent` of a ranged unit.
 */
export const BOUNCE = { dmgPercent: 50, reach: px(140), costPercent: 120 } as const;

/**
 * De Kweekvleesblob (Havermelkelite, 2050) is lab meat and grows back:
 * `healPercent` of its hit points every `every` ticks, once nobody has hit it
 * for `rest` ticks. So it heals between fights, and in a fight it is an
 * ordinary heavy. The owner asked whether it would ever die when it grew back
 * all the time, the same day; in bot matches that took Amsterdam from 35% to
 * 54% against the Achterhoek.
 */
export const REGROW = { every: sec(1), healPercent: 2, rest: sec(3) } as const;

/** De Vreter (Achterhoek, 2050) eats what it hits: it gets `percent` of the damage its blows do back as hit points. */
export const FEED = { percent: 30 } as const;

/*
 * Rotterdam, 26 November 2026. The owner wants "each faction has some units
 * that do something special"; which units and how is mine, and so are all
 * the numbers below (not fitted: bots only as a bug alarm). Rules in sim/haven.ts.
 */

/**
 * Lasser Leen (1975, schild): whoever hits him up close burns on his welding
 * sparks and takes `percent` of its own blow back. At 50 he beat two of
 * Amsterdam's light units, which a schild must not (tests/shield.test.ts);
 * that holds up to 45.
 */
export const VONK = { percent: 30 } as const;

/**
 * Gabber Gerrie (2025, light) hakt to a beat that keeps speeding up: every
 * blow in a row cuts his pause between blows by `stepPercent` of the usual
 * one, down to `floorPercent`. Back to the usual pause once he walks again.
 */
export const HAKKEN = { stepPercent: 15, floorPercent: 25 } as const;

/** De Kapsalonkoerier (2025, ranged): the tray splashes garlic sauce on every other enemy unit within `reach` of the one it hits, for `dmgPercent` of the damage. */
export const SAUS = { reach: px(70), dmgPercent: 50 } as const;

/** De AGV (2025, heavy): "In Rotterdam wordt het geld verdiend." Every second it stands on the lane it brings in `amount`, with the income. */
export const HAVENGELD = { amount: 5 } as const;

/**
 * De Kraan (2050, super unit): at most once every `every` ticks its blow
 * lifts the enemy's foremost unit and drops it `shove` further back, onto
 * whoever stands behind it in its row, who takes `dmgPercent` of the blow.
 * A unit that shrugs specials off is not lifted.
 */
export const HIJS = { every: sec(4), shove: px(110), dmgPercent: 50 } as const;

/** How many beaten units of its own a side remembers for De Bezemwagen to pick up. */
export const FALLEN_KEEP = 8;

// Carnaval, 26 November 2026. The owner asked for units "that do something no
// other unit does, funny and a bit dumb", the way De Elf Steden were built, and
// for De Reuzenprins to take over an enemy turret. Which units, the rules and
// every number below are mine, not fitted (the owner: "No balancing"). The
// rules are in sim/carnaval.ts.

/**
 * De Grote Trom (Carnaval, 1975): every turret shot that bounces off the bass
 * drum is one more boom, in time, and for `ticks` everyone of its own side
 * within `reach` of it, itself too, marches at `speedPercent` of their pace.
 * The more the turrets fire at it, the faster its band walks into them.
 */
export const DRUM = { reach: px(160), ticks: sec(1.2), speedPercent: 130 } as const;

/**
 * Het Bananenpak (Carnaval, 2025): when it is beaten it leaves its peel on
 * the road where it stood. The first enemy unit that walks over it in that row
 * slips and lies dazed for `dazeTicks`. A peel nobody steps on is gone after
 * `ticks`. Super units do not slip.
 */
export const PEEL = { dazeTicks: sec(1.5), ticks: sec(20) } as const;

/**
 * De Zuipwagen (Carnaval, 2025) drops the beat: every `every` ticks, if enemy
 * units stand within `reach` of its front, they all stop fighting and party
 * for `ticks`. The owner's idea. Super units keep their heads.
 */
export const PARTY = { every: sec(5), ticks: sec(1.5), reach: px(180) } as const;

/**
 * De Reuzenprins (Carnaval, 2050) gets the key of the city: once an enemy
 * turret can reach it, it takes over the most upgraded one for `ticks`, and
 * that turret fires at its own side's units for Carnaval. When the time is up
 * or the prince is beaten the key goes back, and `rest` ticks after it went
 * back he can take one again. The owner, 26 November 2026: that is very strong,
 * so "unlike other super units it does NOT shrug off turrets": it takes their
 * `turretPercent`, all of it. It still draws their fire, as a giant would.
 */
export const KEYS = { ticks: sec(12), rest: sec(8), turretPercent: 100 } as const;

// Light units, 28 December 2026. The owner: "the Q units all should have an extra funny mechanic
// maybe to make them worth it over the super unit (or 3rd unit) with ranged behind it, which is now
// always the play". Seven of the 24 had one; these are for the other seventeen (De Robokoffer and the
// tropical pole vaulter borrow CHARGE and VAULT). Which unit does what and every number is mine. They
// cost nothing extra: they were too weak, not too cheap. The rules are in sim/lights.ts.
//
// Their hit points and blow stay as they were. With a quarter more hit points on top of the tricks,
// a player who only sent lights and throwers beat a sensible saver in 98 of 100 bot matches, in 1.3
// minutes on average. With the tricks alone it is about 80 of 100, in three.

/** Kraker Sjors (Havermelkelite, 1975) squats a turret: the first one that can reach him is silent for this long. Once a life, the most upgraded first. */
export const SQUAT = { ticks: sec(8) } as const;

/** VR-Vik (Havermelkelite, 2050) has an extra life: beaten once, he is back on his feet after `dazeTicks` with `hpPercent` of his hit points. */
export const RESPAWN = { hpPercent: 100, dazeTicks: sec(0.6) } as const;

/** Klein Mepperink and Exo-Mepperink (Achterhoek, 1975 and 2050): the bigger they are, the harder he hits. This share of his blow on a heavy or a super unit. */
export const GIANT = { dmgPercent: 175 } as const;

/** Quadink (Achterhoek, 2025) spins his wheels: every `every` ticks a blow of his throws mud in the eyes of the enemy throwers within `reach`, and for `ticks` what they throw misses. */
export const MUD = { every: sec(4), ticks: sec(2), reach: px(320) } as const;

/** De jongste bediende (De Zuidas, 1975) makes a career: every unit beaten with one of her blows is a promotion, up to `max`. Each one heals her and adds `dmgPercent` to her blow. */
export const PROMOTE = { dmgPercent: 40, max: 5 } as const;

/**
 * Bodywarmer-Bas (De Zuidas, 2025) wants to spar, Rugzak-Robin (De Toeristen, 1975) asks the way and
 * De Poetsrobot (Rotterdam, 2050) has just mopped: the first enemy each of them hits stands still for
 * `ticks`, a heavy or a super unit for `bigTicks`. Once a life. Afterwards that enemy cannot be held up or
 * shouldered again for `steady`, or a queue of them would keep it standing there for good.
 */
export const HOLD = { ticks: sec(2), bigTicks: sec(1), steady: sec(4) } as const;

/** De Stagebot (De Zuidas, 2050) burns out: beaten, it does this share of its blow to every enemy within `reach` of it. */
export const BURNOUT = { reach: px(130), dmgPercent: 400 } as const;

/** Rolkoffer-Rita (De Toeristen, 2025): beaten, her suitcase stays behind. Unattended luggage: every enemy within `reach` freezes for `dazeTicks`, and does not care about the next suitcase for `steady`. Super units never do. */
export const LUGGAGE = { reach: px(150), dazeTicks: sec(1.5), steady: sec(4) } as const;

/** De Nachtploeg (De Gasten, 1975): beaten, the next shift takes over. One colleague comes out of the gate, free, with these shares of a light unit's numbers. */
export const RELIEF = { hp: 60 } as const;

/** De Gastvrouw's slipper (De Gasten, 2025) never misses: it flies over everyone at the nearest enemy thrower. Shares of her side's ranged unit's throw. */
export const SLIPPER = { dmgPercent: 130, rangePercent: 130, every: sec(2) } as const;

/** De Kapbot (De Gasten, 2050) gives everyone it hits a bad haircut: for `ticks` it is ashamed and does `dmgPercent` of its damage. Super units too. */
export const HAIRCUT = { dmgPercent: 50, ticks: sec(3) } as const;

/** De Hosser (Carnaval, 1975): the more the merrier. Every other Hosser within `reach` adds `dmgPercent` to his blow, up to `max` of them. */
export const CROWD = { reach: px(150), dmgPercent: 25, max: 4 } as const;

/** De Tijdslot-hosser (Carnaval, 2050) has booked: from his first blow on, nothing can hurt him for this long. */
export const TIMESLOT = { ticks: sec(2.5) } as const;

/** Rooier Reint (Grunnen, 1975) brings half the field along: the first to hit him up close is stuck in it for this long, feet only. */
export const KLEI = { ticks: sec(2) } as const;

/** 't Peerd van Ome Loeks (Grunnen, 1975) is dead, says the song. Beaten, it gets up once more, with this share of its hit points. */
export const PEERD = { hpPercent: 30, dazeTicks: sec(1.2) } as const;

/** De Eeuwige Student (Grunnen, 2025) first eats an eierbal: below `belowPercent` of his hit points, once, he stops for `chewTicks` and has `healPercent` back. */
export const EIERBAL = { belowPercent: 40, healPercent: 60, chewTicks: sec(0.5) } as const;

/**
 * Stut-Stiena (Grunnen, 2050) props up the bigger ones: every `every` ticks the nearest unit of her own
 * within `reach` that is not a light one takes `percent` of every hit for `ticks`. A crowd of her alone props nobody.
 */
export const STUT = { every: sec(4), ticks: sec(2.5), reach: px(150), percent: 50 } as const;

/**
 * Bootwerker Aad (Rotterdam, 1975) puts his shoulder to it: once every `every` ticks his blow does
 * `dmgPercent` and shoves the enemy `shove` back. Whoever was shoved stands firm for `steady` ticks.
 * With the shove alone Rotterdam lost every bot match to De Zuidas and De Gasten: it only pushed the
 * enemy out of his own reach.
 */
export const SHOULDER = { every: sec(2.5), dmgPercent: 200, shove: px(40), steady: sec(2) } as const;

// ---- Temperament ------------------------------------------------------------
// What makes one faction play differently from another, besides its specials:
// a twist per role on the shared numbers above, the same in every era. Farmers
// are tough and slow, the havermelkelite is quick and frail, De Zuidas is dear
// and prompt. Each faction's table is in its own sheet, src/defs/<faction>.ts.
//
// The twists are small on purpose, and a test holds them to TWIST_LIMIT: the
// factions should feel different, not play a different game. Bases, turrets,
// income and the price of modernizing are the same for everyone.

/** What a faction changes about a role, each in percent of the shared number. Left out means 100: as everyone. */
export interface Twist {
  cost?: number;
  /** Time in training. Less is sooner out of the door. */
  buildTicks?: number;
  hp?: number;
  speed?: number;
  /** Reach. Only for units that throw: a melee unit must keep reaching what it stops in front of. */
  range?: number;
  dmg?: number;
  /** The pause after a blow before the next one starts. More is a slower hitter. */
  recover?: number;
}

export type Temper = Partial<Record<'light' | 'ranged' | 'heavy' | 'shield' | 'super', Twist>>;

/** No number may stray further than this from the shared one, in percent. */
export const TWIST_LIMIT = 30;

/** A twisted price is rounded to this, so it still looks like a price. */
export const PRICE_STEP = 5;

/** The shared numbers of a role with a faction's twist on them. The bounty follows the price. */
export function twisted(stats: RoleStats, twist: Twist | undefined): RoleStats {
  if (!twist) return stats;
  const by = (value: number, percent: number | undefined): number =>
    percent === undefined ? value : Math.max(1, Math.round((value * percent) / 100));
  const cost = twist.cost === undefined ? stats.cost : Math.round((stats.cost * twist.cost) / 100 / PRICE_STEP) * PRICE_STEP;
  return {
    ...stats,
    cost,
    bounty: cost === stats.cost ? stats.bounty : Math.round((cost * BOUNTY_PERCENT) / 100),
    buildTicks: by(stats.buildTicks, twist.buildTicks),
    hp: by(stats.hp, twist.hp),
    speed: by(stats.speed, twist.speed),
    range: by(stats.range, twist.range),
    dmg: by(stats.dmg, twist.dmg),
    recover: by(stats.recover, twist.recover),
  };
}

// ---- Turret levels ----------------------------------------------------------
// A turret can be upgraded twice. Every upgrade makes it hit harder and reach
// further down the lane: a new turret only guards the doorstep, a fully
// upgraded one reaches just past the middle and joins the fight there. That is
// what makes them worth their money: against the same player without turrets,
// a bot that bought them won 24% of its matches when they only reached the
// doorstep, and 58% with these numbers.
// After modernizing, the old turrets stay until they are bought again; the new
// one replaces the oldest and starts at level 1.

// ---- Specials ---------------------------------------------------------------
// One per era per faction, each a different kind of trick.

export const SPECIAL = {
  /** Earliest moment a special can be used. */
  firstReady: sec(25),
  cooldown: sec(50),
  /** 1975, Achterhoek: boerenrock. Own units hit harder and move faster for a while. */
  hoken: { ticks: sec(7), dmgPercent: 135, speedPercent: 140 },
  /** 1975, Amsterdam: a love-in. Every own unit on the lane is patched up. */
  loveIn: { healPercent: 100 },
  /** 2025, Achterhoek: a convoy sweeps the lane and hits every enemy unit once. */
  kolonne: { speed: pxPerSec(520), dmg: 48 },
  /** 2025, Amsterdam: activists glue themselves down; enemy units can neither walk nor fight. */
  blokkade: { ticks: sec(5) },
  /** 2050, Achterhoek: drones dive on the foremost enemy, one after another. */
  zwerm: { strikes: 10, every: sec(0.4), dmg: 300 },
  /** 1975, De Zuidas: the gong opens trading. The same kind of trick as Høken, with the same numbers. */
  gong: { ticks: sec(7), dmgPercent: 135, speedPercent: 140 },
  /**
   * 2050, De Zuidas: the success fee. For this long everything the enemy
   * earns is paid to De Zuidas instead: the income that comes in every second
   * and what they get for beating units. What they already have stays theirs.
   * Five seconds until 28 December 2026: the owner timed it with the giant going down, whose bounty
   * then all but paid for the next one, "by far the best one in terms of money". So three.
   */
  succesfee: { ticks: sec(3) },
  /**
   * 2050, Amsterdam: the algorithm cancels the `count` toughest enemy units on
   * the lane, gone at once, whatever their hit points.
   *
   * Until 25 November 2026 it was 4500 damage that started with the toughest
   * and carried what was left over to the next. That was hit or miss: a fresh
   * De Vreter has more hit points than that and soaked up all of it, so in bot
   * matches against the Achterhoek half of the uses beat nobody, while against
   * small units it cleared the lane. The owner picked this instead, "so it is
   * also more consistent". Bots won about as often with it as with the old one.
   */
  algoritme: { count: 2 },
  /** 1975, De Gasten: eerst thee. Every own unit on the lane is patched up. The same kind of trick as the love-in, with the same numbers. */
  thee: { healPercent: 100 },
  /**
   * 2025, De Gasten: a wedding convoy honks its way down the lane and hits
   * every enemy unit once. The same kind of trick as the Trekkerkolonne, with
   * the same numbers; until 24 November 2026 it was a stun like the blokkade.
   */
  toeterstoet: { speed: pxPerSec(520), dmg: 48 },
  /**
   * 2050, De Gasten: one message in the family group chat and everyone comes.
   * This many hologram cousins come out at the gate, light units of the era
   * that are not for sale and pay no bounty. The owner's pick of 24 November
   * 2026, in place of Nee is nee; the only special of its kind.
   *
   * The owner, 25 November 2026: "only 4 light units for a super power", and
   * asked for cousins that fight up close and from afar, with a bit more hit
   * points. So they have `hp` percent of the shared light unit's hit points
   * (874 in place of the 571 of De Gasten's own), and as well as swatting with
   * the selfie stick each sends a voice message on its own beat, the way the
   * beer bikes toss beers: a share of a Prijzenvader's throw, its damage and
   * reach, every `every` ticks.
   */
  familieApp: { count: 4, hp: 130, toss: { dmgPercent: 100, rangePercent: 80, every: sec(1.5) } },
  /** 1975, De Toeristen: four hundred holiday slides and the enemy nods off. The same kind of trick as the Wegblokkade, with the same numbers. */
  diaAvond: { ticks: sec(5) },
  /**
   * 2025, De Toeristen: a cruise ship moors behind the base and this many day
   * trippers run out of the gate, whatever the unit cap. Weak but fast, with
   * these shares of a light unit's numbers (the shared ones). After `ticks` the
   * horn sounds and whoever is still on the lane is back on board, paying
   * nobody anything. The summon of De Familie-app, with the time limit added.
   */
  cruiseschip: { count: 8, ticks: sec(20), hp: 50, dmg: 50, speed: 160 },
  /**
   * 2050, De Toeristen: rent increase for the locals. For this long everything
   * the enemy buys costs this share of its price: units, turrets, subsidie and
   * modernizing. The owner's idea of 24 November 2026, in place of a lockout.
   * It lasted ten seconds at first. The owner, the same day: "if you have stuff
   * in que and 10s is quite short", then "20s 100% increase sounds good". Bots
   * had valued the ten seconds at about nothing in 2050: given to another
   * faction in place of its own special it won as often as with no special at all.
   */
  huurverhoging: { ticks: sec(20), pricePercent: 200 },
  /**
   * 1975, De Elf Steden: Pake tells about the winter of '63 and the road
   * freezes over. Enemy units slip and can neither walk nor fight: the same
   * kind of trick as the Wegblokkade, with the same numbers, but icy blue.
   * The owner's pick of 26 November 2026.
   */
  winter63: { ticks: sec(5) },
  /**
   * 2025, De Elf Steden: the broom wagon of the tour picks up whoever dropped
   * out. The last `count` units of your own that were beaten, whatever their
   * kind, come back out of your gate, fresh, unit cap or not. Super units are
   * not picked up. The only special of its kind.
   */
  bezemwagen: { count: 4 },
  /** 2050, De Elf Steden: too hot to work. For this long the enemy's turrets do not fire. The only special of its kind. */
  tropenrooster: { ticks: sec(15) },
  /**
   * 1975, Carnaval: De Polonaise. A conga line sweeps the lane from the gate,
   * and every enemy unit it passes is pulled in: for `ticks` it neither walks
   * forward nor fights, and dances back towards its own base at its own pace.
   * It does no damage. Super units do not join in. The owner's rule of 26
   * November 2026 (the brief had a wave); the only special of its kind. As fast
   * as the convoys, a little slower, because it is people.
   */
  polonaise: { speed: pxPerSec(420), ticks: sec(4) },
  /**
   * 2025, Carnaval: Elf Kanonschoten. Eleven confetti cannons fire into the
   * enemy's faces: for `ticks` whatever the enemy units on the lane throw
   * misses (their ranged units, the beer bikes' beers, the cousins' voice
   * messages; turrets, up in their bases, still aim). The owner's rule of the
   * same day (the brief had a barrage); the only special of its kind.
   */
  kanonschoten: { ticks: sec(6) },
  /**
   * 2050, Carnaval: De Kater, the morning after. For `ticks` enemy units crawl
   * at `speedPercent` of their pace; they can still fight. The kind of special
   * docs/factions.md planned as "slow" (also for De Camping); Carnaval has it first.
   */
  kater: { ticks: sec(8), speedPercent: 30 },
  /**
   * 1975, Rotterdam: "Niet lullen maar poetsen." For this long everything the
   * side trains is ready at once: whatever is in its queue, and whatever it
   * buys meanwhile, walks out as fast as the gate has room. Mine, 26 November 2026.
   */
  mouwen: { ticks: sec(8) },
  /**
   * 2025, Rotterdam: a sea container comes down on the enemy's foremost unit.
   * Every enemy unit whose front is under it takes `dmg` (a bit more than a
   * heavy's blow in 2025), and for `ticks` nobody walks past it, from either
   * side: it is `width` long, centred on that unit's front. Mine, the same day.
   */
  container: { ticks: sec(5), dmg: 150, width: px(200) },
  /**
   * 2050, Rotterdam: the storm barrier closes. For `ticks` every blow, throw
   * and turret shot on the side's own units does `percent` of its damage. Its
   * base is not covered. Mine, the same day.
   */
  kering: { ticks: sec(8), percent: 50 },
  /**
   * 1975, Grunnen: the beet factory is running. Every enemy unit on the lane
   * has a hand over its nose and does `dmgPercent` of its damage for this long;
   * at home nobody notices. Mine, 28 December 2026.
   */
  bietenlucht: { ticks: sec(7), dmgPercent: 50 },
  /**
   * 2025, Grunnen: "Er gaat niets boven Groningen", the owner's pick, meant
   * literally: for this long throws, turret shots and drones drop out of the air
   * before they reach the side's units or base. The rule is mine, the same day.
   */
  nietsBoven: { ticks: sec(8) },
  /**
   * 2050, Grunnen: the earthquake, the owner's idea: it "does damage to your own
   * units as well". Everyone on the lane takes `dmg` (half of what a light unit
   * can take) and stands still for `ticks`; both bases lose `baseDmg`, never
   * their last hit point, and every turret is silent for `quietTicks`. Super
   * units do not feel it. The numbers are mine.
   */
  beving: { ticks: sec(1), dmg: 320, baseDmg: 400, quietTicks: sec(3) },
} as const;
