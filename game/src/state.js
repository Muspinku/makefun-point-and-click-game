// state.js — status permainan: inventory, ingatan NPC, tujuan, dan senja.
import { DUSK_SECONDS, ITEM_DEFS } from './config.js';

export function createGameState() {
  return {
    screen: 'title',
    dusk: 0,
    duskSeconds: DUSK_SECONDS,
    inventory: ['korek'],
    selectedItem: null,
    flags: { darmanHelped: false, jamuGiven: false, lampOiled: false, lampLit: false, suratRead: false },
    objectivesDone: { jamu: false, kunci: false, minyak: false, nyala: false },
    log: ['Senja turun di desa tepi hutan. Nyalakan mercusuar sebelum gelap.'],
    dialog: null,
    hoverHotspot: null,
    message: 'Klik "Mulai" — lalu klik orang atau benda untuk berinteraksi.',
    moves: 0,
    startedAt: 0,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
  return state.inventory;
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

export function setFlag(state, flag) {
  if (flag) state.flags[flag] = true;
}

export function completeObjective(state, id) {
  state.objectivesDone[id] = true;
}

export function pushLog(state, text) {
  state.log.unshift(text);
  if (state.log.length > 4) state.log.length = 4;
}

export function duskFraction(state) {
  return Math.min(1, state.dusk / state.duskSeconds);
}

export function isWon(state) {
  return state.flags.lampLit;
}

export function isLost(state) {
  return state.screen === 'play' && duskFraction(state) >= 1 && !state.flags.lampLit;
}

export function inventoryNames(state) {
  return state.inventory.map((id) => ITEM_DEFS[id].name);
}
