// render.js — melukis seluruh adegan senja di canvas: langit, kios, mercusuar,
// tiga karakter, hotspot berlabel, HUD, strip inventory, dan kotak dialog.
import { CANVAS_HEIGHT, CANVAS_WIDTH, DIALOGS, HOTSPOTS, ITEM_DEFS, OBJECTIVES, WIN_LINES, LOSE_LINES } from './config.js';
import { dialogChoices, dialogHasMoreLines, dialogLine } from './dialog.js';
import { duskFraction } from './state.js';
import { hotspotVerb } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawSky(ctx, dusk) {
  const sky = ctx.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, dusk < 0.5 ? '#3a2b6b' : '#1c1440');
  sky.addColorStop(0.45, dusk < 0.5 ? '#c65d7b' : '#5b2a52');
  sky.addColorStop(0.75, '#f08a4b');
  sky.addColorStop(1, '#f7c873');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 470);
  // Matahari senja.
  const sunY = 150 + dusk * 130;
  const sun = ctx.createRadialGradient(1060, sunY, 8, 1060, sunY, 90);
  sun.addColorStop(0, 'rgba(255,236,170,0.95)');
  sun.addColorStop(0.4, 'rgba(255,170,80,0.75)');
  sun.addColorStop(1, 'rgba(255,140,60,0)');
  ctx.fillStyle = sun;
  ctx.beginPath(); ctx.arc(1060, sunY, 90, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(1060, sunY, 34, 0, Math.PI * 2); ctx.fill();
  // Bintang muncul saat gelap.
  if (dusk > 0.25) {
    ctx.fillStyle = `rgba(255,255,255,${Math.min(0.9, (dusk - 0.25) * 1.4)})`;
    const stars = [[80, 60], [220, 110], [420, 50], [640, 90], [900, 50], [1180, 90], [330, 160], [760, 40], [150, 200], [980, 140]];
    for (const [x, y] of stars) { ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill(); }
  }
  // Awan senja.
  ctx.fillStyle = 'rgba(255,190,140,0.55)';
  for (const [x, y, w] of [[140, 120, 180], [520, 90, 220], [820, 170, 160]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 40, y - 10, w / 3, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Hutan di kejauhan.
  ctx.fillStyle = '#2c4a2e';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  for (let x = 0; x <= CANVAS_WIDTH; x += 40) ctx.lineTo(x, 430 - Math.sin(x / 90) * 18 - ((x * 7) % 23));
  ctx.lineTo(CANVAS_WIDTH, 470);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#223d24';
  for (let x = 20; x < CANVAS_WIDTH; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, 452); ctx.lineTo(x + 14, 392); ctx.lineTo(x + 28, 452); ctx.closePath(); ctx.fill();
    ctx.fillRect(x + 12, 452, 4, 14);
  }
}

function drawGround(ctx) {
  const g = ctx.createLinearGradient(0, 460, 0, CANVAS_HEIGHT);
  g.addColorStop(0, '#7a5c3e');
  g.addColorStop(1, '#4e3a26');
  ctx.fillStyle = g;
  ctx.fillRect(0, 460, CANVAS_WIDTH, CANVAS_HEIGHT - 460);
  // Jalan tanah menuju mercusuar.
  ctx.fillStyle = '#a8875f';
  ctx.beginPath();
  ctx.moveTo(560, 720); ctx.lineTo(700, 720); ctx.lineTo(1160, 470); ctx.lineTo(1080, 470);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(90,60,30,0.5)';
  for (const [x, y] of [[640, 690], [760, 640], [900, 590], [1010, 540], [700, 660], [830, 610]]) {
    ctx.beginPath(); ctx.ellipse(x, y, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Rumput.
  ctx.strokeStyle = '#5d7a3a';
  ctx.lineWidth = 2;
  for (let x = 30; x < CANVAS_WIDTH; x += 55) {
    const y = 500 + ((x * 13) % 160);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y - 12); ctx.moveTo(x + 5, y); ctx.lineTo(x + 9, y - 11); ctx.stroke();
  }
}

function drawKiosk(ctx, state) {
  // Kios kayu: tiang, atap jerami, meja, dan toples.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(492, 380, 14, 160);
  ctx.fillRect(742, 380, 14, 160);
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath(); ctx.moveTo(470, 392); ctx.lineTo(778, 392); ctx.lineTo(748, 340); ctx.lineTo(500, 340); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.moveTo(500, 340); ctx.lineTo(748, 340); ctx.lineTo(724, 316); ctx.lineTo(524, 316); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a0714f';
  ctx.fillRect(486, 512, 276, 16);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(500, 528, 248, 96);
  ctx.fillStyle = '#5d3d22';
  ctx.fillRect(500, 528, 248, 8);
  // Toples jamu dan kain batik di meja.
  const jars = [['#e67e22', 520], ['#27ae60', 556], ['#c0392b', 592]];
  for (const [color, x] of jars) {
    ctx.fillStyle = color;
    roundRect(ctx, x, 478, 26, 34, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x + 4, 482, 18, 6);
  }
  ctx.fillStyle = '#7d3c98';
  ctx.fillRect(640, 496, 90, 16);
  ctx.fillStyle = '#f1c40f';
  ctx.beginPath(); ctx.arc(685, 504, 5, 0, Math.PI * 2); ctx.fill();
  // Lampu gantung kios menyala saat senja.
  const glow = 0.35 + duskFraction(state) * 0.65;
  ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(624, 340); ctx.lineTo(624, 396); ctx.stroke();
  const lampGlow = ctx.createRadialGradient(624, 408, 4, 624, 408, 46);
  lampGlow.addColorStop(0, `rgba(255,214,120,${0.85 * glow})`);
  lampGlow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath(); ctx.arc(624, 408, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7c873';
  ctx.beginPath(); ctx.arc(624, 408, 9, 0, Math.PI * 2); ctx.fill();
  // Papan nama kios.
  ctx.fillStyle = '#f5e6c8';
  roundRect(ctx, 540, 356, 168, 26, 6); ctx.fill();
  ctx.fillStyle = '#5d3d22';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('KIOS TERAKHIR', 624, 374);
  ctx.textAlign = 'left';
}

function drawLighthouse(ctx, state) {
  const lit = state.flags.lampLit;
  // Menara mercusuar kecil bercat merah-putih.
  ctx.fillStyle = '#8e3b2f';
  ctx.beginPath(); ctx.moveTo(1112, 640); ctx.lineTo(1128, 300); ctx.lineTo(1176, 300); ctx.lineTo(1192, 640); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(1118, 520, 68, 34);
  ctx.fillRect(1124, 410, 56, 34);
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(1122, 268, 60, 34);
  ctx.fillStyle = lit ? '#ffe9a8' : '#7a6a4a';
  ctx.beginPath(); ctx.arc(1152, 285, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8e3b2f';
  ctx.beginPath(); ctx.moveTo(1116, 268); ctx.lineTo(1188, 268); ctx.lineTo(1172, 238); ctx.lineTo(1132, 238); ctx.closePath(); ctx.fill();
  if (lit) {
    const beam = ctx.createLinearGradient(1152, 285, 700, 200);
    beam.addColorStop(0, 'rgba(255,233,168,0.75)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(1152, 272); ctx.lineTo(700, 150); ctx.lineTo(700, 320); ctx.lineTo(1152, 298); ctx.closePath(); ctx.fill();
    const halo = ctx.createRadialGradient(1152, 285, 6, 1152, 285, 120);
    halo.addColorStop(0, 'rgba(255,233,168,0.8)');
    halo.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(1152, 285, 120, 0, Math.PI * 2); ctx.fill();
  }
  // Pagar kecil.
  ctx.strokeStyle = '#5d3d22'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(1080, 640); ctx.lineTo(1080, 600); ctx.moveTo(1224, 640); ctx.lineTo(1224, 600); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1080, 610); ctx.lineTo(1224, 610); ctx.stroke();
}

function drawBasket(ctx) {
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath(); ctx.moveTo(150, 540); ctx.lineTo(210, 540); ctx.lineTo(202, 580); ctx.lineTo(158, 580); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e67e22';
  ctx.beginPath(); ctx.arc(165, 538, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f39c12';
  ctx.beginPath(); ctx.arc(185, 534, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#27ae60';
  ctx.beginPath(); ctx.arc(200, 540, 9, 0, Math.PI * 2); ctx.fill();
}

function drawLetter(ctx) {
  ctx.save();
  ctx.translate(705, 485);
  ctx.rotate(-0.12);
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(-22, -14, 44, 28);
  ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 1.5;
  ctx.strokeRect(-22, -14, 44, 28);
  ctx.beginPath(); ctx.moveTo(-22, -14); ctx.lineTo(0, 2); ctx.lineTo(22, -14); ctx.stroke();
  ctx.restore();
}

function drawCharacter(ctx, who, x, y, time) {
  const bob = Math.sin(time / 500 + x) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  if (who === 'nenek') {
    // Nenek Sari: kebaya ungu, sanggul abu-abu, selendang.
    ctx.fillStyle = '#6c3483';
    ctx.beginPath(); ctx.moveTo(-26, 78); ctx.lineTo(-18, 8); ctx.lineTo(18, 8); ctx.lineTo(26, 78); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8e44ad';
    ctx.fillRect(-24, 8, 48, 10);
    ctx.fillStyle = '#f1c27d';
    ctx.beginPath(); ctx.arc(0, -12, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cfd8dc';
    ctx.beginPath(); ctx.arc(0, -26, 12, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -28, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c3e50';
    ctx.beginPath(); ctx.arc(-6, -14, 2, 0, Math.PI * 2); ctx.arc(6, -14, 2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7b241c'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, -6, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.strokeStyle = '#f39c12'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-16, 14); ctx.quadraticCurveTo(-30, 40, -12, 52); ctx.stroke();
    ctx.fillStyle = '#f1c27d';
    ctx.beginPath(); ctx.arc(-13, 53, 5, 0, Math.PI * 2); ctx.fill();
  } else if (who === 'darman') {
    // Pak Darman: seragam kakhi, topi, tas pos.
    ctx.fillStyle = '#a89a6a';
    ctx.beginPath(); ctx.moveTo(-24, 78); ctx.lineTo(-18, 6); ctx.lineTo(18, 6); ctx.lineTo(24, 78); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a7d4f';
    ctx.fillRect(-18, 30, 36, 6);
    ctx.fillStyle = '#f1c27d';
    ctx.beginPath(); ctx.arc(0, -14, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5d4037';
    ctx.beginPath(); ctx.arc(-6, -16, 2, 0, Math.PI * 2); ctx.arc(6, -16, 2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -6); ctx.stroke();
    ctx.strokeStyle = '#7b241c'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, -6, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    // Topi dan kumis.
    ctx.fillStyle = '#6d5c2e';
    ctx.beginPath(); ctx.arc(0, -24, 15, Math.PI, 0); ctx.fill();
    ctx.fillRect(-17, -26, 34, 5);
    ctx.fillStyle = '#4a3b22';
    ctx.fillRect(-8, -10, 16, 3);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(18, 20, 22, 30);
    ctx.fillStyle = '#f5e6c8';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.fillText('POS', 22, 38);
  } else {
    // Pemain: penjaga kios muda, baju hijau, topi caping kecil.
    ctx.fillStyle = '#1e8449';
    ctx.beginPath(); ctx.moveTo(-24, 78); ctx.lineTo(-17, 6); ctx.lineTo(17, 6); ctx.lineTo(24, 78); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f1c27d';
    ctx.beginPath(); ctx.arc(0, -14, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c3e50';
    ctx.beginPath(); ctx.arc(-6, -16, 2.2, 0, Math.PI * 2); ctx.arc(6, -16, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7b241c'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, -7, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.moveTo(-20, -24); ctx.lineTo(20, -24); ctx.lineTo(0, -34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(-20, -26, 40, 4);
  }
  ctx.restore();
}

function drawHotspotMarkers(ctx, state, time) {
  for (const spot of HOTSPOTS) {
    const hovered = state.hoverHotspot === spot.id;
    const pulse = 0.5 + 0.5 * Math.sin(time / 350);
    const r = spot.r * (hovered ? 1.08 : 0.92) + pulse * 3;
    ctx.save();
    ctx.strokeStyle = hovered ? '#ffe27a' : 'rgba(255,226,122,0.85)';
    ctx.lineWidth = hovered ? 4 : 2.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.arc(spot.x, spot.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = hovered ? '#ffe27a' : 'rgba(255,226,122,0.9)';
    ctx.beginPath(); ctx.arc(spot.x, spot.y - r, 5, 0, Math.PI * 2); ctx.fill();
    // Label chip — selalu di ATAS lingkaran supaya tidak tertutup kotak dialog.
    ctx.font = 'bold 14px Georgia, serif';
    const label = `${spot.verb} · ${spot.label}`;
    const w = ctx.measureText(label).width + 18;
    const lx = Math.max(8, Math.min(CANVAS_WIDTH - w - 8, spot.x - w / 2));
    const ly = spot.y - spot.r - 32;
    ctx.fillStyle = hovered ? 'rgba(40,24,8,0.92)' : 'rgba(40,24,8,0.75)';
    roundRect(ctx, lx, ly, w, 24, 12); ctx.fill();
    ctx.strokeStyle = hovered ? '#ffe27a' : 'rgba(255,226,122,0.6)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, lx, ly, w, 24, 12); ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.fillText(label, lx + w / 2, ly + 17);
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

function drawItemIcon(ctx, itemId, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 48;
  ctx.scale(s, s);
  if (itemId === 'korek') {
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(18, 6, 12, 26);
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(20, 6, 8, 8);
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(21, 30, 6, 12);
  } else if (itemId === 'jamu') {
    ctx.fillStyle = '#f5e6c8';
    ctx.beginPath(); ctx.moveTo(10, 18); ctx.lineTo(38, 18); ctx.lineTo(34, 40); ctx.lineTo(14, 40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f39c12';
    ctx.fillRect(12, 20, 24, 8);
    ctx.strokeStyle = '#f5e6c8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(38, 28, 7, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  } else if (itemId === 'kunci') {
    ctx.strokeStyle = '#f1c40f'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(18, 16, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(25, 22); ctx.lineTo(38, 38); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(33, 32); ctx.lineTo(38, 28); ctx.moveTo(36, 36); ctx.lineTo(41, 32); ctx.stroke();
  } else if (itemId === 'minyak') {
    ctx.fillStyle = '#9b59b6';
    roundRect(ctx, 14, 14, 20, 28, 6); ctx.fill();
    ctx.fillStyle = '#6c3483';
    ctx.fillRect(20, 6, 8, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(17, 18, 5, 18);
  } else if (itemId === 'surat') {
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(8, 12, 32, 24);
    ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 2;
    ctx.strokeRect(8, 12, 32, 24);
    ctx.beginPath(); ctx.moveTo(8, 12); ctx.lineTo(24, 26); ctx.lineTo(40, 12); ctx.stroke();
  }
  ctx.restore();
}

function drawHud(ctx, state) {
  const dusk = duskFraction(state);
  // Bilah atas.
  ctx.fillStyle = 'rgba(20,12,6,0.82)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 44);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('KIOS TERAKHIR DI UJUNG SENJA', 16, 29);
  // Meter senja.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 880, 12, 220, 20, 10); ctx.fill();
  const meter = ctx.createLinearGradient(880, 0, 1100, 0);
  meter.addColorStop(0, '#f7c873');
  meter.addColorStop(1, '#8e44ad');
  ctx.fillStyle = meter;
  roundRect(ctx, 880, 12, 220 * dusk, 20, 10); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(dusk < 0.33 ? 'Senja' : dusk < 0.66 ? 'Magrib' : dusk < 1 ? 'Hampir gelap!' : 'Gelap', 1110, 27);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`Langkah: ${state.moves}`, 760, 27);
  // Panel tujuan.
  ctx.fillStyle = 'rgba(20,12,6,0.78)';
  roundRect(ctx, 12, 54, 300, 118, 10); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('TUJUAN — Nyalakan mercusuar', 24, 76);
  ctx.font = '13px Georgia, serif';
  OBJECTIVES.forEach((obj, i) => {
    const done = state.objectivesDone[obj.id];
    ctx.fillStyle = done ? '#7ee081' : '#f5e6c8';
    ctx.fillText(`${done ? '✓' : '○'} ${obj.text}`, 24, 98 + i * 20);
  });
  // Log.
  ctx.fillStyle = 'rgba(20,12,6,0.6)';
  roundRect(ctx, 12, 180, 300, 86, 10); ctx.fill();
  // Log — gambar SEMUA baris hasil wrap (maks 4 baris muat di panel),
  // bukan hanya baris pertama tiap entri yang terpotong di tengah kalimat.
  ctx.fillStyle = '#d5c9a8';
  ctx.font = 'italic 12px Georgia, serif';
  let logY = 200;
  for (const line of state.log.slice(0, 3)) {
    for (const part of wrapText(ctx, line, 276)) {
      if (logY > 252) break;
      ctx.fillText(part, 22, logY);
      logY += 16;
    }
    if (logY > 252) break;
  }
  // Pesan (toast) di tengah atas adegan.
  if (state.message) {
    ctx.font = '15px Georgia, serif';
    const w = ctx.measureText(state.message).width + 28;
    ctx.fillStyle = 'rgba(20,12,6,0.8)';
    roundRect(ctx, (CANVAS_WIDTH - w) / 2, 58, w, 28, 14); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.fillText(state.message, CANVAS_WIDTH / 2, 77);
    ctx.textAlign = 'left';
  }
}

function drawInventory(ctx, state) {
  const y = 664;
  ctx.fillStyle = 'rgba(20,12,6,0.88)';
  ctx.fillRect(0, y, CANVAS_WIDTH, 56);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('TAS:', 16, y + 34);
  state.inventory.forEach((itemId, i) => {
    const x = 70 + i * 76;
    const selected = state.selectedItem === itemId;
    ctx.fillStyle = selected ? '#ffe27a' : 'rgba(255,255,255,0.14)';
    roundRect(ctx, x, y + 6, 64, 44, 8); ctx.fill();
    if (selected) { ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 2.5; roundRect(ctx, x, y + 6, 64, 44, 8); ctx.stroke(); }
    drawItemIcon(ctx, itemId, x + 6, y + 8, 40);
    ctx.fillStyle = selected ? '#3a2a18' : '#f5e6c8';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEM_DEFS[itemId].name, x + 32, y + 46);
    ctx.textAlign = 'left';
  });
  for (let i = state.inventory.length; i < 5; i += 1) {
    const x = 70 + i * 76;
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    roundRect(ctx, x, y + 6, 64, 44, 8); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.fillStyle = '#d5c9a8';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('Klik item untuk memilih, lalu klik orang/benda untuk memakainya.  [M] suara  ·  [Esc] tutup dialog', 480, y + 34);
}

function drawDialog(ctx, state) {
  if (!state.dialog) return;
  const node = state.dialog.node;
  const y = 492;
  ctx.fillStyle = 'rgba(20,12,6,0.92)';
  roundRect(ctx, 60, y, 1160, 164, 12); ctx.fill();
  ctx.strokeStyle = '#ffe27a';
  ctx.lineWidth = 2;
  roundRect(ctx, 60, y, 1160, 164, 12); ctx.stroke();
  ctx.fillStyle = '#ffe27a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(node.speaker, 84, y + 28);
  ctx.fillStyle = '#f5e6c8';
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, dialogLine(state), 1100);
  lines.forEach((line, i) => ctx.fillText(line, 84, y + 56 + i * 24));
  if (dialogHasMoreLines(state)) {
    ctx.fillStyle = '#ffe27a';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('▼ Klik untuk lanjut...', 84, y + 142);
  } else {
    dialogChoices(state).forEach((choice, i) => {
      const by = y + 96 + i * 30;
      ctx.fillStyle = 'rgba(255,226,122,0.34)';
      roundRect(ctx, 84, by, 1112, 28, 8); ctx.fill();
      ctx.strokeStyle = '#ffe27a';
      ctx.lineWidth = 1.5;
      roundRect(ctx, 84, by, 1112, 28, 8); ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText(`› ${choice.text}`, 98, by + 19);
    });
  }
}

function drawTitleCard(ctx, state) {
  ctx.fillStyle = 'rgba(10,6,20,0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = 'rgba(20,12,6,0.9)';
  roundRect(ctx, 290, 150, 700, 330, 16); ctx.fill();
  ctx.strokeStyle = '#ffe27a';
  ctx.lineWidth = 2.5;
  roundRect(ctx, 290, 150, 700, 330, 16); ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('KIOS TERAKHIR', 640, 220);
  ctx.fillText('DI UJUNG SENJA', 640, 266);
  ctx.fillStyle = '#f5e6c8';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText('Sebuah petualangan point-and-click di desa tepi hutan.', 640, 306);
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Bantu penjaga kios menyalakan lampu mercusuar sebelum gelap.', 640, 332);
  ctx.fillText('Bicara dengan Nenek Sari dan Pak Darman — mereka mengingat kebaikanmu.', 640, 356);
  ctx.fillStyle = '#ffe27a';
  roundRect(ctx, 520, 386, 240, 48, 10); ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('▶  MULAI BERMAIN', 640, 417);
  ctx.fillStyle = '#d5c9a8';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Klik orang & benda untuk berinteraksi  ·  Klik item di tas untuk memakainya', 640, 458);
  ctx.textAlign = 'left';
  void state;
}

function drawEndCard(ctx, state, won) {
  ctx.fillStyle = won ? 'rgba(10,20,8,0.45)' : 'rgba(8,6,20,0.6)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = 'rgba(20,12,6,0.92)';
  roundRect(ctx, 290, 150, 700, 340, 16); ctx.fill();
  ctx.strokeStyle = '#ffe27a';
  ctx.lineWidth = 2.5;
  roundRect(ctx, 290, 150, 700, 340, 16); ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(won ? '☀  LAMPU MENYALA!' : '🌙  GELAP MENELAN DESA', 640, 214);
  ctx.fillStyle = '#f5e6c8';
  ctx.font = '17px Georgia, serif';
  const lines = won ? WIN_LINES : LOSE_LINES;
  lines.forEach((line, i) => {
    wrapText(ctx, line, 620).forEach((wrapped, j) => ctx.fillText(wrapped, 640, 258 + i * 52 + j * 24));
  });
  ctx.fillStyle = '#d5c9a8';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(`Langkah yang kau ambil: ${state.moves}   ·   Tujuan selesai: ${Object.values(state.objectivesDone).filter(Boolean).length}/4`, 640, 380);
  ctx.fillStyle = '#ffe27a';
  roundRect(ctx, 520, 406, 240, 48, 10); ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('↻  MAIN LAGI', 640, 437);
  ctx.textAlign = 'left';
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;

  function drawCursor(state, mouse) {
    if (!mouse.inside || state.screen === 'title') return;
    const label = state.hoverHotspot ? hotspotVerb(state, state.hoverHotspot) : state.selectedItem ? `Pakai ${ITEM_DEFS[state.selectedItem].name}` : 'Lihat';
    ctx.save();
    ctx.fillStyle = '#ffe27a';
    ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.font = 'bold 13px Georgia, serif';
    const w = ctx.measureText(label).width + 16;
    ctx.fillStyle = 'rgba(20,12,6,0.9)';
    roundRect(ctx, mouse.x + 12, mouse.y + 10, w, 22, 11); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(label, mouse.x + 20, mouse.y + 26);
    ctx.restore();
  }

  function draw(state, mouse, time) {
    const dusk = duskFraction(state);
    drawSky(ctx, dusk);
    drawGround(ctx);
    drawLighthouse(ctx, state);
    drawKiosk(ctx, state);
    drawBasket(ctx);
    drawLetter(ctx);
    drawCharacter(ctx, 'nenek', 300, 430, time);
    drawCharacter(ctx, 'darman', 880, 440, time);
    drawCharacter(ctx, 'player', 440, 460, time);
    if (state.screen === 'play') {
      drawHotspotMarkers(ctx, state, time);
      drawHud(ctx, state);
      drawInventory(ctx, state);
      drawDialog(ctx, state);
      // Gelap menutup adegan saat senja habis.
      if (dusk > 0.7 && !state.flags.lampLit) {
        ctx.fillStyle = `rgba(8,6,20,${(dusk - 0.7) * 1.6})`;
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        drawInventory(ctx, state);
      }
      drawCursor(state, mouse);
    } else if (state.screen === 'title') {
      drawTitleCard(ctx, state);
    } else if (state.screen === 'win') {
      drawHud(ctx, state);
      drawInventory(ctx, state);
      drawEndCard(ctx, state, true);
    } else if (state.screen === 'lose') {
      drawEndCard(ctx, state, false);
    }
  }

  return { draw, drawItemIcon };
}
