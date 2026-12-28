import { LANE } from '../defs/balance.ts';
import { unitDef } from '../defs/index.ts';
import type { SpecialDef } from '../defs/types.ts';
import { frontUnit } from './lane.ts';
import { BASE, SIDES, other, type Damage, type Side, type SimEvent, type SimState, type Unit } from './types.ts';

/**
 * Grunnen's rules (docs/factions.md, section 9), 28 December 2026. The quake
 * that also hurts its own side is the owner's, and so is the name of the
 * ceiling; the rest is mine.
 *
 * - Clay (Rooier Reint): the first to strike him up close is stuck, with the damage, at the end of the tick.
 * - A snack (De Eeuwige Student): nearly beaten, he eats an eierbal first. Touches only himself.
 * - A prop (Stut-Stiena): a bigger unit of her own takes half for a while. Touches only her own side.
 * - De Bietenlucht (stench): enemy units do half their damage, read where damage is worked out.
 * - Er gaat niets boven Groningen (ceiling): read where throws, shots and drones land.
 * - De Beving (quake): the same for both sides, all of it on the damage list or on both sides' turrets.
 */

/**
 * Unit `u` of `side` strikes `target` up close. If that one still has clay on its boots, `u` is stuck in it from the
 * end of this tick: it stands where it stands, and can still fight. Once per Reint, and only the feet: with clay for
 * every blow, and half pace for the arms too, his kind alone beat heavy units with throwers behind them every time.
 */
export function clayOn(side: Side, u: Unit, target: Unit, dmg: Damage[]): void {
  const clay = unitDef(target.def).clay;
  if (!clay || target.tricked || target.hp <= 0 || unitDef(u.def).immune) return;
  target.tricked = true;
  dmg.push({ side, unit: u.id, amount: 0, clay: clay.ticks });
}

/** Whoever of `side` is nearly beaten and still has a snack eats it now, standing still. */
export function eatSnacks(s: SimState, side: Side, events: SimEvent[]): void {
  for (const u of s.sides[side].units) {
    const def = unitDef(u.def);
    if (!def.snack || u.tricked || u.hp <= 0 || u.hp * 100 >= def.hp * def.snack.belowPercent) continue;
    u.tricked = true;
    const before = u.hp;
    u.hp = Math.min(def.hp, u.hp + Math.floor((def.hp * def.snack.healPercent) / 100));
    u.stunUntil = Math.max(u.stunUntil, s.tick + def.snack.chewTicks);
    events.push({ t: 'snacked', side, id: u.id, amount: u.hp - before });
  }
}

/** Every Stut-Stiena whose hands are free props up the nearest bigger unit of her own, once the enemy is near enough for it to matter. */
export function setProps(s: SimState, side: Side, events: SimEvent[]): void {
  const me = s.sides[side];
  const foe = frontUnit(s.sides[other(side)].units);
  if (!foe) return;
  for (const u of me.units) {
    const { prop } = unitDef(u.def);
    if (!prop || u.stunUntil > s.tick || s.tick < (u.trickAt ?? 0)) continue;
    let best: Unit | undefined;
    for (const x of me.units) {
      if (unitDef(x.def).role === 'light' || x.hp <= 0 || (x.proppedUntil ?? 0) > s.tick) continue;
      if (Math.abs(x.pos - u.pos) > prop.reach || LANE - x.pos - foe.pos > 2 * prop.reach) continue;
      if (!best || Math.abs(x.pos - u.pos) < Math.abs(best.pos - u.pos) || (Math.abs(x.pos - u.pos) === Math.abs(best.pos - u.pos) && x.pos > best.pos)) best = x;
    }
    if (!best) continue;
    u.trickAt = s.tick + prop.every;
    best.proppedUntil = s.tick + prop.ticks;
    best.proppedPercent = prop.percent;
    events.push({ t: 'propped', side, id: best.id, by: u.id, ticks: prop.ticks });
  }
}

/** The share of a hit that lands on this unit: all of it, or less with a prop under it. */
export function propped(s: SimState, u: Pick<Unit, 'proppedUntil' | 'proppedPercent'>, amount: number): number {
  return (u.proppedUntil ?? 0) > s.tick ? Math.floor((amount * (u.proppedPercent ?? 100)) / 100) : amount;
}

/** Every enemy unit on the lane that can be bothered at all holds its nose. */
export function stink(s: SimState, side: Side, def: Extract<SpecialDef, { kind: 'stench' }>, events: SimEvent[]): void {
  const foe = other(side);
  const ids: number[] = [];
  for (const u of s.sides[foe].units) {
    if (unitDef(u.def).immune) continue;
    u.stinkUntil = s.tick + def.ticks;
    u.stinkPercent = def.dmgPercent;
    ids.push(u.id);
  }
  events.push({ t: 'stunk', side: foe, ids, ticks: def.ticks });
}

/** True while nothing gets over the heads of `side`: throws, shots and drones drop out of the air. */
export function nothingAbove(s: SimState, side: Side): boolean {
  return s.sides[side].ceilingUntil > s.tick;
}

/** The ground shakes, for everyone. What it does to units and bases lands at the end of the tick; turrets fall silent at once, both sides' alike. */
export function quake(s: SimState, side: Side, def: Extract<SpecialDef, { kind: 'quake' }>, dmg: Damage[], events: SimEvent[]): void {
  for (const who of SIDES) {
    const it = s.sides[who];
    for (const u of it.units) if (!unitDef(u.def).immune) dmg.push({ side: who, unit: u.id, amount: def.dmg, freeze: def.ticks });
    for (const r of it.riders) dmg.push({ side: who, unit: r.id, amount: def.dmg });
    // A crack, not the end: with one hit point left there is still a wall.
    dmg.push({ side: who, unit: BASE, amount: def.baseDmg, crack: true });
    for (const t of it.turrets) if (t) t.shakenUntil = s.tick + def.quietTicks;
  }
  events.push({ t: 'quaked', side, ticks: def.ticks, quiet: def.quietTicks });
}
