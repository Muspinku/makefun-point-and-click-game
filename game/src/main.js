// main.js — boot dan loop utama: baca input tiap frame, majukan senja,
// gambar adegan. ?shot=start|cover|memory|win memotret adegan lewat aturan asli.
import { createGameState, duskFraction, isLost } from './state.js';
import { createRenderer, SCREEN_LOSE, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { clickDialog, clickHotspot, clickInventorySlot, hotspotAt, resetGame } from './world.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createGameState();
window.__game = { state };
const renderer = createRenderer(canvas);
const audio = createAudio();
const input = createInput(canvas);

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const screen = stageShot(name, state);
  state.screen = screen;
  let painted = 0;
  function paint(time) {
    renderer.draw(state, { x: 640, y: 360, inside: false }, time || 1000);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let last = performance.now();
  let started = false;

  function startGame() {
    resetGame(state);
    started = true;
    announce('Bermain. Nyalakan lampu mercusuar sebelum gelap.');
  }

  function handleClick(click) {
    if (!click) return;
    // Layar judul / akhir: tombol tengah.
    if (state.screen === SCREEN_TITLE) {
      if (click.x >= 520 && click.x <= 760 && click.y >= 386 && click.y <= 434) {
        audio.playClick();
        startGame();
      }
      return;
    }
    if (state.screen === SCREEN_WIN || state.screen === SCREEN_LOSE) {
      if (click.x >= 520 && click.x <= 760 && click.y >= 406 && click.y <= 454) {
        audio.playClick();
        startGame();
      }
      return;
    }
    // Dialog dulu: klik di dalam kotak dialog.
    if (state.dialog && click.y >= 492) {
      clickDialog(state, audio, click.x, click.y);
      return;
    }
    // Strip inventory (bawah).
    if (click.y >= 664) {
      const index = Math.floor((click.x - 70) / 76);
      if (index >= 0 && index < 5) clickInventorySlot(state, audio, index);
      return;
    }
    // Hotspot di adegan.
    const spot = hotspotAt(click.x, click.y);
    if (spot) {
      clickHotspot(state, audio, spot);
      announce(`${spot.label}: ${state.message}`);
      return;
    }
    state.selectedItem = null;
    state.message = 'Tidak ada apa-apa di sana. Coba klik orang atau benda berlabel.';
  }

  function handleKeys(keys) {
    for (const key of keys) {
      if (key === 'm') {
        const muted = audio.toggleMute();
        state.message = muted ? 'Suara dimatikan. [M] untuk menyalakan lagi.' : 'Suara dinyalakan.';
      } else if (key === 'escape' && state.dialog) {
        state.dialog = null;
        state.message = 'Dialog ditutup.';
      } else if (key >= '1' && key <= '5') {
        clickInventorySlot(state, audio, Number(key) - 1);
      } else if ((key === ' ' || key === 'enter') && state.screen === SCREEN_TITLE) {
        startGame();
      } else if ((key === ' ' || key === 'enter') && (state.screen === SCREEN_WIN || state.screen === SCREEN_LOSE)) {
        startGame();
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    if (state.screen === SCREEN_PLAY && !state.dialog) {
      state.dusk += dt;
      if (isLost(state)) {
        state.screen = SCREEN_LOSE;
        audio.playLose();
        announce('Gelap menelan desa. Coba lagi.');
      }
    }
    if (state.screen === SCREEN_PLAY) audio.ambientTick(now);
    input.updateHover(state);
    handleClick(input.takeClick());
    handleKeys(input.takeKeys());
    renderer.draw(state, input.mouse, now);
  }

  announce('Kios Terakhir di Ujung Senja. Klik Mulai Bermain.');
  requestAnimationFrame(frame);
  void started;
}

if (shot) runShot(shot);
else runGame();
