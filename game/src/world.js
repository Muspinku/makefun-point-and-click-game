// world.js — logika interaksi: klik hotspot, pakai item, dan rantai puzzle.
import { HOTSPOTS, ITEM_DEFS } from './config.js';
import { addItem, completeObjective, hasItem, isWon, pushLog, removeItem, setFlag } from './state.js';
import { chooseDialogOption, closeDialog, dialogForNpc, dialogHasMoreLines, advanceDialogLine, openDialog } from './dialog.js';

export function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    const dx = x - spot.x;
    const dy = y - spot.y;
    if (dx * dx + dy * dy <= spot.r * spot.r) return spot;
  }
  return null;
}

export function hotspotVerb(state, spot) {
  if (state.selectedItem) return `Pakai ${ITEM_DEFS[state.selectedItem].name}`;
  return spot.verb;
}

// Klik pada dialog: lanjutkan baris, atau pilih opsi. Mengembalikan true bila dialog menangani klik.
export function clickDialog(state, audio, x, y) {
  if (!state.dialog) return false;
  if (y < 492) return false;
  if (dialogHasMoreLines(state)) {
    advanceDialogLine(state);
    audio.playTalk();
    return true;
  }
  const choices = state.dialog.node.choices.filter((c) => !c.needs || hasItem(state, c.needs));
  // Kotak pilihan digambar di render.js pada y = 588 + i*30, tinggi 28 — samakan di sini.
  for (let i = 0; i < choices.length; i += 1) {
    const cy = 588 + i * 30;
    if (y >= cy && y <= cy + 28 && x >= 84 && x <= 1196) {
      chooseDialogOption(state, i);
      audio.playUse();
      return true;
    }
  }
  return true;
}

function useItemOnHotspot(state, audio, itemId, spot) {
  if (spot.id === 'laci' && itemId === 'kunci') {
    if (hasItem(state, 'minyak')) { state.message = 'Laci sudah terbuka. Minyak lampunya sudah kau ambil.'; return; }
    addItem(state, 'minyak');
    completeObjective(state, 'minyak');
    pushLog(state, 'Laci terbuka! Di dalamnya: sebotol Minyak Lampu.');
    state.message = 'Klik! Laci terbuka — Minyak Lampu masuk ke tasmu.';
    audio.playPickup();
    return;
  }
  if (spot.id === 'mercusuar' && itemId === 'minyak') {
    if (state.flags.lampOiled) { state.message = 'Lampu sudah terisi minyak. Sekarang nyalakan dengan korek.'; return; }
    setFlag(state, 'lampOiled');
    removeItem(state, 'minyak');
    pushLog(state, 'Minyak dituang ke lampu mercusuar. Tinggal dinyalakan.');
    state.message = 'Minyak dituang ke lampu mercusuar. Sekarang nyalakan dengan Korek Api.';
    audio.playUse();
    return;
  }
  if (spot.id === 'mercusuar' && itemId === 'korek') {
    if (!state.flags.lampOiled) {
      state.message = 'Lampunya kering — isi dulu dengan Minyak Lampu sebelum dinyalakan.';
      audio.playError();
      return;
    }
    setFlag(state, 'lampLit');
    completeObjective(state, 'nyala');
    state.screen = 'win';
    pushLog(state, 'Lampu mercusuar MENYALA! Desa pulang dengan selamat.');
    audio.playWin();
    return;
  }
  if (spot.id === 'darman' && itemId === 'jamu') {
    openDialog(state, 'darmanJamu');
    audio.playTalk();
    return;
  }
  state.message = `Itu tidak berhasil: ${ITEM_DEFS[itemId].name} tidak cocok dengan ${spot.label}.`;
  audio.playError();
}

export function clickHotspot(state, audio, spot) {
  state.moves += 1;
  if (state.selectedItem) {
    useItemOnHotspot(state, audio, state.selectedItem, spot);
    return;
  }
  if (spot.kind === 'npc') {
    openDialog(state, dialogForNpc(state, spot.id));
    audio.playTalk();
    return;
  }
  if (spot.id === 'laci') {
    if (hasItem(state, 'minyak')) { state.message = 'Laci sudah kosong — minyaknya sudah kau ambil.'; return; }
    if (hasItem(state, 'kunci')) { useItemOnHotspot(state, audio, 'kunci', spot); return; }
    state.message = 'Laci kios terkunci. Kuncinya ada pada Pak Darman, tukang pos itu.';
    audio.playError();
    return;
  }
  if (spot.id === 'mercusuar') {
    if (state.flags.lampLit) { state.message = 'Lampu mercusuar menyala hangat. Desa aman malam ini.'; return; }
    if (state.flags.lampOiled) { state.message = 'Lampu sudah terisi minyak. Nyalakan dengan Korek Api dari tasmu.'; return; }
    state.message = 'Mercusuar kecil ayahmu. Lampunya kering — butuh Minyak Lampu dari laci kios.';
    audio.playClick();
    return;
  }
  if (spot.id === 'jamu') {
    if (hasItem(state, 'jamu') || state.flags.jamuGiven) {
      state.message = 'Keranjang jamu Nenek Sari — wangi kunyit dan jahe. Minta padanya langsung.';
      audio.playClick();
      return;
    }
    openDialog(state, 'nenekFirst');
    audio.playTalk();
    return;
  }
  if (spot.id === 'surat') {
    openDialog(state, 'suratRead');
    audio.playTalk();
    return;
  }
  state.message = `${spot.label}: tidak ada yang istimewa di sini.`;
  audio.playClick();
}

export function clickInventorySlot(state, audio, index) {
  const itemId = state.inventory[index];
  if (!itemId) return;
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  state.message = state.selectedItem
    ? `${ITEM_DEFS[itemId].name} dipilih — klik orang atau benda untuk memakainya.`
    : `${ITEM_DEFS[itemId].name} diletakkan kembali.`;
  audio.playClick();
}

export function resetGame(state) {
  const fresh = { ...state };
  state.screen = 'play';
  state.dusk = 0;
  state.inventory = ['korek'];
  state.selectedItem = null;
  state.flags = { darmanHelped: false, jamuGiven: false, lampOiled: false, lampLit: false, suratRead: false };
  state.objectivesDone = { jamu: false, kunci: false, minyak: false, nyala: false };
  state.log = ['Senja turun di desa tepi hutan. Nyalakan mercusuar sebelum gelap.'];
  state.dialog = null;
  state.message = 'Tanya Nenek Sari — ia menunggu di kios. Klik dia untuk bicara.';
  state.moves = 0;
  state.startedAt = performance.now();
  return fresh;
}

export { isWon, closeDialog };
