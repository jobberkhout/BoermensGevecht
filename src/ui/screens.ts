import { ERA_KEYS } from '../defs/balance.ts';
import { FACTIONS, eraOf } from '../defs/index.ts';
import type { FactionId } from '../defs/types.ts';
import type { Side } from '../sim/types.ts';
import { setPicture } from './hud.ts';
import { KEY_LABEL, type Action } from './input.ts';
import { NL, nameOf } from './nl.ts';

/** The cards laid over the battle: the title with the choice of factions, pause, and who won. */

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

/** One line of the list on the title card: a key, a picture, and what it is and does. */
interface Entry {
  key: string;
  rig: string;
  name: string;
  /** What kind of thing it is, and what it costs. */
  tag: string;
  blurb: string;
  /** Drawings with lettering in them are shown as drawn; mirroring would turn NEE into EEN. */
  flip: boolean;
}

function describe(entry: Entry): Node[] {
  const out: Node[] = [el('b', '', entry.name), document.createTextNode(' ')];
  if (entry.tag) out.push(el('em', 'tag', entry.tag), document.createTextNode(' '));
  out.push(el('span', '', entry.blurb));
  return out;
}

export interface ScreenHandlers {
  confirm(): void;
  resume(): void;
  /** A player steps to the previous (-1) or next (+1) faction. */
  pick(side: Side, step: -1 | 1): void;
  /** A side switches between a person and the computer. */
  toggle(side: Side): void;
  /** From the end of a match back to the title card. */
  back(): void;
}

export class Screens {
  private title: HTMLElement;
  private versus: HTMLElement;
  private pause: HTMLElement;
  private over: HTMLElement;
  private overHead: HTMLElement;
  private overSub: HTMLElement;
  private readonly handlers: ScreenHandlers;
  private picks: readonly [FactionId, FactionId] | null = null;
  private computer: readonly [boolean, boolean] = [false, false];
  /** Which era each half of the title card shows, and which of its pictures is explained on a phone. */
  private leaf: [number, number] = [0, 0];
  private chosen: [number, number] = [0, 0];

  /** On a phone or tablet the cards speak of tapping, not of keys. */
  constructor(root: HTMLElement, handlers: ScreenHandlers, touch = false) {
    this.handlers = handlers;
    const say = touch ? NL.touch : null;

    // Title: what the game is, who plays what, who presses what.
    this.title = el('div', 'screen');
    const card = el('div', 'card');
    this.versus = el('div', 'versus');
    const go = el('button', 'go', say?.go ?? NL.start.go);
    go.type = 'button';
    go.addEventListener('click', () => handlers.confirm());
    card.append(
      el('h1', '', NL.title),
      el('h2', '', NL.tagline),
      this.versus,
      el('p', 'roles', NL.start.roles),
      el('p', '', touch ? NL.start.goal : `${NL.start.goal} ${NL.start.pause}.`),
      el('p', 'alone', say?.alone ?? NL.start.alone),
      go,
    );
    this.title.append(card);

    this.pause = el('div', 'screen');
    const pauseCard = el('div', 'card');
    const resume = el('button', 'go', say?.resume ?? NL.hud.resume);
    resume.type = 'button';
    resume.addEventListener('click', () => handlers.resume());
    const quit = el('button', 'go quiet', say?.quit ?? NL.hud.quit);
    quit.type = 'button';
    quit.addEventListener('click', () => handlers.back());
    pauseCard.append(el('h1', '', NL.hud.paused), resume, quit);
    this.pause.append(pauseCard);

    this.over = el('div', 'screen');
    const overCard = el('div', 'card');
    this.overHead = el('h1');
    this.overSub = el('h2');
    const again = el('button', 'go', say?.again ?? NL.again);
    again.type = 'button';
    again.addEventListener('click', () => handlers.confirm());
    const back = el('button', 'go quiet', say?.back ?? NL.start.back);
    back.type = 'button';
    back.addEventListener('click', () => handlers.back());
    overCard.append(this.overHead, this.overSub, again, back);
    this.over.append(overCard);

    this.pause.hidden = true;
    this.over.hidden = true;
    root.append(this.title, this.pause, this.over);
  }

  /** Shows which faction each player has picked, who plays it, and what it fields in the era that half shows. */
  setFactions(picks: readonly [FactionId, FactionId], computer: readonly [boolean, boolean] = [false, false]): void {
    this.picks = picks;
    this.computer = computer;
    this.versus.replaceChildren(this.sideCard(0, picks[0], computer[0]), el('div', 'vs', 'VS'), this.sideCard(1, picks[1], computer[1]));
  }

  /** Shows era `era` of whatever this side picked, or the next one, round and round. */
  turnLeaf(side: Side, era = (this.leaf[side] + 1) % ERA_KEYS.length): void {
    this.leaf[side] = era;
    if (this.picks) this.setFactions(this.picks, this.computer);
  }

  /** Everything this side can buy or use in the era it shows, in the order of its keys. */
  private entries(side: Side, faction: FactionId): Entry[] {
    const era = eraOf(faction, this.leaf[side]);
    const label = KEY_LABEL[side];
    const role = NL.start.role;
    const out = era.units.map((unit, slot): Entry => ({
      key: label[`buy${slot}` as Action], rig: unit.rig, name: nameOf(unit.id), tag: `${role[unit.role]} ${unit.cost}`, blurb: NL.blurbs[unit.id] ?? '', flip: true,
    }));
    out.push(
      { key: label.turret, rig: era.turret.rig, name: nameOf(era.turret.id), tag: `${role.turret} ${era.turret.cost}`, blurb: NL.blurbs[era.turret.id] ?? '', flip: false },
      { key: label.special, rig: era.special.rig ?? '', name: nameOf(era.special.id), tag: role.special, blurb: NL.blurbs[era.special.id] ?? '', flip: true },
    );
    return out;
  }

  private sideCard(side: Side, faction: FactionId, computer: boolean): HTMLElement {
    const label = KEY_LABEL[side];
    const box = el('div', side === 0 ? 'side' : 'side right');
    box.dataset.faction = faction;
    box.dataset.player = computer ? 'computer' : 'human';

    // Whose side this is, and the two arrows with which that player steps through the factions.
    const head = el('h3');
    const flag = el('div', 'flag');
    setPicture(flag, FACTIONS[faction].flagRig, '');
    const title = el('div', 'who', NL.faction[faction].name);
    // What its units are like, so the choice is about more than the pictures.
    title.append(el('em', 'trait', NL.faction[faction].trait));
    const who = computer ? NL.start.computer : side === 0 ? NL.start.left : NL.start.right;
    title.append(el('small', '', `${who} · ${NL.faction[faction].place}`));
    const arrow = (step: -1 | 1, key: string, hint: string): HTMLButtonElement => {
      const button = el('button', 'arrow');
      button.type = 'button';
      button.title = hint;
      button.setAttribute('aria-label', hint);
      const mark = el('span', '', step < 0 ? '◀' : '▶');
      if (step < 0) button.append(el('kbd', '', key), mark);
      else button.append(mark, el('kbd', '', key));
      button.addEventListener('click', () => this.handlers.pick(side, step));
      return button;
    };
    // On the title card the turret key steps back and the subsidie key steps on.
    head.append(arrow(-1, label.turret, NL.start.previous), flag, title, arrow(1, label.subsidy, NL.start.next));

    // Playing alone: the special key, or a click, hands this side to the computer and back.
    const player = el('button', 'player');
    player.type = 'button';
    player.title = NL.start.whoPlays;
    player.setAttribute('aria-label', NL.start.whoPlays);
    player.append(el('kbd', '', label.special), el('span', '', computer ? NL.start.computer : NL.start.human));
    player.addEventListener('click', () => this.handlers.toggle(side));

    // The eras to leaf through, on tabs. The modernize key goes to the next one, as it does in a match.
    const tabs = el('div', 'eras');
    tabs.append(el('kbd', '', label.eraUp));
    ERA_KEYS.forEach((key, i) => {
      const tab = el('button', i === this.leaf[side] ? 'era on' : 'era', NL.era[key]);
      tab.type = 'button';
      tab.title = NL.start.leaf;
      tab.setAttribute('aria-pressed', String(i === this.leaf[side]));
      tab.addEventListener('click', () => this.turnLeaf(side, i));
      tabs.append(tab);
    });
    const bar = el('div', 'bar');
    bar.append(player, tabs);

    const entries = this.entries(side, faction);
    // On a phone there is only room for the pictures: a tap on one says what it is and does, underneath.
    const about = el('div', 'about');
    const keys = el('div', 'keys');
    const chosen = Math.min(this.chosen[side], entries.length - 1);
    about.append(...describe(entries[chosen]!));
    const pictures = entries.map((entry, i) => {
      const picture = el('i', `pic${entry.flip ? ' flip' : ''}${i === chosen ? ' chosen' : ''}`);
      setPicture(picture, entry.rig, '');
      picture.addEventListener('click', () => {
        this.chosen[side] = i;
        pictures.forEach((p, k) => p.classList.toggle('chosen', k === i));
        about.replaceChildren(...describe(entry));
      });
      const text = el('div');
      text.append(...describe(entry));
      keys.append(el('kbd', '', entry.key), picture, text);
      return picture;
    });
    // What the subsidie key does is the same in every era, and so is modernizing: one line each, without a picture.
    for (const [key, words] of [[label.subsidy, NL.start.subsidy], [label.eraUp, NL.start.eraUp]] as const) {
      const text = el('div', 'wide');
      text.append(el('b', '', words.name), document.createTextNode(' '), el('span', '', words.blurb));
      keys.append(el('kbd', '', key), text);
    }
    box.append(head, bar, keys, about);
    return box;
  }

  showTitle(on: boolean): void {
    this.title.hidden = !on;
  }

  showPause(on: boolean): void {
    this.pause.hidden = !on;
  }

  showWinner(winner: FactionId | 'draw' | null): void {
    this.over.hidden = winner === null;
    if (winner === null) return;
    const text = winner === 'draw' ? NL.draw : NL.win[winner]!;
    this.overHead.textContent = text.head;
    this.overSub.textContent = text.sub;
  }
}
