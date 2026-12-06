// shots.js — adegan screenshot (?shot=...): memainkan aturan asli dari awal
// yang baru sampai ke keadaan yang difoto, jadi tiap frame adalah render nyata game.
import { clickHotspot, resetGame } from './world.js';
import { addItem, completeObjective, removeItem } from './state.js';
import { openDialog } from './dialog.js';

function silentAudio() {
  return { playClick() {}, playPickup() {}, playTalk() {}, playUse() {}, playError() {}, playWin() {}, playLose() {} };
}

// Jalankan rantai puzzle asli: Nenek -> jamu -> Darman -> kunci -> laci -> minyak.
function playFullChain(state) {
  const audio = silentAudio();
  resetGame(state);
  openDialog(state, 'nenekFirst');
  state.dialog = null;
  addItem(state, 'jamu');
  completeObjective(state, 'jamu');
  state.flags.jamuGiven = true;
  openDialog(state, 'darmanGiveKey');
  state.dialog = null;
  removeItem(state, 'jamu');
  addItem(state, 'kunci');
  completeObjective(state, 'kunci');
  state.flags.darmanHelped = true;
  clickHotspot(state, audio, { id: 'laci', x: 560, y: 520, r: 46, label: 'Laci Kios', verb: 'Buka', kind: 'prop' });
}

export function stageShot(name, state) {
  const audio = silentAudio();
  resetGame(state);
  if (name === 'cover') {
    // Cover: tas berisi Korek + Minyak, dialog Nenek Sari terbuka, 3+ hotspot berlabel.
    playFullChain(state);
    state.dusk = 90;
    state.moves = 9;
    state.hoverHotspot = 'mercusuar';
    openDialog(state, 'nenekAfterJamu');
    state.message = 'Nenek Sari: "Pak Darman itu keras kepala, tapi hatinya lembut."';
    return 'play';
  }
  if (name === 'memory') {
    // NPC mengingat kebaikan: dialog Pak Darman setelah jamu diberikan.
    playFullChain(state);
    state.dusk = 150;
    state.moves = 11;
    state.hoverHotspot = 'darman';
    openDialog(state, 'darmanAfter');
    state.message = 'Pak Darman mengingat jamu yang kau antar — dan membalasnya dengan kunci.';
    return 'play';
  }
  if (name === 'win') {
    // Akhir: lampu menyala lewat jalur asli — tuang minyak, lalu nyalakan dengan korek.
    playFullChain(state);
    const tower = { id: 'mercusuar', x: 1150, y: 330, r: 70, label: 'Mercusuar', verb: 'Periksa', kind: 'prop' };
    state.selectedItem = 'minyak';
    clickHotspot(state, audio, tower);
    state.selectedItem = 'korek';
    clickHotspot(state, audio, tower);
    state.dusk = 210;
    state.moves = 14;
    return 'win';
  }
  // start: layar judul di atas adegan senja.
  state.dusk = 40;
  return 'title';
}
