// dialog.js — mesin dialog bercabang: pilihan, ingatan NPC, dan hadiah item.
import { DIALOGS } from './config.js';
import { addItem, completeObjective, hasItem, pushLog, removeItem, setFlag } from './state.js';

export function openDialog(state, nodeId) {
  const node = DIALOGS[nodeId];
  if (!node) return null;
  state.dialog = { nodeId, lineIndex: 0, node };
  return state.dialog;
}

export function dialogLine(state) {
  if (!state.dialog) return null;
  return state.dialog.node.lines[state.dialog.lineIndex];
}

export function dialogHasMoreLines(state) {
  if (!state.dialog) return false;
  return state.dialog.lineIndex < state.dialog.node.lines.length - 1;
}

export function advanceDialogLine(state) {
  if (!state.dialog) return false;
  if (dialogHasMoreLines(state)) {
    state.dialog.lineIndex += 1;
    return true;
  }
  return false;
}

export function dialogChoices(state) {
  if (!state.dialog) return [];
  if (dialogHasMoreLines(state)) return [];
  return state.dialog.node.choices.filter((choice) => !choice.needs || hasItem(state, choice.needs));
}

export function chooseDialogOption(state, index) {
  const choices = dialogChoices(state);
  const choice = choices[index];
  if (!choice) return false;
  if (choice.take) removeItem(state, choice.take);
  if (choice.give) {
    addItem(state, choice.give);
    if (choice.give === 'jamu') { completeObjective(state, 'jamu'); pushLog(state, 'Kau menerima Jamu Kunyit dari Nenek Sari.'); }
    if (choice.give === 'kunci') { completeObjective(state, 'kunci'); pushLog(state, 'Pak Darman memberimu Kunci Laci.'); }
    if (choice.give === 'surat') { setFlag(state, 'suratRead'); pushLog(state, 'Kau membaca Surat Wasiat Ayah.'); }
  }
  if (choice.flag) {
    setFlag(state, choice.flag);
    if (choice.flag === 'darmanHelped') { state.flags.jamuGiven = true; pushLog(state, 'Pak Darman mengingat kebaikanmu — dan membalasnya.'); }
  }
  if (choice.next) openDialog(state, choice.next);
  else state.dialog = null;
  return true;
}

export function closeDialog(state) {
  state.dialog = null;
}

// Dialog awal tiap NPC, berubah karena NPC mengingat perbuatan pemain.
export function dialogForNpc(state, npcId) {
  if (npcId === 'nenek') {
    if (hasItem(state, 'jamu') || state.flags.jamuGiven) return 'nenekAfterJamu';
    return 'nenekFirst';
  }
  if (npcId === 'darman') {
    if (state.flags.darmanHelped) return 'darmanAfter';
    return 'darmanFirst';
  }
  return null;
}
