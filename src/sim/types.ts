import type { FactionId } from '../defs/types.ts';

/** 0 = left player, 1 = right player. */
export type Side = 0 | 1;
export const SIDES: readonly [Side, Side] = [0, 1];
export const other = (side: Side): Side => (side === 0 ? 1 : 0);

export type Command =
  | { t: 'buy'; slot: 0 | 1 | 2 | 3 }
  | { t: 'turret' }
  | { t: 'special' }
  | { t: 'eraUp' }
  | { t: 'subsidy' };

/** A command with the tick it takes effect on. A list of these is a full replay. */
export interface Stamped {
  tick: number;
  side: Side;
  cmd: Command;
}

export interface Replay {
  v: 2;
  seed: number;
  factions: [FactionId, FactionId];
  cmds: Stamped[];
}

export interface Unit {
  id: number;
  /** UnitDef id. */
  def: string;
  /** Which of the ROWS rows it marches in. 0 is furthest from the viewer. */
  row: number;
  /** Front edge, as distance from the unit's own gate. Both sides count up from 0. */
  pos: number;
  /** Position one tick ago, so the renderer can draw between ticks. */
  prevPos: number;
  hp: number;
  act: 'walk' | 'idle' | 'attack';
  /** Ticks into the current attack. The hit lands when this equals the unit's windup. */
  actTick: number;
  /** Can neither walk nor fight before this tick. */
  stunUntil: number;
  /** Bought over: it fights for the side it is listed under, not for the side that trained it. */
  turncoat: boolean;
  /** In the shot of an enemy that poses it (Influencer-Ivy): its blows do less. Worked out afresh every tick. See sim/tourists.ts. */
  posing: boolean;
  /** Tick at which it leaves the lane of its own accord, paying nobody: the day trippers when the ship's horn sounds. 0 for never. */
  leaveAt: number;
  /** Tick from which the one aboard may toss again (the beer bikes, UnitDef.toss). 0 for right away. */
  tossAt: number;
  /** The pole vaulter has used its one leap (UnitDef.vault). */
  vaulted?: true;
  /** Where the pole vaulter lands, decided this tick and carried out once both sides have decided. */
  vaultTo?: number;
  /** The enemy thrower the pole vaulter leapt at: its target for as long as that one stands within its reach. */
  prey?: number;
  /** The skater has crashed into its first enemy and goes at a normal pace from now on (UnitDef.charge). */
  charged?: true;
  /** Glued with sugar until this tick: it walks and fights at half pace (UnitDef.sticky). */
  stickyUntil?: number;
  /** Stuck in clay until this tick: its feet do not move, its arms do (UnitDef.clay, sim/grunnen.ts). */
  clayUntil?: number;
  /** Holds its nose until this tick, and does `stinkPercent` of its damage: De Bietenlucht (sim/grunnen.ts). */
  stinkUntil?: number;
  stinkPercent?: number;
  /** Stut-Stiena's prop is under it until this tick: it takes `proppedPercent` of every hit. */
  proppedUntil?: number;
  proppedPercent?: number;
  /** Tick from which it can send a throw back again (UnitDef.returns). */
  returnAt?: number;
  /** The last tick it took a blow, for a unit that grows back only when left alone (UnitDef.regrows). */
  hitAt?: number;
  /** Blows it has struck in a row without walking, for a unit whose beat speeds up (UnitDef.tempo). */
  beat?: number;
  /** Tick from which the crane may lift again (UnitDef.lift). */
  liftAt?: number;
  /** In the enemy's polonaise until this tick: it neither walks forward nor fights, and dances back towards its own base. */
  congaUntil?: number;
  /** Confetti in its face until this tick: whatever it throws misses (the enemy's Elf Kanonschoten). */
  blindUntil?: number;
  /** Hung over until this tick: it walks at `slowPercent` of its pace (the enemy's De Kater). */
  slowUntil?: number;
  slowPercent?: number;
  /** Marching to the beat of its own side's big drum until this tick, at `beatPercent` of its pace (UnitDef.drum). */
  beatUntil?: number;
  beatPercent?: number;
  /** Tick from which De Zuipwagen may drop the beat again (UnitDef.party). */
  partyAt?: number;
  /** Tick from which De Reuzenprins may take an enemy turret again (UnitDef.keys). */
  keyAt?: number;

  /** Its target was gone before the blow fell: it keeps the swing, wound up, for the next one. */
  cocked?: true;
  /** It left the spot before the pause after its last blow was over, and may not start another before this tick. */
  restUntil?: number;

  // The tricks of the light units, sim/lights.ts.
  /** It has used a trick it has only once: a turret squatted, an enemy held up, a life spent. */
  tricked?: true;
  /** Tick from which its trick may be used again: mud, a shoulder. */
  trickAt?: number;
  /** Promotions so far (UnitDef.promote). */
  rank?: number;
  /** Mud in its eyes until this tick: whatever it throws misses. */
  mudUntil?: number;
  /** Ashamed of its haircut until this tick: it does `shyPercent` of its damage. */
  shyUntil?: number;
  shyPercent?: number;
  /** It cannot be held up or shouldered before this tick. */
  steadyUntil?: number;
  /** Nothing hurts it until this tick (UnitDef.timeslot). Set at its first blow. */
  slotUntil?: number;
}

/**
 * A banana peel on the road, left by Het Bananenpak when it was beaten
 * (UnitDef.peel). It belongs to the side that dropped it and lies at `pos` in
 * that side's frame, in `row`. The first enemy unit that walks over it slips.
 */
export interface Peel {
  id: number;
  pos: number;
  row: number;
  /** Gone at this tick if nobody stepped on it. */
  until: number;
  /** Its drawing, and how long whoever slips on it lies dazed. */
  rig: string;
  dazeTicks: number;
}

/**
 * A unit that does not join the ranks: the fatbike. It rides from its own gate
 * straight to the enemy base, through every enemy unit on its way. See sim/riders.ts.
 */
export interface Rider {
  id: number;
  /** UnitDef id. */
  def: string;
  /** Row it is drawn in. Looks only. */
  row: number;
  /** Front edge, as distance from its own gate, like a unit's. */
  pos: number;
  prevPos: number;
  hp: number;
  /** Ids of the enemy units it has ridden through, each of which it meets once. */
  passed: number[];
  /** It rode into the enemy base and is gone, without a bounty for anyone. */
  arrived: boolean;
}

export interface QueueItem {
  def: string;
  /** Ticks of training left. */
  left: number;
}

export interface Turret {
  /** TurretDef id. After modernizing this may be an older era's turret, until it is bought again. */
  def: string;
  /** 1 to TURRET.maxLevel. */
  level: number;
  /** Ticks until it can fire again. */
  cd: number;
  /**
   * What went into it at list prices: its own price and its upgrades'. When a
   * turret of a later era replaces it, TURRET.tradeInPercent of this comes off
   * the new one's price.
   */
  value: number;
  /**
   * Taken over with the key of the city: the id of the enemy's Reuzenprins
   * holding it, and until which tick. Meanwhile it fires at its own side's
   * units for the other side (UnitDef.keys, sim/carnaval.ts).
   */
  heldBy?: number;
  heldUntil?: number;
  /** Squatted by Kraker Sjors: it does not fire until this tick. */
  quietUntil?: number;
  /** Everything fell off its shelves: it does not fire until this tick (De Beving, sim/grunnen.ts). */
  shakenUntil?: number;
}

export interface SideState {
  faction: FactionId;
  /** Index into the faction's era list. */
  era: number;
  gold: number;
  /** How often "subsidie aanvragen" was bought; decides the income. */
  subsidy: number;
  /** Vooruitgang gathered in the current era. Enough of it allows modernizing. */
  progress: number;
  baseHp: number;
  baseMaxHp: number;
  /** In the order they walked out. Within one row that is front to back, because nobody overtakes in a row. */
  units: Unit[];
  /** Riders on the lane: at most one. They are not units and do not count towards the unit cap. */
  riders: Rider[];
  /**
   * Units a special called in that have not come out yet, by definition id.
   * They come out at the gate before the queue, as soon as a row has room,
   * whatever the unit cap.
   */
  arrivals: { def: string; leaveAt: number }[];
  queue: QueueItem[];
  turrets: (Turret | null)[];
  /** Tick from which the special can be used. */
  specialReadyAt: number;
  /** Own units hit harder and move faster until this tick. */
  buffUntil: number;
  buffDmgPercent: number;
  buffSpeedPercent: number;
  /** Until this tick whatever this side earns is paid to the other side instead: its income and its bounties. */
  divertedUntil: number;
  /**
   * From `hikeFrom` until before `hikeUntil` everything this side buys costs
   * `hikePercent` of its price: the Huurverhoging. It starts on the tick after
   * the enemy pressed it, so what either side buys on that tick does not
   * depend on which of them is handled first. See price() in sim/commands.ts.
   */
  hikeFrom: number;
  hikeUntil: number;
  hikePercent: number;
  /** Units of this side that were beaten, by definition id, the most recent last, for De Bezemwagen to pick up. At most FALLEN_KEEP. */
  fallen: string[];
  /** This side's turrets do not fire until this tick: the enemy's Tropenrooster. */
  siestaUntil: number;
  /** Banana peels this side left on the road (UnitDef.peel). */
  peels: Peel[];
  /** Until this tick everything this side trains is ready at once: Mouwen opstropen! */
  rushUntil: number;
  /** Until this tick this side's units take `shelterPercent` of every blow, throw and shot: De kering sluit. */
  shelterUntil: number;
  shelterPercent: number;
  /** Until this tick nothing that flies reaches this side's units or base: Er gaat niets boven Groningen. */
  ceilingUntil: number;
  /**
   * State of this side's own stream of chance, which decides the blows its
   * light units dodge. Both sides start with the same one, so identical play
   * has identical luck.
   */
  luck: number;
}

export interface Shot {
  id: number;
  /** Who fired it. Position is measured from that side's gate. */
  side: Side;
  pos: number;
  prevPos: number;
  origin: number;
  /** Distance to the target when fired; the renderer uses it to shape the arc. */
  dist0: number;
  /** The shot fizzles once it passes this position. */
  limit: number;
  speed: number;
  dmg: number;
  rig: string;
  arc: number;
  spin: number;
  /** Id of the unit that fired it, or -1 for a turret's shot. Looks only. */
  src: number;
  /** Row it flies along. Looks only. */
  row: number;
  /** Turret slot it came from, or -1 for a unit's shot. */
  slot: number;
  /**
   * Id of the unit a turret aimed it at because that unit draws fire; it flies
   * on until it reaches that unit. -1 for every other shot, which hits the
   * first body it meets.
   */
  aim: number;
  /** Whoever it hits is glued with sugar for this many ticks (UnitDef.sticky). */
  sticky?: number;
  /** It bounces on to the unit behind the one it hits (UnitDef.bounce). */
  bounce?: { dmgPercent: number; reach: number };
  /** Thrown with confetti in the eyes: it hits nobody and comes down at its limit (the enemy's Elf Kanonschoten). */
  miss?: true;
  /**
   * Fired by a turret of `side` that the enemy took over with the key of the
   * city: it flies out of `side`'s own base at `side`'s own unit `aim`, in
   * `side`'s frame (UnitDef.keys).
   */
  turned?: true;
  /** It splashes on everyone around the one it hits (UnitDef.sauce). */
  sauce?: { dmgPercent: number; reach: number };
}

/**
 * Something lying across the lane that nobody walks past until `until`: De
 * container. `at` is the middle of it, measured from the gate of `side`, the
 * side that dropped it; it is `width` long.
 */
export interface Block {
  id: number;
  side: Side;
  at: number;
  width: number;
  until: number;
  rig: string;
}

export interface Wave {
  id: number;
  side: Side;
  rig: string;
  pos: number;
  prevPos: number;
  speed: number;
  dmg: number;
  /** Ids of enemy units it has already hit. */
  hit: number[];
  /** A polonaise: whoever it passes dances back home for this many ticks instead of being hurt. */
  conga?: number;
}

/** Blows still to come from a barrage special. */
export interface Barrage {
  id: number;
  /** The side that launched it. */
  side: Side;
  /** Strikes still to land. */
  left: number;
  every: number;
  /** Ticks until the next strike. */
  timer: number;
  dmg: number;
  rig: string;
}

export interface SimState {
  tick: number;
  rng: number;
  nextId: number;
  winner: Side | 'draw' | null;
  sides: [SideState, SideState];
  shots: Shot[];
  waves: Wave[];
  barrages: Barrage[];
  /** Containers on the lane. */
  blocks: Block[];
  /** What units that were beaten last tick leave behind for this one: a burnt-out Stagebot's bang, a suitcase nobody dares go near. */
  echoes: Damage[];
}

/** `unit` value that means "the base". */
export const BASE = -1;

/**
 * What waits for the end of the tick, so that everything that happens at the
 * same moment lands together: a blow, or a unit that is bought over.
 */
export interface Damage {
  /** The side that takes it. */
  side: Side;
  /** Unit id, or BASE. */
  unit: number;
  amount: number;
  /** Not a blow: this unit of `side` was bought and changes sides, if it is still standing. */
  bought?: boolean;
  /** Not a blow: this unit of `side` is cancelled and falls, whatever hit points it has left. `amount` is ignored. */
  cancelled?: boolean;
  /** It comes from a turret, so a unit that shrugs turrets off takes only its share of it. */
  turret?: boolean;
  /** If it is still standing, the unit is shoved this far back towards its own gate: the skater who cannot brake. */
  shove?: number;
  /** The unit is glued with sugar for this many ticks. */
  sticky?: number;
  /** The unit's feet are stuck in clay for this many ticks (UnitDef.clay). */
  clay?: number;
  /** On a base: a crack, which leaves at least one hit point (De Beving, sim/grunnen.ts). */
  crack?: true;
  /** A blow up close, which a light unit may dodge (sim/lights.ts). */
  melee?: true;
  /** It was dodged: nothing of it lands. */
  dodged?: true;
  /** Id of the unit whose blow this is, when that unit gains something by it (UnitDef.feeds, promote, hold, shoulder). */
  from?: number;
  /** Pulled into the polonaise: it dances back home for this many ticks. */
  conga?: number;
  /** De Zuipwagen dropped the beat: it parties, neither walking nor fighting, for this many ticks. */
  party?: number;
  /** It walked onto a banana peel: it lies dazed for this many ticks. */
  slip?: number;
  /** The shove is a lift: the crane picks the unit up and drops it further back (UnitDef.lift). Looks only. */
  lift?: true;
  /** Held up by a light unit: it stands still for this many ticks (UnitDef.hold). */
  hold?: number;
  /** After this shove it stands firm for so many ticks (UnitDef.shoulder). */
  steady?: number;
  /** It gets a haircut and does less damage for a while (UnitDef.haircut). */
  haircut?: { dmgPercent: number; ticks: number };
  /** Mud in its eyes: whatever it throws misses for this many ticks (UnitDef.mud). */
  mud?: number;
  /** It does not dare go near an unattended suitcase, and stands still for this many ticks (UnitDef.farewell). */
  freeze?: number;
}

/** What happened during one tick, for effects and sound. `pos` is in the frame of `side`. */
export type SimEvent =
  | { t: 'spawn'; side: Side; id: number; def: string }
  | { t: 'attack'; side: Side; id: number }
  /** `filming`: it throws nothing and poses the enemy instead, Influencer-Ivy. */
  | { t: 'strike'; side: Side; id: number; ranged: boolean; filming?: true }
  /** One aboard a beer bike tosses a beer, whatever the bike itself is doing. */
  | { t: 'toss'; side: Side; id: number }
  | { t: 'hit'; side: Side; id: number; amount: number; pos: number }
  | { t: 'defeat'; side: Side; id: number; def: string; pos: number }
  /** `side` is paid for a unit beaten at `pos`. With `diverted` it was the other side that beat it, and the money was sent this way. */
  | { t: 'gold'; side: Side; amount: number; pos: number; diverted?: true }
  | { t: 'baseHit'; side: Side; amount: number }
  | { t: 'turretBuilt'; side: Side; slot: number; how: 'build' | 'replace' | 'upgrade'; level: number }
  | { t: 'turretFire'; side: Side; slot: number }
  | { t: 'subsidy'; side: Side; level: number }
  | { t: 'eraUp'; side: Side; era: number }
  | { t: 'special'; side: Side; id: string }
  | { t: 'stunned'; side: Side; ids: number[]; ticks: number }
  | { t: 'buffed'; side: Side; ticks: number }
  | { t: 'healed'; side: Side; ids: number[] }
  /** A turret's shot bounced off unit `id` of `side`, which shrugs turrets off; `amount` is what little got through. */
  | { t: 'glance'; side: Side; id: number; amount: number; pos: number }
  /** Unit `id` was bought over and now fights for `side`, standing at `pos` in that side's frame. */
  | { t: 'converted'; side: Side; id: number; def: string; pos: number }
  /** For the next `ticks` ticks whatever `side` earns is paid to the other side instead. */
  | { t: 'diverted'; side: Side; ticks: number }
  /** `count` units are called in for `side`; with `ticks` above 0 they leave again after that long. */
  | { t: 'summoned'; side: Side; count: number; ticks: number }
  /** A unit of `side` that scatters fell at `pos`, and its group, `ids`, came onto the lane there. */
  | { t: 'scattered'; side: Side; ids: number[]; pos: number }
  /** The time of the units `ids` of `side` is up and they leave the lane: the ship's horn. */
  | { t: 'recalled'; side: Side; ids: number[] }
  /** For `ticks` ticks from the next one, everything `side` buys costs `percent` of its price. */
  | { t: 'hiked'; side: Side; ticks: number; percent: number }
  /** The regular income of the other side was paid to `side` instead. */
  | { t: 'skimmed'; side: Side; amount: number }
  /** An enemy special had no effect on these units of `side`. */
  | { t: 'shrugged'; side: Side; ids: number[] }
  /** Rider `id` of `side` rode through enemy unit `foe`, at `pos` in the rider's frame. */
  | { t: 'rammed'; side: Side; id: number; foe: number; pos: number }
  /** Rider `id` of `side` crashed into enemy unit `foe`, a schild or a super unit, and is done. */
  | { t: 'crashed'; side: Side; id: number; foe: number; pos: number }
  /** Rider `id` of `side` rode into the enemy base and is gone; the base took `amount`. */
  | { t: 'arrived'; side: Side; id: number; amount: number }
  /** The algorithm came down on unit `id` of `side`. */
  | { t: 'sniped'; side: Side; id: number; pos: number }
  /** A barrage blow landed on `side`: on unit `id`, or on the base when `id` is BASE. */
  | { t: 'barrageHit'; side: Side; id: number; pos: number }
  | { t: 'overtime' }
  /** Overtime turns the screw: units now hit `percent` harder than normal, and turrets have `turrets` percent of their damage left. */
  | { t: 'escalate'; level: number; percent: number; turrets: number }
  /** Overtime has gone on so long that both bases start to crumble. */
  | { t: 'crumble' }
  | { t: 'win'; winner: Side | 'draw' }
  /** The pole vaulter `id` of `side` leapt from `from` to `to`, over the close fighters to a thrower, and sits dazed. */
  | { t: 'vaulted'; side: Side; id: number; from: number; to: number }
  /** The skater `id` of `side` could not brake, crashed into its first enemy and sits dazed. */
  | { t: 'braked'; side: Side; id: number }
  /** Unit `id` of `side` was shoved back from `from` to `to`. */
  | { t: 'shoved'; side: Side; id: number; from: number; to: number }
  /** Unit `id` of `side` ladled soup, and the units `ids` got hit points back. */
  | { t: 'served'; side: Side; id: number; ids: number[] }
  /** `count` beaten units of `side` are picked up and come back out of its gate. */
  | { t: 'revived'; side: Side; count: number }
  /** For the next `ticks` ticks the turrets of `side` do not fire: the enemy's Tropenrooster. */
  | { t: 'siesta'; side: Side; ticks: number }
  /** Unit `id` of `side` got `amount` hit points back by itself: it grew back, or it ate. */
  | { t: 'mended'; side: Side; id: number; amount: number }
  /** Unit `id` of `side` sent an enemy throw back down the lane. */
  | { t: 'returned'; side: Side; id: number; pos: number }
  /** Unit `id` of `side` was pulled into the enemy's polonaise and dances back home for `ticks`. */
  | { t: 'conga'; side: Side; id: number; ticks: number }
  /** Confetti in the faces of the units `ids` of `side`: for `ticks` what they throw misses. */
  | { t: 'blinded'; side: Side; ids: number[]; ticks: number }
  /** The units `ids` of `side` are hung over: for `ticks` they crawl. */
  | { t: 'slowed'; side: Side; ids: number[]; ticks: number }
  /** The big drum `id` of `side` went boom, and the units `ids` around it march in time. */
  | { t: 'boomed'; side: Side; id: number; ids: number[] }
  /** Unit `id` of `side` dropped the banana peel `peel`, lying at `pos` in the side's frame. */
  | { t: 'peeled'; side: Side; id: number; peel: number; pos: number }
  /** Unit `id` of `side` slipped on the enemy's banana peel `peel` and lies dazed for `ticks`. */
  | { t: 'slipped'; side: Side; id: number; peel: number; ticks: number }
  /** De Zuipwagen `id` of `side` dropped the beat. */
  | { t: 'dropped'; side: Side; id: number }
  /** The units `ids` of `side` stopped fighting to party for `ticks`. */
  | { t: 'partied'; side: Side; ids: number[]; ticks: number }
  /** De Reuzenprins `id` of `side` took over the enemy's turret in `slot` with the key of the city, for `ticks`. */
  | { t: 'keyed'; side: Side; id: number; slot: number; ticks: number }
  /** The turret of `side` in `slot` got its key back and fires for its own side again. */
  | { t: 'unkeyed'; side: Side; slot: number }
  /** For the next `ticks` ticks everything `side` trains is ready at once: Mouwen opstropen! */
  | { t: 'rushed'; side: Side; ticks: number }
  /** `side` dropped a container on the lane, `at` from its own gate, for `ticks` ticks; the enemy units `ids` were under it. */
  | { t: 'blocked'; side: Side; at: number; ticks: number; ids: number[] }
  /** For the next `ticks` ticks the units of `side` take only part of every hit: De kering sluit. */
  | { t: 'sheltered'; side: Side; ticks: number }
  /** The units of `side` in `ids` hold their noses: De Bietenlucht. */
  | { t: 'stunk'; side: Side; ids: number[]; ticks: number }
  /** For the next `ticks` ticks nothing gets over the heads of `side`. */
  | { t: 'ceiled'; side: Side; ticks: number }
  /** Something that flew at `side` dropped out of the air, `pos` from its gate. */
  | { t: 'grounded'; side: Side; pos: number }
  /** De Beving, set off by `side`: everyone on the lane, both bases, and every turret for `quiet` ticks. */
  | { t: 'quaked'; side: Side; ticks: number; quiet: number }
  /** Unit `id` of `side` is stuck in Rooier Reint's clay for `ticks`. */
  | { t: 'clayed'; side: Side; id: number; ticks: number }
  | { t: 'snacked'; side: Side; id: number; amount: number }
  | { t: 'propped'; side: Side; id: number; by: number; ticks: number }
  /** Unit `id` of `side` (Lasser Leen) was hit up close, and the enemy unit `by` burned on his sparks. */
  | { t: 'sparked'; side: Side; id: number; by: number }
  /** Garlic sauce splashed on the units `ids` of `side`. */
  | { t: 'sauced'; side: Side; ids: number[] }
  /** Unit `id` of `owner` brought in `amount` havengeld, paid to `side` (the other one while its earnings are diverted). */
  | { t: 'earned'; side: Side; owner: Side; id: number; amount: number }
  /** Unit `id` of `side` was lifted by the enemy's crane and dropped from `from` to `to`. */
  | { t: 'lifted'; side: Side; id: number; from: number; to: number }
  /** Light unit `id` of `side` dodged a blow. */
  | { t: 'dodged'; side: Side; id: number; pos: number }
  /** Unit `id` of `side` was held up for `ticks` by an enemy unit of definition `by`. */
  | { t: 'held'; side: Side; id: number; ticks: number; by: string }
  /** Unit `id` of `side` got a haircut and is ashamed for `ticks`. */
  | { t: 'shaved'; side: Side; id: number; ticks: number }
  /** Unit `id` of `side` threw mud in the eyes of the enemy throwers `ids`. */
  | { t: 'mudslung'; side: Side; id: number; ids: number[]; ticks: number }
  /** Unit `id` of `side` has its time slot: nothing hurts it for `ticks`. */
  | { t: 'booked'; side: Side; id: number; ticks: number }
  /** The turret of `side` in `slot` was squatted by enemy unit `by` and is silent for `ticks`. */
  | { t: 'squatted'; side: Side; slot: number; by: number; ticks: number }
  /** Unit `id` of `side` was beaten and got up again. */
  | { t: 'respawned'; side: Side; id: number }
  /** Unit `id` of `side` was promoted, for the `rank`th time. */
  | { t: 'promoted'; side: Side; id: number; rank: number }
  /** Unit `id` of `side` was beaten, and its next shift is on its way. */
  | { t: 'relieved'; side: Side; id: number }
  /** Unit `id` of `side`, beaten at `pos`, leaves something behind that gets the enemy units `ids` near it. */
  | { t: 'farewell'; side: Side; id: number; def: string; pos: number; ids: number[] };
