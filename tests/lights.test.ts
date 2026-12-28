import { describe, expect, it } from 'vitest';
import { CONTACT_GAP, GIANT, HAIRCUT, HOLD, LANE, LUGGAGE, MUD, PROMOTE, RELIEF, RESPAWN, SHOULDER, SQUAT, STATS, TIMESLOT, px, sec } from '../src/defs/balance.ts';
import { FACTIONS, FACTION_IDS, unitDef } from '../src/defs/index.ts';
import type { FactionId, UnitDef } from '../src/defs/types.ts';
import { createMatch } from '../src/sim/create.ts';
import type { Side, SimEvent, SimState } from '../src/sim/types.ts';
import { place, run, unit } from './helpers.ts';

/**
 * Sieges and light units, 28 December 2026. The owner: "attempting to hit and an
 * enemy dies waste the hit animation. This should be smoother. E.g. a next
 * target (or base) is picked on a failed hit target by all units", and "the Q
 * units all should have an extra funny mechanic". And later: "Watch out with
 * overbuffing the light units".
 */

const LOTS = 1_000_000;
const FOREVER = 1e9;

function setup(a: FactionId, b: FactionId, era = 0): SimState {
  const s = createMatch(1, [a, b]);
  s.sides[0].era = era as 0;
  s.sides[1].era = era as 0;
  return s;
}

/** Position on the other side's scale of whoever stands `gap` in front of a unit at `pos`. */
const facing = (pos: number, gap: number): number => LANE - pos - gap;

const of = <T extends SimEvent['t']>(events: SimEvent[], t: T): Extract<SimEvent, { t: T }>[] =>
  events.filter((e): e is Extract<SimEvent, { t: T }> => e.t === t);

/** Every hit on this unit, in order. */
const hits = (events: SimEvent[], id: number): number[] => of(events, 'hit').filter((e) => e.id === id).map((e) => e.amount);

const LIGHTS = FACTION_IDS.flatMap((f) => FACTIONS[f].eras.map((e) => e.units[0]!));
const TRICKS: (keyof UnitDef)[] = [
  'squat', 'respawn', 'giant', 'mud', 'promote', 'hold', 'farewell', 'relief', 'haircut', 'crowd', 'timeslot', 'shoulder',
  'toss', 'charge', 'vault', 'returns', 'peel', 'tempo', 'clay', 'snack', 'prop',
];

describe('nobody wastes a blow', () => {
  it('a swing at someone who falls first lands on the next one it reaches', () => {
    const s = setup('havermelk', 'zuidas');
    const me = place(s, 0, 'hm.1975.heavy', px(600), LOTS);
    const def = unitDef(me.def);
    const first = place(s, 1, 'za.1975.ranged', facing(px(600), px(10)), LOTS);
    first.stunUntil = FOREVER;
    run(s, def.windup - 2);
    expect(me.act).toBe('attack');
    first.hp = 0; // beaten by someone else, in the middle of the swing
    const next = place(s, 1, 'za.1975.ranged', facing(px(600), def.range + px(30)), LOTS);
    next.stunUntil = FOREVER;
    const events = run(s, Math.ceil(px(30) / def.speed) + 12);
    expect(hits(events, next.id).length, 'well before a whole new swing').toBe(1);
  });

  it('with the lane clear it walks on after a blow, and is no quicker to strike again for it', () => {
    const s = setup('havermelk', 'zuidas');
    const me = place(s, 0, 'hm.1975.heavy', px(400), LOTS);
    const def = unitDef(me.def);
    const foe = place(s, 1, 'za.1975.ranged', facing(px(400), px(10)), 1);
    foe.stunUntil = FOREVER;
    run(s, def.windup + 1);
    expect(unit(s, 1, foe.id)).toBeUndefined();
    const at = me.pos;
    run(s, 12);
    expect(me.pos, 'it does not stand there finishing its animation').toBeGreaterThan(at);
    const next = place(s, 1, 'za.1975.ranged', facing(me.pos, px(10)), LOTS);
    next.stunUntil = FOREVER;
    const strikes = of(run(s, def.recover - 14), 'strike').filter((e) => e.id === me.id);
    expect(strikes, 'its pause still counts').toEqual([]);
  });

  it('two blows of one side in one tick do not both go to someone the first one beats', () => {
    const s = setup('achterhoek', 'zuidas');
    const a = place(s, 0, 'za.1975.light', px(600), LOTS, 0);
    const b = place(s, 0, 'za.1975.light', px(600), LOTS, 2);
    expect(a.pos).toBe(b.pos);
    const weak = place(s, 1, 'za.1975.ranged', facing(px(600), px(5)), 1, 0);
    const strong = place(s, 1, 'za.1975.ranged', facing(px(600), px(8)), LOTS, 2);
    weak.stunUntil = FOREVER;
    strong.stunUntil = FOREVER;
    const events = run(s, unitDef('za.1975.light').windup + 1);
    expect(hits(events, weak.id).length).toBe(1);
    expect(hits(events, strong.id).length).toBe(1);
  });

  it('at the gate a blow lands on the base as well as on whoever stands in it', () => {
    for (const id of ['ah.1975.heavy', 'za.1975.light']) {
      const s = setup('achterhoek', 'havermelk');
      const me = place(s, 0, id, LANE - px(15), LOTS);
      const def = unitDef(id);
      const defender = place(s, 1, 'hm.1975.ranged', 0, LOTS);
      defender.stunUntil = FOREVER;
      const full = s.sides[1].baseHp;
      const events = run(s, def.windup + 2);
      expect(me.act).toBe('attack');
      expect(hits(events, defender.id).length, id).toBe(1);
      expect(s.sides[1].baseHp, `${id} hits the base too`).toBe(full - def.dmg);
    }
  });

  it('one weak unit now and then no longer holds an army off the base', () => {
    const siege = (defended: boolean): number => {
      const s = setup('achterhoek', 'havermelk');
      for (let i = 0; i < 6; i++) place(s, 0, 'ah.1975.light', LANE - px(60) - (i >> 1) * CONTACT_GAP, LOTS, i % 3);
      let ticks = 0;
      while (s.winner === null && ticks < sec(180)) {
        if (defended && ticks % sec(2.5) === 0) place(s, 1, 'hm.1975.light', 0);
        run(s, 1);
        ticks++;
      }
      return ticks;
    };
    expect(siege(true)).toBeLessThan(siege(false) * 1.25);
  });
});

describe('dodging', () => {
  /** Lets one unit strike at a light unit that never falls, and counts what lands and what misses. */
  function sparring(attacker: string, gap: number, stunned = false, ticks = sec(240)): { hit: number; missed: number } {
    const s = setup('zuidas', 'zuidas');
    const me = place(s, 0, attacker, px(600), LOTS * 100);
    const them = place(s, 1, 'za.1975.light', facing(px(600), gap), LOTS * 100);
    void me;
    let hit = 0;
    let missed = 0;
    for (let i = 0; i < ticks; i++) {
      // A unit that only just stands there: its own blows and steps do not matter here.
      if (stunned) them.stunUntil = FOREVER;
      them.pos = facing(px(600), gap);
      me.pos = px(600);
      const events = run(s, 1);
      hit += hits(events, them.id).length;
      missed += of(events, 'dodged').filter((e) => e.id === them.id).length;
    }
    return { hit, missed };
  }

  it('is for light units only, one time in four', () => {
    for (const f of FACTION_IDS) {
      for (const era of FACTIONS[f].eras) {
        for (const u of era.units) expect(u.dodge, u.id).toBe(u.role === 'light' ? STATS['1975'].light.dodge : 0);
      }
    }
    const { hit, missed } = sparring('za.1975.heavy', px(10));
    expect(hit + missed).toBeGreaterThan(80);
    expect(missed / (hit + missed)).toBeGreaterThan(0.12);
    expect(missed / (hit + missed)).toBeLessThan(0.4);
  });

  it('does not work against throwers, nor for a unit that stands stunned', () => {
    const thrown = sparring('za.1975.ranged', px(100));
    expect(thrown.hit).toBeGreaterThan(20);
    expect(thrown.missed).toBe(0);
    const stunned = sparring('za.1975.heavy', px(10), true, sec(60));
    expect(stunned.hit).toBeGreaterThan(10);
    expect(stunned.missed).toBe(0);
  });
});

describe('every light unit has a trick', () => {
  it('in every faction and every era', () => {
    for (const u of LIGHTS) expect(TRICKS.filter((t) => u[t]).length, `${u.id} has something of its own`).toBeGreaterThan(0);
  });

  it('and against itself, trick for trick, it is a perfect mirror', () => {
    for (const f of FACTION_IDS) {
      for (const era of [0, 1, 2] as const) {
        const id = FACTIONS[f].eras[era]!.units[0]!.id;
        const s = setup(f, f, era);
        for (const side of [0, 1] as Side[]) {
          for (let i = 0; i < 4; i++) place(s, side, id, px(500) - i * CONTACT_GAP, undefined, i % 3);
          place(s, side, FACTIONS[f].eras[era]!.units[1]!.id, px(250));
        }
        const look = (side: Side): unknown => [s.sides[side].baseHp, s.sides[side].luck, s.sides[side].units.map((u) => [u.def, u.pos, u.hp, u.act, u.actTick, u.stunUntil, u.rank ?? 0])];
        for (let t = 0; t < sec(25); t++) {
          run(s, 1);
          expect(look(0), `${id} at tick ${t}`).toEqual(look(1));
        }
      }
    }
  });

  it('Kraker Sjors silences the best turret that can reach him, once', () => {
    const s = setup('havermelk', 'achterhoek');
    s.sides[1].turrets = [
      { def: 'ah.1975.turret', level: 1, cd: 0, value: 190 },
      { def: 'ah.1975.turret', level: 2, cd: 0, value: 400 },
    ];
    const sjors = place(s, 0, 'hm.1975.light', LANE - px(200), LOTS);
    const events = run(s, 5);
    expect(of(events, 'squatted')).toEqual([{ t: 'squatted', side: 1, slot: 1, by: sjors.id, ticks: SQUAT.ticks }]);
    expect(of(run(s, SQUAT.ticks + sec(2)), 'squatted'), 'once is enough for him').toEqual([]);
  });

  it('VR-Vik has a second life, and only one', () => {
    const s = setup('havermelk', 'zuidas', 2);
    const vik = place(s, 0, 'hm.2050.light', px(500));
    const killer = place(s, 1, 'za.2050.heavy', facing(px(500), px(10)), LOTS);
    void killer;
    const events = run(s, sec(15));
    expect(of(events, 'respawned').filter((e) => e.id === vik.id).length).toBe(1);
    expect(RESPAWN.hpPercent).toBeLessThanOrEqual(100);
    expect(unit(s, 0, vik.id), 'the second time he is out').toBeUndefined();
  });

  it('a Mepperink hits harder the bigger they are', () => {
    for (const [era, id] of [[0, 'ah.1975.light'], [2, 'ah.2050.light']] as const) {
      const on = (foe: string): number => {
        const s = setup('achterhoek', 'havermelk', era);
        place(s, 0, id, px(600), LOTS);
        const f = place(s, 1, foe, facing(px(600), px(10)), LOTS);
        f.stunUntil = FOREVER;
        return hits(run(s, 60), f.id)[0]!;
      };
      const year = era === 0 ? '1975' : '2050';
      const dmg = unitDef(id).dmg;
      expect(on(`hm.${year}.ranged`)).toBe(dmg);
      expect(on(`hm.${year}.heavy`)).toBe(Math.floor((dmg * GIANT.dmgPercent) / 100));
      if (era === 2) expect(on('hm.2050.super')).toBe(Math.floor((dmg * GIANT.dmgPercent) / 100));
    }
  });

  it('Quadink slings mud at the throwers near him, and until they have wiped it off they miss', () => {
    const s = setup('achterhoek', 'havermelk', 1);
    const quad = place(s, 0, 'ah.2025.light', px(600), LOTS);
    const wall = place(s, 1, 'hm.2025.heavy', facing(px(600), px(10)), LOTS);
    const near = place(s, 1, 'hm.2025.ranged', facing(px(600), px(90)), LOTS);
    const far = place(s, 1, 'hm.2025.ranged', facing(px(600), MUD.reach + px(60)), LOTS);
    wall.stunUntil = FOREVER;
    const events = run(s, unitDef(quad.def).windup + 1);
    expect(of(events, 'mudslung').map((e) => e.ids)).toEqual([[near.id]]);
    expect(far.mudUntil).toBeUndefined();
    const blind = run(s, MUD.ticks - 2);
    expect(of(blind, 'strike').some((e) => e.id === near.id), 'it throws all the same').toBe(true);
    expect(hits(blind, quad.id), 'and hits nobody').toEqual([]);
    expect(hits(run(s, sec(2)), quad.id).length, 'eyes wiped, until the next lot').toBeGreaterThan(0);
  });

  it('De jongste bediende makes a career: healed and stronger for every one she beats, up to the top', () => {
    const s = setup('zuidas', 'havermelk');
    const her = place(s, 0, 'za.1975.light', px(600), 5);
    const base = unitDef(her.def).dmg;
    for (let i = 1; i <= PROMOTE.max + 1; i++) {
      her.hp = 5;
      her.pos = px(600);
      place(s, 1, 'hm.1975.ranged', facing(px(600), px(10)), 1).stunUntil = FOREVER;
      const events = run(s, sec(2.5));
      expect(of(events, 'promoted').length, `promotion ${i}`).toBe(i <= PROMOTE.max ? 1 : 0);
      if (i === 1) expect(her.hp).toBe(unitDef(her.def).hp);
    }
    her.pos = px(600);
    const sack = place(s, 1, 'hm.1975.heavy', facing(px(600), px(10)), LOTS);
    sack.stunUntil = FOREVER;
    expect(hits(run(s, sec(2)), sack.id)[0]).toBe(Math.floor((base * (100 + PROMOTE.dmgPercent * PROMOTE.max)) / 100));
  });

  it('whoever holds someone up does it once, shorter for the big ones, and nobody can be kept standing for good', () => {
    for (const [f, era, id] of [['zuidas', 1, 'za.2025.light'], ['toeristen', 0, 'tr.1975.light'], ['rotterdam', 2, 'rt.2050.light']] as const) {
      for (const [slot, ticks] of [[1, HOLD.ticks], [2, HOLD.bigTicks]] as const) {
        const s = setup(f, 'havermelk', era);
        for (let i = 0; i < 6; i++) place(s, 0, id, px(600) - (i >> 1) * CONTACT_GAP, LOTS, i % 3);
        const foe = place(s, 1, FACTIONS.havermelk.eras[era]!.units[slot]!.id, facing(px(600), px(10)), LOTS);
        let stood = 0;
        const events: SimEvent[] = [];
        for (let t = 0; t < sec(12); t++) {
          events.push(...run(s, 1));
          if (foe.stunUntil > s.tick) stood++;
        }
        const held = of(events, 'held').filter((e) => e.id === foe.id);
        expect(held.length, id).toBeGreaterThan(0);
        expect(held.every((e) => e.ticks === ticks), id).toBe(true);
        expect(stood, `${id} times six still leaves it room to fight`).toBeLessThan(sec(12) * 0.45);
      }
    }
  });

  it('De Stagebot goes down with a burn-out, Rolkoffer-Rita leaves her case', () => {
    const s = setup('zuidas', 'havermelk', 2);
    const bot = place(s, 0, 'za.2050.light', px(600), 1);
    bot.stunUntil = FOREVER;
    const foe = place(s, 1, 'hm.2050.heavy', facing(px(600), px(10)), LOTS);
    const events = run(s, sec(4));
    expect(of(events, 'farewell').map((e) => e.ids)).toEqual([[foe.id]]);
    expect(hits(events, foe.id)).toContain(unitDef('za.2050.light').farewell!.dmg);

    const t = setup('toeristen', 'havermelk', 1);
    const rita = place(t, 0, 'tr.2025.light', px(600), 1);
    rita.stunUntil = FOREVER;
    const other = place(t, 1, 'hm.2025.heavy', facing(px(600), px(10)), LOTS);
    let still = 0;
    for (let i = 0; i < sec(5); i++) {
      run(t, 1);
      if (!unit(t, 0, rita.id) && other.stunUntil > t.tick) still++;
    }
    expect(still).toBeGreaterThan(LUGGAGE.dazeTicks - 3);
    expect(still).toBeLessThanOrEqual(LUGGAGE.dazeTicks);
  });

  it('De Nachtploeg is relieved by one colleague, who is not relieved in turn', () => {
    const s = setup('gasten', 'havermelk');
    const first = place(s, 0, 'gs.1975.light', px(700), 1);
    first.stunUntil = FOREVER;
    place(s, 1, 'hm.1975.heavy', facing(px(700), px(10)), LOTS);
    const events = run(s, sec(40));
    expect(of(events, 'relieved').map((e) => e.id)).toEqual([first.id]);
    const colleague = unitDef('gs.1975.light').relief!.unit;
    expect(unitDef(colleague).relief).toBeUndefined();
    expect(unitDef(colleague).hp).toBe(Math.round((STATS['1975'].light.hp * RELIEF.hp) / 100));
  });

  it("De Gastvrouw's slipper flies over everyone at a thrower, and stays on her foot when there is none", () => {
    const s = setup('gasten', 'havermelk', 1);
    const her = place(s, 0, 'gs.2025.light', px(600), LOTS);
    const wall = place(s, 1, 'hm.2025.heavy', facing(px(600), px(10)), LOTS);
    wall.stunUntil = FOREVER;
    expect(of(run(s, sec(3)), 'toss').filter((e) => e.id === her.id)).toEqual([]);
    const thrower = place(s, 1, 'hm.2025.ranged', facing(px(600), px(110)), LOTS);
    thrower.stunUntil = FOREVER;
    const events = run(s, sec(3));
    expect(of(events, 'toss').filter((e) => e.id === her.id).length).toBeGreaterThan(0);
    expect(hits(events, thrower.id)).toContain(her && unitDef(her.def).toss!.dmg);
  });

  it('whoever De Kapbot has shaved does half its damage for a while', () => {
    const s = setup('gasten', 'havermelk', 2);
    place(s, 0, 'gs.2050.light', px(600), LOTS);
    const foe = place(s, 1, 'hm.2050.heavy', facing(px(600), px(10)), LOTS);
    const target = s.sides[0].units[0]!;
    const events = run(s, sec(8));
    expect(of(events, 'shaved').some((e) => e.id === foe.id)).toBe(true);
    expect(hits(events, target.id)).toContain(Math.floor((unitDef(foe.def).dmg * HAIRCUT.dmgPercent) / 100));
  });

  it('nothing hurts De Tijdslot-hosser in the time slot his first blow opens', () => {
    const s = setup('carnaval', 'havermelk', 2);
    const he = place(s, 0, 'cv.2050.light', px(600), LOTS);
    place(s, 1, 'hm.2050.heavy', facing(px(600), px(10)), LOTS);
    let events: SimEvent[] = [];
    while (of(events, 'booked').length === 0) events = run(s, 1);
    const hp = he.hp;
    run(s, TIMESLOT.ticks - 1);
    expect(he.hp).toBe(hp);
    const after = run(s, sec(12));
    expect(hits(after, he.id).length).toBeGreaterThan(0);
    expect(of(after, 'booked'), 'one booking per person').toEqual([]);
  });

  it('Bootwerker Aad puts his shoulder to it now and then: harder, and the enemy goes back', () => {
    const s = setup('rotterdam', 'havermelk');
    const aad = place(s, 0, 'rt.1975.light', px(600), LOTS);
    const foe = place(s, 1, 'hm.1975.ranged', facing(px(600), px(10)), LOTS);
    foe.stunUntil = FOREVER;
    const before = foe.pos;
    const first = run(s, unitDef(aad.def).windup + 1);
    const dmg = unitDef(aad.def).dmg;
    expect(hits(first, foe.id)).toEqual([Math.floor((dmg * SHOULDER.dmgPercent) / 100)]);
    expect(foe.pos).toBe(before - SHOULDER.shove);
    const next = hits(run(s, SHOULDER.every - 5), foe.id);
    expect(next.every((h) => h === dmg), 'and then ordinary blows until he is ready again').toBe(true);
  });

  it('the more Hossers together, the harder each of them hits', () => {
    const blow = (many: number): number => {
      const s = setup('carnaval', 'havermelk');
      for (let i = 0; i < many; i++) place(s, 0, 'cv.1975.light', px(600) - i * CONTACT_GAP, LOTS, 1);
      const foe = place(s, 1, 'hm.1975.ranged', facing(px(600), px(10)), LOTS);
      foe.stunUntil = FOREVER;
      return hits(run(s, 40), foe.id)[0]!;
    };
    expect(blow(1)).toBe(unitDef('cv.1975.light').dmg);
    expect(blow(3)).toBeGreaterThan(blow(2));
    expect(blow(2)).toBeGreaterThan(blow(1));
  });
});
