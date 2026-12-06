// audio.js — semua suara dibuat dengan WebAudio (oscillator), tanpa file eksternal.
export function createAudio() {
  let context = null;
  let muted = false;
  let ambientTimer = 0;

  function ensureContext() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(frequency, duration, type, volume, when = 0) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  function playClick() { tone(660, 0.08, 'triangle', 0.12); }
  function playPickup() { tone(523, 0.1, 'sine', 0.15); tone(784, 0.14, 'sine', 0.15, 0.08); }
  function playTalk() { tone(392, 0.09, 'sine', 0.1); tone(330, 0.09, 'sine', 0.08, 0.07); }
  function playUse() { tone(440, 0.12, 'triangle', 0.14); tone(554, 0.12, 'triangle', 0.12, 0.1); }
  function playError() { tone(180, 0.18, 'sawtooth', 0.07); }
  function playWin() {
    [523, 659, 784, 1047].forEach((freq, i) => tone(freq, 0.35, 'sine', 0.16, i * 0.16));
  }
  function playLose() {
    [392, 330, 262].forEach((freq, i) => tone(freq, 0.4, 'sine', 0.12, i * 0.22));
  }

  // Angin senja: desau lembut berkala dari noise yang difilter lewat oscillator rendah.
  function ambientTick(now) {
    if (muted || !context) return;
    if (now - ambientTimer > 4000) {
      ambientTimer = now;
      tone(110, 1.8, 'sine', 0.02);
      tone(165, 1.4, 'sine', 0.015, 0.4);
    }
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  return { playClick, playPickup, playTalk, playUse, playError, playWin, playLose, ambientTick, toggleMute, isMuted: () => muted };
}
