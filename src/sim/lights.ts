import { HOLD, LANE } from '../defs/balance.ts';
import { turretDef, unitDef } from '../defs/index.ts';
import type { UnitDef } from '../defs/types.ts';
import { randInt } from './rng.ts';
import { turretRange } from './turrets.ts';
import { SIDES, other, type Damage, type Side, type SimEvent, type SimState, type Unit } from './types.ts';

/**
 * What makes a light unit worth its place, 28 December 2026. The owner: "The
 * light melee unit is almost useless in all cases", so it dodges a quarter of
 * the blows it takes up close, and "the Q units all should have an extra funny
 * mechanic". Which unit does what is mine (defs/balance.ts, docs/factions.md).
 *
 * Like everything on the lane these are mirrored. A unit only changes its own
 * side directly; what it does to the enemy goes onto the damage list and lands
 * at the end of the tick. Chance is the one thing here that could favour a
 * side, so each side draws from a stream of its own (SideState.luck), and both
 * streams start the same.
 *
 * - Dodging: a blow up close misses a light unit one time in four. A throw, a
 *   turret or a special never does, and neither does a blow on a unit that
 *   stands stunned.
 * - Squatting (Kraker Sjors): once, the best enemy turret that can reach him is silent.
 * - An extra life (VR-Vik): beaten once, he gets up again.
 * - Giants (the Mepperinks): more damage to heavies and super units.
 * - Mud (Quadink): now and then a blow blinds the enemy throwers near him.
 * - A career (De jongste bediende): every unit she beats heals her and makes her stronger.
 * - Holding up (Bodywarmer-Bas, Rugzak-Robin, De Poetsrobot): the first enemy hit stands still.
 * - A farewell (De Stagebot, Rolkoffer-Rita): beaten, it hurts or stops whoever is near.
 * - The next shift (De Nachtploeg): beaten, a colleague comes out of the gate.
 * - A haircut (De Kapbot): whoever it hits does less damage for a while.
 * - A crowd (De Hosser): stronger for every other one near him.
 * - A time slot (De Tijdslot-hosser): nothing hurts him for a while after his first blow.
 * - A shoulder (Bootwerker Aad): now and then his blow lands twice as hard and pushes the enemy back.
 */

/** Whether unit `u` of `side` ducks a blow up close. Draws from its own side's luck, and only for a unit that can dodge right now. */
export function dodges(s: SimState, side: Side, u: Unit): boolean {
  const chance = unitDef(u.def).dodge;
  if (chance <= 0 || u.hp <= 0 || u.stunUntil > s.tick) return false;
  const holder = { rng: s.sides[side].luck };
  const roll = randInt(holder, 100);
  s.sides[side].luck = holder.rng;
  return roll < chance;
}

/** What a unit's own trick makes of the damage it does: a career, a crowd, or the shame of a bad haircut. */
export function trickedDamage(s: SimState, side: Side, u: Unit, def: UnitDef, amount: number): number {
  let percent = 100;
  if (def.promote) percent += def.promote.dmgPercent * (u.rank ?? 0);
  if (def.crowd) {
    const { reach, dmgPercent, max } = def.crowd;
    const near = s.sides[side].units.filter((x) => x !== u && x.def === u.def && x.hp > 0 && Math.abs(x.pos - u.pos) <= reach).length;
    percent += dmgPercent * Math.min(max, near);
  }
  if ((u.shyUntil ?? 0) > s.tick) percent = Math.floor((percent * (u.shyPercent ?? 100)) / 100);
  // With a hand over its nose it fights with the other one (sim/grunnen.ts).
  if ((u.stinkUntil ?? 0) > s.tick) percent = Math.floor((percent * (u.stinkPercent ?? 100)) / 100);
  return Math.floor((amount * percent) / 100);
}

/** Whether Bootwerker Aad puts his shoulder into this blow: he is ready, and `target` can be shoved. */
function shoulders(s: SimState, u: Unit, def: UnitDef, target: Unit): boolean {
  return def.shoulder !== undefined && s.tick >= (u.trickAt ?? 0) && (target.steadyUntil ?? 0) <= s.tick && !unitDef(target.def).immune;
}

/** What a blow of `amount` does to `target`: more on a heavy or a super unit, for whoever is made for those, and more with a shoulder behind it. */
export function blowOn(s: SimState, u: Unit, def: UnitDef, target: Unit, amount: number): number {
  const role = unitDef(target.def).role;
  if (def.giant && (role === 'heavy' || role === 'super')) return Math.floor((amount * def.giant.dmgPercent) / 100);
  if (def.shoulder && shoulders(s, u, def, target)) return Math.floor((amount * def.shoulder.dmgPercent) / 100);
  return amount;
}

/**
 * What else a light unit's blow does to the unit it lands on, as fields of its
 * damage. Whether it lands is only known at the end of the tick, so a trick
 * that can be used once is marked as used there (landed()).
 */
export function blowTricks(s: SimState, u: Unit, def: UnitDef, target: Unit): Partial<Damage> {
  const out: Partial<Damage> = {};
  if (def.promote || def.hold || def.shoulder) out.from = u.id;
  // Whoever just had one of these stands firm for a moment, or a crowd could keep it standing there forever.
  const firm = (target.steadyUntil ?? 0) > s.tick;
  const role = unitDef(target.def).role;
  if (def.hold && !u.tricked && !firm && target.stunUntil <= s.tick) out.hold = role === 'heavy' || role === 'super' ? def.hold.bigTicks : def.hold.ticks;
  if (def.shoulder && shoulders(s, u, def, target)) {
    out.shove = def.shoulder.shove;
    out.steady = def.shoulder.steady;
  }
  if (def.haircut) out.haircut = { ...def.haircut };
  return out;
}

/** A blow with tricks in it has landed on unit `u` of `d.side`: they take hold, and whoever struck it has used them. */
export function landed(s: SimState, d: Damage, u: Unit, events: SimEvent[]): void {
  const by = d.from === undefined ? undefined : s.sides[other(d.side)].units.find((x) => x.id === d.from);
  if (d.hold) {
    u.stunUntil = Math.max(u.stunUntil, s.tick + d.hold);
    u.steadyUntil = s.tick + d.hold + HOLD.steady;
    if (by) by.tricked = true;
    events.push({ t: 'held', side: d.side, id: u.id, ticks: d.hold, by: by?.def ?? '' });
  }
  if (d.steady) {
    u.steadyUntil = s.tick + d.steady;
    const shoulder = by && unitDef(by.def).shoulder;
    if (by && shoulder) by.trickAt = s.tick + shoulder.every;
  }
  if (d.haircut) {
    const fresh = (u.shyUntil ?? 0) <= s.tick;
    u.shyUntil = s.tick + d.haircut.ticks;
    u.shyPercent = d.haircut.dmgPercent;
    if (fresh) events.push({ t: 'shaved', side: d.side, id: u.id, ticks: d.haircut.ticks });
  }
}

/** Quadink's wheels spin as he strikes: the enemy throwers near him get mud in their eyes, at the end of the tick. */
export function slingMud(s: SimState, side: Side, u: Unit, def: UnitDef, dmg: Damage[], events: SimEvent[]): void {
  if (!def.mud || s.tick < (u.trickAt ?? 0)) return;
  const foe = other(side);
  const near = s.sides[foe].units.filter((f) => {
    const theirs = unitDef(f.def);
    return theirs.role === 'ranged' && !theirs.immune && LANE - u.pos - f.pos <= def.mud!.reach;
  });
  if (near.length === 0) return;
  u.trickAt = s.tick + def.mud.every;
  for (const f of near) dmg.push({ side: foe, unit: f.id, amount: 0, mud: def.mud.ticks });
  events.push({ t: 'mudslung', side, id: u.id, ids: near.map((f) => f.id), ticks: def.mud.ticks });
}

/** De Tijdslot-hosser strikes his first blow: his time slot starts now. */
export function openTimeslot(s: SimState, side: Side, u: Unit, def: UnitDef, events: SimEvent[]): void {
  if (!def.timeslot || u.slotUntil !== undefined) return;
  u.slotUntil = s.tick + def.timeslot.ticks;
  events.push({ t: 'booked', side, id: u.id, ticks: def.timeslot.ticks });
}

/** True while nothing can hurt this unit. */
export function untouchable(s: SimState, u: Unit): boolean {
  return (u.slotUntil ?? 0) > s.tick;
}

/**
 * Every Kraker Sjors that an enemy turret can reach squats one, the most
 * upgraded first, the nearer slot on a tie: it is silent for a while. Once a
 * life. Both sides choose from the lane as it stands before either turret
 * falls silent, so the order of the sides does not matter.
 */
export function squatTurrets(s: SimState, events: SimEvent[]): void {
  const takes = SIDES.map((side) => {
    const out: { unit: Unit; slot: number }[] = [];
    const turrets = s.sides[other(side)].turrets;
    for (const u of s.sides[side].units) {
      if (!unitDef(u.def).squat || u.tricked || u.stunUntil > s.tick) continue;
      let best = -1;
      turrets.forEach((t, slot) => {
        if (!t || (t.quietUntil ?? 0) > s.tick || t.heldBy !== undefined || out.some((o) => o.slot === slot)) return;
        if (LANE - u.pos > turretRange(turretDef(t.def), t.level)) return;
        if (best < 0 || t.level > turrets[best]!.level) best = slot;
      });
      if (best >= 0) out.push({ unit: u, slot: best });
    }
    return out;
  });
  for (const side of SIDES) {
    for (const { unit, slot } of takes[side]) {
      const { ticks } = unitDef(unit.def).squat!;
      unit.tricked = true;
      s.sides[other(side)].turrets[slot]!.quietUntil = s.tick + ticks;
      events.push({ t: 'squatted', side: other(side), slot, by: unit.id, ticks });
    }
  }
}

/** Unit `u` of `side` has no hit points left. If it has a life to spare it gets up again, dazed. Returns whether it did. */
export function getUp(s: SimState, side: Side, u: Unit, events: SimEvent[]): boolean {
  const def = unitDef(u.def);
  if (!def.respawn || u.tricked) return false;
  u.tricked = true;
  u.hp = Math.max(1, Math.floor((def.hp * def.respawn.hpPercent) / 100));
  u.stunUntil = Math.max(u.stunUntil, s.tick + def.respawn.dazeTicks);
  u.act = 'idle';
  u.actTick = 0;
  events.push({ t: 'respawned', side, id: u.id });
  return true;
}

/**
 * Whoever struck a blow this tick at a unit that is now beaten gets the credit,
 * if it is making a career: a promotion, up to the top. Two of them on the same
 * unit both get one, so the order of the blows does not matter.
 */
export function promoteAll(s: SimState, dmg: readonly Damage[], events: SimEvent[]): void {
  for (const d of dmg) {
    if (d.from === undefined || d.unit < 0 || d.dodged || d.amount <= 0) continue;
    const by = s.sides[other(d.side)].units.find((x) => x.id === d.from);
    const promote = by && unitDef(by.def).promote;
    if (!by || !promote || by.hp <= 0 || (by.rank ?? 0) >= promote.max) continue;
    const u = s.sides[d.side].units.find((x) => x.id === d.unit);
    if (!u || u.hp > 0) continue;
    by.rank = (by.rank ?? 0) + 1;
    by.hp = unitDef(by.def).hp;
    events.push({ t: 'promoted', side: other(d.side), id: by.id, rank: by.rank });
  }
}

/**
 * The units of `side` in `fallen` were beaten this tick, and both sides' ranks
 * are settled. Whoever takes its leave with a bang hurts or stops the enemy
 * units still standing near it, at the end of the next tick; whoever has a next
 * shift calls it out of the gate.
 */
export function takeLeave(s: SimState, side: Side, fallen: readonly Unit[], events: SimEvent[]): void {
  const foe = other(side);
  for (const u of fallen) {
    const def = unitDef(u.def);
    if (def.relief) {
      s.sides[side].arrivals.push({ def: def.relief.unit, leaveAt: 0 });
      events.push({ t: 'relieved', side, id: u.id });
    }
    if (!def.farewell) continue;
    const { reach, dmg, dazeTicks } = def.farewell;
    const ids: number[] = [];
    for (const f of s.sides[foe].units) {
      if (Math.abs(LANE - u.pos - f.pos) > reach) continue;
      if (dmg <= 0 && (unitDef(f.def).immune || (f.steadyUntil ?? 0) > s.tick)) continue;
      s.echoes.push({ side: foe, unit: f.id, amount: dmg, ...(dazeTicks > 0 && !unitDef(f.def).immune ? { freeze: dazeTicks } : {}) });
      ids.push(f.id);
    }
    events.push({ t: 'farewell', side, id: u.id, def: u.def, pos: u.pos, ids });
  }
}
