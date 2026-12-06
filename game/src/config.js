// config.js — semua konstanta, definisi item, hotspot, dan pohon dialog
// "Kios Terakhir di Ujung Senja": point-and-click adventure di desa tepi hutan.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const DUSK_SECONDS = 300;
export const STORAGE_BEST_KEY = 'kios-terakhir-best';

export const ITEM_DEFS = {
  korek: { id: 'korek', name: 'Korek Api', color: '#e74c3c', blurb: 'Korek api tua peninggalan ayah.' },
  jamu: { id: 'jamu', name: 'Jamu Kunyit', color: '#f39c12', blurb: 'Segelas jamu hangat dari Nenek Sari.' },
  kunci: { id: 'kunci', name: 'Kunci Laci', color: '#f1c40f', blurb: 'Kunci kuningan kecil, masih hangat.' },
  minyak: { id: 'minyak', name: 'Minyak Lampu', color: '#9b59b6', blurb: 'Botol minyak tanah untuk lampu mercusuar.' },
  surat: { id: 'surat', name: 'Surat Wasiat', color: '#ecf0f1', blurb: 'Surat wasiat ayah: "Nyalakan lampunya."' },
};

export const HOTSPOTS = [
  { id: 'nenek', x: 300, y: 430, r: 62, label: 'Nenek Sari', verb: 'Bicara', kind: 'npc' },
  { id: 'darman', x: 880, y: 440, r: 62, label: 'Pak Darman', verb: 'Bicara', kind: 'npc' },
  { id: 'laci', x: 560, y: 520, r: 46, label: 'Laci Kios', verb: 'Buka', kind: 'prop' },
  { id: 'mercusuar', x: 1150, y: 330, r: 70, label: 'Mercusuar', verb: 'Periksa', kind: 'prop' },
  { id: 'jamu', x: 180, y: 540, r: 44, label: 'Keranjang Jamu', verb: 'Ambil', kind: 'prop' },
  { id: 'surat', x: 705, y: 485, r: 40, label: 'Surat Wasiat', verb: 'Baca', kind: 'prop' },
];

export const OBJECTIVES = [
  { id: 'jamu', text: 'Minta jamu hangat pada Nenek Sari' },
  { id: 'kunci', text: 'Dapatkan Kunci Laci dari Pak Darman' },
  { id: 'minyak', text: 'Ambil Minyak Lampu dari laci kios' },
  { id: 'nyala', text: 'Nyalakan lampu mercusuar sebelum gelap' },
];

export const DIALOGS = {
  nenekFirst: {
    speaker: 'Nenek Sari',
    lines: [
      'Nak, senja sudah turun. Kalau lampu mercusuar tidak menyala, perahu Bapakmu tak bisa pulang.',
      'Bawakan dulu jamu ini untuk Pak Darman — kakinya pegal sejak pagi. Nanti dia membantumu.',
    ],
    choices: [
      { text: 'Terima kasih, Nek. Saya antar jamunya.', next: 'nenekGiveJamu' },
      { text: 'Mercusuar itu kenapa padam?', next: 'nenekStory' },
    ],
  },
  nenekGiveJamu: {
    speaker: 'Nenek Sari',
    lines: ['Ini, segelas jamu kunyit. Masih hangat. Pak Darman menunggu di dekat mercusuar.'],
    choices: [{ text: '(Ambil Jamu Kunyit)', next: null, give: 'jamu' }],
  },
  nenekStory: {
    speaker: 'Nenek Sari',
    lines: [
      'Dulu ayahmu yang menjaga lampu itu, Nak. Tiap senja ia naik, menyalakan, lalu melambaikan tangan.',
      'Sekarang giliranmu. Tapi laci kios terkunci — kuncinya ada pada Pak Darman.',
    ],
    choices: [{ text: 'Saya akan cari kuncinya.', next: 'nenekFirst' }],
  },
  nenekAfterJamu: {
    speaker: 'Nenek Sari',
    lines: ['Jamu sudah kau antar? Bagus. Pak Darman itu keras kepala, tapi hatinya lembut.'],
    choices: [{ text: 'Saya lanjutkan, Nek.', next: null }],
  },
  darmanFirst: {
    speaker: 'Pak Darman',
    lines: [
      'Hmph. Surat-surat ini menumpuk, kakiku pegal, dan kau tanya soal kunci laci?',
      'Kunci itu aman di sakuku. Aku tidak memberikannya pada sembarang orang.',
    ],
    choices: [
      { text: 'Nenek Sari menitipkan jamu hangat untuk Bapak.', next: 'darmanJamu', needs: 'jamu' },
      { text: 'Tolong, Pak. Perahu-perahu menunggu lampu mercusuar.', next: 'darmanPlead' },
    ],
  },
  darmanPlead: {
    speaker: 'Pak Darman',
    lines: ['Aku tahu, Nak. Tapi kakiku ini... ah, sudahlah. Kalau ada jamu hangat, lain cerita.'],
    choices: [{ text: 'Saya carikan jamu dulu.', next: null }],
  },
  darmanJamu: {
    speaker: 'Pak Darman',
    lines: [
      'Jamu kunyit Nenek Sari... ahh, hangatnya sampai ke lutut. Kau anak baik, Nak.',
      'Dengar: dulu ayahmu pernah menolongku saat sepedaku mogok di hutan. Hutang itu kubayar hari ini.',
    ],
    choices: [{ text: '(Serahkan Jamu Kunyit)', next: 'darmanGiveKey', take: 'jamu' }],
  },
  darmanGiveKey: {
    speaker: 'Pak Darman',
    lines: [
      'Ini kuncinya. Laci kios itu menyimpan minyak lampu ayahmu. Cepat, senja tidak menunggu.',
      'Kalau lampu sudah menyala, aku yang akan mengantar surat wasiat ayahmu ke balai desa.',
    ],
    choices: [{ text: '(Terima Kunci Laci)', next: null, give: 'kunci', flag: 'darmanHelped' }],
  },
  darmanAfter: {
    speaker: 'Pak Darman',
    lines: [
      'Kau sudah kubantu, Nak — dan jamu itu sudah kuhabiskan. Sekarang buka lacinya, ambil minyaknya.',
      'Ayahmu pasti bangga melihat lampunya menyala lagi.',
    ],
    choices: [{ text: 'Terima kasih, Pak Darman.', next: null }],
  },
  suratRead: {
    speaker: 'Surat Wasiat Ayah',
    lines: [
      '"Nak, kalau kau membaca ini, berarti senja terakhirku sudah lewat. Jangan takut gelap."',
      '"Minyak ada di laci. Korek ada di sakumu. Nyalakan lampunya — desa ini butuh cahayamu."',
    ],
    choices: [{ text: '(Lipat suratnya baik-baik)', next: null, give: 'surat' }],
  },
};

export const WIN_LINES = [
  'Cahaya keemasan membelah senja. Dari kejauhan, perahu-perahu membunyikan klaksonnya.',
  'Nenek Sari tersenyum. Pak Darman mengangkat topinya. Lampu ayahmu menyala lagi — dan desa ini pulang.',
];

export const LOSE_LINES = [
  'Gelap menelan desa. Lampu mercusuar tetap padam, dan perahu-perahu berputar di teluk.',
  'Tapi senja esok akan datang lagi. Coba lagi, Nak — kios ini masih menunggumu.',
];
