import { describe, expect, it } from 'vitest';
import { EIERBAL, KLEI, LANE, PEERD, SPECIAL, STATS, STUT, px, sec } from '../src/defs/balance.ts';
import { FACTIONS, eraOf, unitDef } from '../src/defs/index.ts';
import type { FactionId } from '../src/defs/types.ts';
import type { Side, SimEvent, SimState, Unit } from '../src/sim/types.ts';
import { act, match, place, rich, run, unit } from './helpers.ts';

/**
 * Grunnen's rules (sim/grunnen.ts): Rooier Reint's clay, 't Peerd that gets up
 * again, the student's eierbal, Stut-Stiena's prop, and the three specials of
 * kinds of their own: De Bietenlucht (stench), Er gaat niets boven Groningen
 * (ceiling) and De Beving (quake), which the owner wanted to hurt its own side
 * as well.
 */

const LOTS = 1_000_000;
const FOREVER = 1e9;
const SPECIAL_CMD = { t: 'special' } as const;
const SEATS = [0, 1] as const;

/** Grunnen in `seat`, someone else across from it, both in `era`. */
function setup(seat: Side, foe: FactionId, era = 0): SimState {
  const s = match(seat === 0 ? ['groningen', foe] : [foe, 'groningen']);
  for (const x of SEATS) {
    s.sides[x].era = era;
    s.sides[x].baseHp = s.sides[x].baseMaxHp = eraOf(s.sides[x].faction, era).baseHp;
  }
  return s;
}

const facing = (pos: number, gap: number): number => LANE - pos - gap;

const of = <T extends SimEvent['t']>(events: readonly SimEvent[], t: T): Extract<SimEvent, { t: T }>[] =>
  events.filter((e): e is Extract<SimEvent, { t: T }> => e.t === t);

const hits = (events: readonly SimEvent[], id: number): number[] => of(events, 'hit').filter((e) => e.id === id).map((e) => e.amount);

/** Puts a unit down that does nothing at all. */
function dummy(s: SimState, side: Side, def: string, pos: number, hp = LOTS, row = 1): Unit {
  const u = place(s, side, def, pos, hp, row);
  u.stunUntil = FOREVER;
  return u;
}

describe('oersterk, geen haast', () => {
  it('every unit but the super has more hit points than the table and walks slower', () => {
    for (const era of FACTIONS.groningen.eras) {
      for (const u of era.units) {
        if (u.role === 'super') continue;
        const plain = STATS[era.key][u.role]!;
        expect(u.hp, u.id).toBeGreaterThan(plain.hp * 1.2);
        expect(u.speed, u.id).toBeLessThan(plain.speed);
      }
    }
  });

  it('its light units get nothing beyond that: no harder blow, no better dodge', () => {
    for (const era of FACTIONS.groningen.eras) {
      const light = era.units[0]!;
      const plain = STATS[era.key].light;
      expect(light.dmg, light.id).toBe(plain.dmg);
      expect(light.dodge, light.id).toBe(plain.dodge);
      expect(light.cost, light.id).toBeGreaterThanOrEqual(plain.cost);
    }
  });
});

describe('Rooier Reint stands in clay', () => {
  for (const seat of SEATS) {
    const foe: Side = seat === 0 ? 1 : 0;
    it(`the first to strike him up close cannot walk for a while, but can still fight (seat ${seat})`, () => {
      const s = setup(seat, 'achterhoek');
      const reint = dummy(s, seat, 'gr.1975.light', px(500));
      const hitter = place(s, foe, 'ah.1975.heavy', facing(px(500), px(10)), LOTS);
      const def = unitDef(hitter.def);
      expect(of(run(s, def.windup + 2), 'clayed').map((e) => e.id)).toEqual([hitter.id]);
      const until = hitter.clayUntil!;
      expect(until - s.tick).toBeGreaterThan(KLEI.ticks - 5);
      expect(until - s.tick).toBeLessThanOrEqual(KLEI.ticks);
      // Its blows go on at their own pace: the next one is as far off as without the clay.
      const next = of(run(s, def.windup + def.recover + 1), 'strike').filter((e) => e.id === hitter.id);
      expect(next.length).toBe(1);
      expect(hitter.clayUntil, 'the clay comes off his boots once').toBe(until);
      // With Reint out of the way it still does not get anywhere until the clay lets go.
      reint.hp = 0;
      run(s, 2);
      const at = hitter.pos;
      if (s.tick < until - 3) {
        run(s, until - s.tick - 2);
        expect(hitter.pos).toBe(at);
      }
      run(s, sec(3));
      expect(hitter.pos).toBeGreaterThan(at);
    });
  }

  it('his boots are clean after that: the next one walks free', () => {
    const s = setup(0, 'achterhoek');
    const reint = dummy(s, 0, 'gr.1975.light', px(500));
    const first = place(s, 1, 'ah.1975.heavy', facing(px(500), px(10)), LOTS);
    run(s, unitDef(first.def).windup + 2);
    expect(reint.tricked).toBe(true);
    first.hp = 0;
    const second = place(s, 1, 'ah.1975.heavy', facing(px(500), px(10)), LOTS, 2);
    run(s, sec(4));
    expect(second.clayUntil).toBeUndefined();
  });

  it('a thrower stays clean', () => {
    const s = setup(0, 'achterhoek');
    const reint = dummy(s, 0, 'gr.1975.light', px(500));
    const thrower = place(s, 1, 'ah.1975.ranged', facing(px(500), px(150)), LOTS);
    const events = run(s, sec(6));
    expect(hits(events, reint.id).length).toBeGreaterThan(0);
    expect(thrower.clayUntil).toBeUndefined();
  });

  it('and so does whoever shrugs specials off', () => {
    const s = setup(0, 'achterhoek', 2);
    dummy(s, 0, 'gr.1975.light', px(500));
    const giant = place(s, 1, 'ah.2050.super', facing(px(500), px(10)), LOTS);
    run(s, unitDef(giant.def).windup + 4);
    expect(giant.clayUntil).toBeUndefined();
  });
});

describe("'t Peerd van Ome Loeks is dood", () => {
  it('and gets up once, with part of its hit points', () => {
    const s = setup(0, 'zuidas');
    const horse = place(s, 0, 'gr.1975.heavy', px(500), 1);
    place(s, 1, 'za.1975.heavy', facing(px(500), px(10)), LOTS);
    const events = run(s, sec(30));
    expect(of(events, 'respawned').filter((e) => e.id === horse.id).length).toBe(1);
    expect(unit(s, 0, horse.id), 'the second time is the last').toBeUndefined();
    expect(PEERD.hpPercent).toBeLessThan(50);
  });

  it('the cyclists and the farm on springs have no such luck', () => {
    expect(unitDef('gr.2025.heavy').respawn).toBeUndefined();
    expect(unitDef('gr.2050.heavy').respawn).toBeUndefined();
  });
});

describe('De Eeuwige Student eats an eierbal', () => {
  const full = unitDef('gr.2025.light').hp;

  it('once, when nearly beaten, and stands still to chew', () => {
    const s = setup(0, 'zuidas', 1);
    const low = Math.floor((full * EIERBAL.belowPercent) / 100) - 5;
    const student = place(s, 0, 'gr.2025.light', px(300), low);
    const at = student.pos;
    const first = of(run(s, 1), 'snacked');
    expect(first.map((e) => e.id)).toEqual([student.id]);
    expect(student.hp).toBe(Math.min(full, low + Math.floor((full * EIERBAL.healPercent) / 100)));
    run(s, EIERBAL.chewTicks - 2);
    expect(student.pos).toBe(at);
    student.hp = low;
    expect(of(run(s, sec(3)), 'snacked'), 'there was only one in the pocket').toEqual([]);
  });

  it('not while he can still take it, and never above his full hit points', () => {
    const s = setup(0, 'zuidas', 1);
    const fine = place(s, 0, 'gr.2025.light', px(300), Math.ceil((full * EIERBAL.belowPercent) / 100));
    expect(of(run(s, 10), 'snacked')).toEqual([]);
    fine.hp = Math.floor((full * EIERBAL.belowPercent) / 100) - 1;
    run(s, 1);
    expect(fine.hp).toBeLessThanOrEqual(full);
  });
});

describe('Stut-Stiena props up the big ones', () => {
  it('a bigger unit next to her takes part of every hit, for a while', () => {
    const s = setup(0, 'zuidas', 2);
    const stiena = place(s, 0, 'gr.2050.light', px(500), LOTS);
    const farm = dummy(s, 0, 'gr.2050.heavy', px(520));
    const foe = place(s, 1, 'za.2050.heavy', facing(px(520), px(10)), LOTS);
    const events = run(s, unitDef(foe.def).windup + 2);
    expect(of(events, 'propped').map((e) => [e.id, e.by])).toEqual([[farm.id, stiena.id]]);
    expect(hits(events, farm.id)).toEqual([Math.floor((unitDef(foe.def).dmg * STUT.percent) / 100)]);
  });

  it('never herself, never another light unit, and not with nobody around to fight', () => {
    const s = setup(0, 'zuidas', 2);
    place(s, 0, 'gr.2050.light', px(500), LOTS);
    place(s, 0, 'gr.2050.light', px(480), LOTS, 2);
    place(s, 1, 'za.2050.heavy', facing(px(520), px(40)), LOTS);
    expect(of(run(s, sec(5)), 'propped')).toEqual([]);

    const quiet = setup(0, 'zuidas', 2);
    place(quiet, 0, 'gr.2050.light', px(100), LOTS);
    place(quiet, 0, 'gr.2050.heavy', px(120), LOTS);
    place(quiet, 1, 'za.2050.heavy', 0, LOTS);
    expect(of(run(quiet, 5), 'propped')).toEqual([]);
  });

  it('she needs a moment before the next one, and two of them do not prop the same unit', () => {
    const s = setup(0, 'zuidas', 2);
    dummy(s, 0, 'gr.2050.heavy', px(520));
    for (const row of [0, 2]) place(s, 0, 'gr.2050.light', px(500), LOTS, row);
    dummy(s, 1, 'za.2050.heavy', facing(px(520), px(40)));
    const events = run(s, STUT.every);
    const by = of(events, 'propped').map((e) => e.by);
    expect(by.length).toBe(2);
    expect(new Set(by).size, 'each of them once').toBe(2);
  });
});

describe('De Bietenlucht', () => {
  for (const seat of SEATS) {
    const foe: Side = seat === 0 ? 1 : 0;
    it(`enemies do half their damage while it hangs there, and Grunnen smells nothing (seat ${seat})`, () => {
      const s = setup(seat, 'zuidas');
      rich(s, seat);
      const mine = place(s, seat, 'gr.1975.heavy', px(600), LOTS);
      const theirs = place(s, foe, 'za.1975.heavy', facing(px(600), px(10)), LOTS);
      const events = act(s, seat, SPECIAL_CMD);
      expect(of(events, 'stunk')).toEqual([{ t: 'stunk', side: foe, ids: [theirs.id], ticks: SPECIAL.bietenlucht.ticks }]);
      const fight = run(s, SPECIAL.bietenlucht.ticks - 2);
      const half = Math.floor((unitDef(theirs.def).dmg * SPECIAL.bietenlucht.dmgPercent) / 100);
      expect(new Set(hits(fight, mine.id))).toEqual(new Set([half]));
      expect(new Set(hits(fight, theirs.id))).toEqual(new Set([unitDef(mine.def).dmg]));
      const later = run(s, sec(6));
      expect(hits(later, mine.id)).toContain(unitDef(theirs.def).dmg);
    });
  }

  it('a super unit has smelled worse', () => {
    const s = setup(0, 'achterhoek', 2);
    s.sides[0].era = 0;
    rich(s, 0);
    const giant = place(s, 1, 'ah.2050.super', px(300), LOTS);
    act(s, 0, SPECIAL_CMD);
    expect(giant.stinkUntil).toBeUndefined();
  });
});

describe('Er gaat niets boven Groningen', () => {
  for (const seat of SEATS) {
    const foe: Side = seat === 0 ? 1 : 0;
    it(`throws and turret shots drop out of the air, blows do not (seat ${seat})`, () => {
      const s = setup(seat, 'zuidas', 1);
      rich(s, seat);
      const mine = dummy(s, seat, 'gr.2025.heavy', LANE - px(350));
      place(s, foe, 'za.2025.ranged', facing(LANE - px(350), px(120)), LOTS);
      s.sides[foe].turrets[0] = { def: eraOf('zuidas', 1).turret.id, level: 1, cd: 0, value: 0 };
      act(s, seat, SPECIAL_CMD);
      const events = run(s, SPECIAL.nietsBoven.ticks - 2);
      expect(of(events, 'turretFire').length).toBeGreaterThan(0);
      expect(of(events, 'grounded').length).toBeGreaterThan(1);
      expect(hits(events, mine.id)).toEqual([]);
      const bruiser = place(s, foe, 'za.2025.heavy', facing(LANE - px(350), px(10)), LOTS);
      s.sides[seat].ceilingUntil = FOREVER;
      expect(hits(run(s, sec(3)), mine.id)).toContain(unitDef(bruiser.def).dmg);
    });
  }

  it('covers the base, and drones as well', () => {
    const s = setup(0, 'achterhoek', 1);
    rich(s, 0);
    place(s, 1, 'ah.2025.ranged', LANE - px(100), LOTS);
    act(s, 0, SPECIAL_CMD);
    const full = s.sides[0].baseHp;
    s.barrages.push({ id: s.nextId++, side: 1, rig: 'special_zwerm', left: 3, every: 10, timer: 1, dmg: 50 });
    const events = run(s, sec(5));
    expect(of(events, 'grounded').length).toBeGreaterThan(3);
    expect(s.sides[0].baseHp).toBe(full);
  });

  it('is over when it is over', () => {
    const s = setup(0, 'zuidas', 1);
    rich(s, 0);
    const mine = dummy(s, 0, 'gr.2025.heavy', px(500));
    place(s, 1, 'za.2025.ranged', facing(px(500), px(120)), LOTS);
    act(s, 0, SPECIAL_CMD);
    run(s, SPECIAL.nietsBoven.ticks);
    expect(hits(run(s, sec(5)), mine.id).length).toBeGreaterThan(0);
  });
});

describe('De Beving', () => {
  for (const seat of SEATS) {
    const foe: Side = seat === 0 ? 1 : 0;
    it(`hits everyone on the lane alike, its own side too (seat ${seat})`, () => {
      const s = setup(seat, 'zuidas', 2);
      rich(s, seat);
      const mine = place(s, seat, 'gr.2050.heavy', px(300), LOTS);
      const theirs = place(s, foe, 'za.2050.heavy', px(300), LOTS);
      const events = act(s, seat, SPECIAL_CMD);
      for (const u of [mine, theirs]) {
        expect(LOTS - u.hp).toBe(SPECIAL.beving.dmg);
        expect(u.stunUntil).toBe(s.tick - 1 + SPECIAL.beving.ticks);
      }
      for (const x of SEATS) expect(s.sides[x].baseMaxHp - s.sides[x].baseHp).toBe(SPECIAL.beving.baseDmg);
      expect(of(events, 'quaked').length).toBe(1);
    });
  }

  it('silences the turrets of both sides for a while', () => {
    const s = setup(0, 'zuidas', 2);
    rich(s, 0);
    for (const x of SEATS) {
      s.sides[x].turrets[0] = { def: eraOf(s.sides[x].faction, 2).turret.id, level: 1, cd: 0, value: 0 };
      dummy(s, x, 'za.2050.heavy', LANE - px(250));
    }
    act(s, 0, SPECIAL_CMD);
    expect(of(run(s, SPECIAL.beving.quietTicks - 2), 'turretFire')).toEqual([]);
    expect(new Set(of(run(s, sec(4)), 'turretFire').map((e) => e.side))).toEqual(new Set([0, 1]));
  });

  it('super units stand through it', () => {
    const s = setup(0, 'achterhoek', 2);
    rich(s, 0);
    const tower = place(s, 0, 'gr.2050.super', px(300));
    const giant = place(s, 1, 'ah.2050.super', px(300));
    act(s, 0, SPECIAL_CMD);
    for (const u of [tower, giant]) {
      expect(u.hp).toBe(unitDef(u.def).hp);
      expect(u.stunUntil).toBe(0);
    }
  });

  it('cracks a wall but never brings it down, not even two on the same tick', () => {
    const s = match(['groningen', 'groningen']);
    for (const x of SEATS) {
      s.sides[x].era = 2;
      s.sides[x].baseHp = SPECIAL.beving.baseDmg + 100;
      rich(s, x);
    }
    run(s, 1, [{ tick: s.tick, side: 0, cmd: SPECIAL_CMD }, { tick: s.tick, side: 1, cmd: SPECIAL_CMD }]);
    expect([s.sides[0].baseHp, s.sides[1].baseHp]).toEqual([1, 1]);
    expect(s.winner).toBeNull();
  });

  it('can finish its own weak units: that is the price', () => {
    const s = setup(0, 'zuidas', 2);
    rich(s, 0);
    const weak = place(s, 0, 'gr.2050.light', px(300), 10);
    act(s, 0, SPECIAL_CMD);
    run(s, 1);
    expect(unit(s, 0, weak.id)).toBeUndefined();
  });
});
