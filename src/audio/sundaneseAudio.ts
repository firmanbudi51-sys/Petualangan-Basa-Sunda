import type {SpeechSpeed, VowelKey} from '../types/game';

/**
 * Modul Audio Basa Sunda:
 * 1. Pengucapan Web Speech API (prioritas suara su-ID / id-ID / ms-MY) + normalisasi fonetik é/e/eu
 * 2. Demo forman vokal (é / e / eu) berbasis Web Audio API
 * 3. Musik Instrumental Kecapi Suling Sunda (Pélog Degung / Cianjuran):
 *    - Kecapi Indung (physical-modeling Karplus-Strong bass & sapuan arpeggio lembut)
 *    - Kecapi Rincik (petikan tinggi berhias / ricikan dengan rubato alami)
 *    - Suling Sunda 6 lubang (melodi liris dengan léong / glide, vibrato alami, & napas bambu)
 *    - Akustik pendopo hangat (Convolution Reverb prosedural & stereo panning lembut)
 * 4. Efek suara interaktif & alarm timer 30 detik
 */

let audioCtx: AudioContext | null = null;
let isMutedGlobal = false;
let isMusicEnabledGlobal = true;
let musicLoopTimerId: number | null = null;
let musicMasterGain: GainNode | null = null;
let reverbNode: ConvolverNode | null = null;
let phraseCursor = 0;

// Cache buffer Karplus-Strong supaya CPU tetap ringan
const pluckCache = new Map<string, AudioBuffer>();

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
    if (AudioContextCtor) {
      audioCtx = new AudioContextCtor();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Membuat impulse response reverb halus meniru ruangan kayu / pendopo Sunda.
 */
function getPendopoReverb(ctx: AudioContext): ConvolverNode {
  if (reverbNode) return reverbNode;
  const duration = 2.6;
  const length = Math.floor(ctx.sampleRate * duration);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const decay = Math.pow(1 - i / length, 2.7);
      // Warm gentle diffused reflections
      const rand = Math.random() * 2 - 1;
      data[i] = rand * decay * 0.42;
    }
  }

  reverbNode = ctx.createConvolver();
  reverbNode.buffer = impulse;
  return reverbNode;
}

function getMusicBus(ctx: AudioContext): {dry: GainNode; wet: GainNode} {
  if (!musicMasterGain) {
    musicMasterGain = ctx.createGain();
    musicMasterGain.gain.value = isMutedGlobal || !isMusicEnabledGlobal ? 0 : 0.48;

    const masterFilter = ctx.createBiquadFilter();
    masterFilter.type = 'lowpass';
    masterFilter.frequency.value = 4200;

    musicMasterGain.connect(masterFilter);
    masterFilter.connect(ctx.destination);
  }

  const dry = ctx.createGain();
  dry.gain.value = 0.72;
  dry.connect(musicMasterGain);

  const wet = ctx.createGain();
  wet.gain.value = 0.45;
  wet.connect(getPendopoReverb(ctx));
  getPendopoReverb(ctx).connect(musicMasterGain);

  return {dry, wet};
}

export function setAudioMuted(muted: boolean) {
  isMutedGlobal = muted;
  if (musicMasterGain && audioCtx) {
    const target = muted || !isMusicEnabledGlobal ? 0 : 0.48;
    musicMasterGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.12);
  }
  if (muted) {
    stopSpeech();
  }
}

export function setMusicEnabled(enabled: boolean) {
  isMusicEnabledGlobal = enabled;
  if (musicMasterGain && audioCtx) {
    const target = isMutedGlobal || !enabled ? 0 : 0.48;
    musicMasterGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.16);
  }
  if (enabled && !isMutedGlobal) {
    startKecapiSuling();
  } else {
    stopKecapiSuling();
  }
}

export function stopSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Abaikan pembatasan browser
    }
  }
}

/**
 * Physical Modeling Karplus-Strong untuk petikan senar kawat Kecapi Sunda
 * (menghasilkan karakter petikan nyaring hangat + dengung kayu alami).
 */
function createKecapiPluckBuffer(
  ctx: AudioContext,
  freq: number,
  duration: number,
  brightness: number,
): AudioBuffer {
  const key = `${freq.toFixed(1)}_${duration.toFixed(1)}_${brightness.toFixed(2)}`;
  const cached = pluckCache.get(key);
  if (cached) return cached;

  const sampleRate = ctx.sampleRate;
  const totalSamples = Math.floor(sampleRate * duration);
  const buffer = ctx.createBuffer(1, totalSamples, sampleRate);
  const output = buffer.getChannelData(0);

  const period = Math.max(2, Math.round(sampleRate / freq));
  const ring = new Float32Array(period);

  // Eksitasi awal mirip kuku/jari memetik senar (lembut & berkarakter kayu)
  for (let i = 0; i < period; i++) {
    const shaped = (Math.random() * 2 - 1) * brightness;
    const warmFundamental = Math.sin((2 * Math.PI * i) / period) * (1 - brightness * 0.45);
    ring[i] = shaped + warmFundamental;
  }

  // Filter redaman senar
  const damping = freq < 260 ? 0.9968 : freq < 500 ? 0.9952 : 0.9935;
  let ptr = 0;
  let prev = 0;

  for (let i = 0; i < totalSamples; i++) {
    const curr = ring[ptr];
    const nextIdx = (ptr + 1) % period;
    const filtered = (curr + ring[nextIdx]) * 0.5 * damping;
    // Slight wooden body smoothness
    const sample = filtered * 0.8 + prev * 0.2;
    ring[ptr] = filtered;
    prev = sample;
    output[i] = sample;
    ptr = nextIdx;
  }

  // Soft fade out tail to prevent clicks
  const fadeLen = Math.min(2048, totalSamples);
  for (let i = 0; i < fadeLen; i++) {
    output[totalSamples - 1 - i] *= i / fadeLen;
  }

  pluckCache.set(key, buffer);
  return buffer;
}

function playKecapiNote(
  ctx: AudioContext,
  bus: {dry: GainNode; wet: GainNode},
  freq: number,
  whenOffset: number,
  gainAmount: number,
  panPos: number,
  kind: 'indung' | 'rincik',
) {
  const duration = kind === 'indung' ? 3.2 : 1.9;
  const brightness = kind === 'indung' ? 0.52 : 0.68;
  const buffer = createKecapiPluckBuffer(ctx, freq, duration, brightness);

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  // Resonansi badan kayu kecapi
  const bodyFilter = ctx.createBiquadFilter();
  bodyFilter.type = 'lowpass';
  bodyFilter.frequency.value = kind === 'indung' ? 1850 : 3200;

  const gain = ctx.createGain();
  const startAt = ctx.currentTime + whenOffset;
  gain.gain.setValueAtTime(gainAmount, startAt);

  if (typeof ctx.createStereoPanner === 'function') {
    const pan = ctx.createStereoPanner();
    pan.pan.value = panPos;
    src.connect(bodyFilter);
    bodyFilter.connect(gain);
    gain.connect(pan);
    pan.connect(bus.dry);
    pan.connect(bus.wet);
  } else {
    src.connect(bodyFilter);
    bodyFilter.connect(gain);
    gain.connect(bus.dry);
    gain.connect(bus.wet);
  }

  src.start(startAt);
}

/**
 * Suling Sunda 6-lubang (tiupan liris dengan cengkok / léong, napas lembut, & vibrato alami)
 */
function playSulingNote(
  ctx: AudioContext,
  bus: {dry: GainNode; wet: GainNode},
  freq: number,
  whenOffset: number,
  duration: number,
  volume = 0.24,
  slideFromFreq?: number,
) {
  const startAt = ctx.currentTime + whenOffset;
  const endAt = startAt + duration;

  // Nada dasar suling bambu + harmonik ke-2 halus (ciri tiupan kayu/bambu)
  const oscMain = ctx.createOscillator();
  const oscHarm = ctx.createOscillator();
  oscMain.type = 'sine';
  oscHarm.type = 'triangle';

  const startFreq = slideFromFreq ?? freq * 0.96;
  oscMain.frequency.setValueAtTime(startFreq, startAt);
  oscMain.frequency.exponentialRampToValueAtTime(freq, startAt + Math.min(0.24, duration * 0.25));

  oscHarm.frequency.setValueAtTime(startFreq * 2, startAt);
  oscHarm.frequency.exponentialRampToValueAtTime(
    freq * 2,
    startAt + Math.min(0.24, duration * 0.25),
  );

  // Cengkok / vibrato lambat khas Suling Sunda yang baru masuk setelah nada stabil
  const vib = ctx.createOscillator();
  const vibDepth = ctx.createGain();
  vib.type = 'sine';
  vib.frequency.value = 4.35;
  vibDepth.gain.setValueAtTime(0.0, startAt);
  vibDepth.gain.linearRampToValueAtTime(freq * 0.011, startAt + Math.min(0.55, duration * 0.4));
  vibDepth.gain.setValueAtTime(freq * 0.012, endAt - 0.25);
  vibDepth.gain.linearRampToValueAtTime(0.0, endAt);

  vib.connect(vibDepth);
  vibDepth.connect(oscMain.frequency);
  vibDepth.connect(oscHarm.frequency);

  const harmGain = ctx.createGain();
  harmGain.gain.value = 0.09;

  const fluteFilter = ctx.createBiquadFilter();
  fluteFilter.type = 'lowpass';
  fluteFilter.frequency.setValueAtTime(freq * 3.1, startAt);

  // Amplop napas alami
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, startAt);
  env.gain.exponentialRampToValueAtTime(volume, startAt + Math.min(0.32, duration * 0.22));
  env.gain.setValueAtTime(volume * 0.88, startAt + duration * 0.68);
  env.gain.exponentialRampToValueAtTime(0.0001, endAt);

  // Desis napas bambu lembut di sekitar lubang tiup
  const breathLen = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const breathBuf = ctx.createBuffer(1, breathLen, ctx.sampleRate);
  const bData = breathBuf.getChannelData(0);
  for (let i = 0; i < breathLen; i++) {
    bData[i] = Math.random() * 2 - 1;
  }
  const breath = ctx.createBufferSource();
  breath.buffer = breathBuf;
  const breathFilter = ctx.createBiquadFilter();
  breathFilter.type = 'bandpass';
  breathFilter.frequency.value = freq * 1.1;
  breathFilter.Q.value = 8;
  const breathGain = ctx.createGain();
  breathGain.gain.setValueAtTime(0.0001, startAt);
  breathGain.gain.exponentialRampToValueAtTime(volume * 0.16, startAt + 0.18);
  breathGain.gain.exponentialRampToValueAtTime(0.0001, endAt);

  oscMain.connect(fluteFilter);
  oscHarm.connect(harmGain);
  harmGain.connect(fluteFilter);
  fluteFilter.connect(env);

  breath.connect(breathFilter);
  breathFilter.connect(breathGain);

  env.connect(bus.dry);
  env.connect(bus.wet);
  breathGain.connect(bus.wet);

  oscMain.start(startAt);
  oscHarm.start(startAt);
  vib.start(startAt);
  breath.start(startAt);

  oscMain.stop(endAt + 0.08);
  oscHarm.stop(endAt + 0.08);
  vib.stop(endAt + 0.08);
  breath.stop(endAt + 0.08);
}

/**
 * Laras Pélog Degung Sunda (da - mi - na - ti - la) dalam kunci G hangat:
 * 1=G, 2=F#, 3=D, 4=C, 5=B (karakter syahdu Cianjuran Priangan!)
 */
const LARAS = {
  G2: 98.0,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  Fs3: 185.0,
  G3: 196.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  Fs4: 369.99,
  G4: 392.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  Fs5: 739.99,
  G5: 783.99,
};

interface EnsembleBar {
  durationSec: number;
  indung: Array<{f: number; t: number; v: number}>;
  rincik: Array<{f: number; t: number; v: number}>;
  suling: Array<{f: number; t: number; d: number; from?: number; v?: number}>;
}

// 4 frasa Kecapi Suling autentik (total ~24 detik berulang mengalir lembut)
const KECAPI_SULING_SCORE: EnsembleBar[] = [
  // Frasa 1: Pangkat / pembuka kecapi + masuk suling lembut
  {
    durationSec: 6.2,
    indung: [
      {f: LARAS.G2, t: 0.0, v: 0.56},
      {f: LARAS.D3, t: 0.14, v: 0.42},
      {f: LARAS.G3, t: 0.28, v: 0.36},
      {f: LARAS.B3, t: 0.42, v: 0.32},
      {f: LARAS.D3, t: 2.2, v: 0.46},
      {f: LARAS.C3, t: 4.1, v: 0.48},
      {f: LARAS.G3, t: 4.28, v: 0.34},
    ],
    rincik: [
      {f: LARAS.G4, t: 0.9, v: 0.16},
      {f: LARAS.D4, t: 1.35, v: 0.14},
      {f: LARAS.B4, t: 1.75, v: 0.16},
      {f: LARAS.G4, t: 2.8, v: 0.14},
      {f: LARAS.Fs4, t: 3.3, v: 0.13},
      {f: LARAS.D4, t: 3.7, v: 0.14},
      {f: LARAS.C5, t: 4.8, v: 0.16},
      {f: LARAS.G4, t: 5.3, v: 0.14},
      {f: LARAS.D4, t: 5.7, v: 0.13},
    ],
    suling: [
      {f: LARAS.G5, t: 0.7, d: 2.1, from: LARAS.Fs5, v: 0.22},
      {f: LARAS.Fs5, t: 2.9, d: 1.4, from: LARAS.G5, v: 0.2},
      {f: LARAS.D5, t: 4.35, d: 1.75, from: LARAS.C5, v: 0.22},
    ],
  },
  // Frasa 2: Gelombang lembut menurun ke nada la (C4) & da (G4)
  {
    durationSec: 6.0,
    indung: [
      {f: LARAS.B2, t: 0.0, v: 0.52},
      {f: LARAS.Fs3, t: 0.16, v: 0.38},
      {f: LARAS.B3, t: 0.32, v: 0.32},
      {f: LARAS.G2, t: 2.15, v: 0.5},
      {f: LARAS.D3, t: 2.34, v: 0.38},
      {f: LARAS.C3, t: 4.0, v: 0.45},
      {f: LARAS.G3, t: 4.2, v: 0.34},
    ],
    rincik: [
      {f: LARAS.B4, t: 0.85, v: 0.15},
      {f: LARAS.Fs4, t: 1.3, v: 0.13},
      {f: LARAS.D4, t: 1.72, v: 0.14},
      {f: LARAS.G4, t: 2.75, v: 0.16},
      {f: LARAS.D4, t: 3.22, v: 0.14},
      {f: LARAS.B3, t: 3.65, v: 0.12},
      {f: LARAS.G4, t: 4.7, v: 0.15},
      {f: LARAS.C5, t: 5.15, v: 0.16},
      {f: LARAS.D4, t: 5.55, v: 0.13},
    ],
    suling: [
      {f: LARAS.C5, t: 0.45, d: 1.85, from: LARAS.B4, v: 0.21},
      {f: LARAS.B4, t: 2.35, d: 1.65, from: LARAS.C5, v: 0.2},
      {f: LARAS.G4, t: 4.05, d: 1.85, from: LARAS.Fs4, v: 0.23},
    ],
  },
  // Frasa 3: Jeda instrumen kecapi (tampilan petikan indung & rincik jernih)
  {
    durationSec: 5.8,
    indung: [
      {f: LARAS.D3, t: 0.0, v: 0.52},
      {f: LARAS.G3, t: 0.15, v: 0.38},
      {f: LARAS.D4, t: 0.3, v: 0.34},
      {f: LARAS.C3, t: 2.0, v: 0.5},
      {f: LARAS.G3, t: 2.18, v: 0.36},
      {f: LARAS.B2, t: 3.85, v: 0.5},
      {f: LARAS.D3, t: 4.02, v: 0.36},
      {f: LARAS.G3, t: 4.2, v: 0.32},
    ],
    rincik: [
      {f: LARAS.G5, t: 0.75, v: 0.16},
      {f: LARAS.Fs5, t: 1.15, v: 0.14},
      {f: LARAS.D5, t: 1.55, v: 0.15},
      {f: LARAS.C5, t: 2.55, v: 0.16},
      {f: LARAS.G4, t: 2.95, v: 0.14},
      {f: LARAS.D4, t: 3.35, v: 0.13},
      {f: LARAS.B4, t: 4.45, v: 0.15},
      {f: LARAS.G4, t: 4.88, v: 0.14},
      {f: LARAS.Fs4, t: 5.28, v: 0.13},
    ],
    suling: [
      // Suling masuk lembut di akhir frasa sebagai jembatan
      {f: LARAS.D5, t: 3.6, d: 2.0, from: LARAS.C5, v: 0.2},
    ],
  },
  // Frasa 4: Jawaban suling puncak lalu kembali tenang ke gong/da (G)
  {
    durationSec: 6.4,
    indung: [
      {f: LARAS.C3, t: 0.0, v: 0.52},
      {f: LARAS.G3, t: 0.15, v: 0.38},
      {f: LARAS.C4, t: 0.3, v: 0.34},
      {f: LARAS.D3, t: 2.1, v: 0.48},
      {f: LARAS.Fs3, t: 2.28, v: 0.36},
      {f: LARAS.G2, t: 3.9, v: 0.62},
      {f: LARAS.D3, t: 4.08, v: 0.4},
      {f: LARAS.G3, t: 4.26, v: 0.35},
    ],
    rincik: [
      {f: LARAS.C5, t: 0.8, v: 0.15},
      {f: LARAS.D5, t: 1.25, v: 0.16},
      {f: LARAS.G4, t: 1.7, v: 0.14},
      {f: LARAS.Fs4, t: 2.65, v: 0.15},
      {f: LARAS.D4, t: 3.12, v: 0.14},
      {f: LARAS.B4, t: 4.55, v: 0.15},
      {f: LARAS.G4, t: 5.05, v: 0.14},
      {f: LARAS.D4, t: 5.55, v: 0.13},
    ],
    suling: [
      {f: LARAS.Fs5, t: 0.35, d: 1.6, from: LARAS.D5, v: 0.22},
      {f: LARAS.G5, t: 2.0, d: 1.85, from: LARAS.Fs5, v: 0.23},
      {f: LARAS.D5, t: 3.9, d: 1.1, from: LARAS.G5, v: 0.21},
      {f: LARAS.G4, t: 5.02, d: 1.35, from: LARAS.B4, v: 0.22},
    ],
  },
];

function scheduleNextPhrase() {
  if (isMutedGlobal || !isMusicEnabledGlobal) {
    stopKecapiSuling();
    return;
  }
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') {
    musicLoopTimerId = window.setTimeout(scheduleNextPhrase, 900);
    return;
  }

  const bus = getMusicBus(ctx);
  const bar = KECAPI_SULING_SCORE[phraseCursor % KECAPI_SULING_SCORE.length];

  bar.indung.forEach((n) => {
    playKecapiNote(ctx, bus, n.f, n.t, n.v, -0.26, 'indung');
  });

  bar.rincik.forEach((n) => {
    playKecapiNote(ctx, bus, n.f, n.t, n.v, 0.28, 'rincik');
  });

  bar.suling.forEach((n) => {
    playSulingNote(ctx, bus, n.f, n.t, n.d, n.v ?? 0.22, n.from);
  });

  phraseCursor += 1;
  musicLoopTimerId = window.setTimeout(scheduleNextPhrase, bar.durationSec * 1000);
}

export function startKecapiSuling() {
  if (typeof window === 'undefined' || isMutedGlobal || !isMusicEnabledGlobal) return;
  if (musicLoopTimerId !== null) return;

  const ctx = getAudioContext();
  if (!ctx) return;
  getMusicBus(ctx);
  scheduleNextPhrase();
}

export function stopKecapiSuling() {
  if (musicLoopTimerId !== null) {
    window.clearTimeout(musicLoopTimerId);
    musicLoopTimerId = null;
  }
}

export function normalizeForIndonesianTts(raw: string): string {
  return raw
    .replace(/\bpeuyeum\b/gi, 'pěyěm')
    .replace(/\bbeureum\b/gi, 'běrěm')
    .replace(/\beuweuh\b/gi, 'ěwěh')
    .replace(/\bbéas\b/gi, 'be as')
    .replace(/\bhéjo\b/gi, 'he jo')
    .replace(/\bénjing\b/gi, 'en jing')
    .replace(/\brampés\b/gi, 'ram pes')
    .replace(/\bmanéh\b/gi, 'ma neh')
    .replace(/\bbadé\b/gi, 'ba de')
    .replace(/\bsaré\b/gi, 'sa re')
    .replace(/\brék\b/gi, 'rek')
    .replace(/\bÉti\b/g, 'Eti')
    .replace(/\bpangésto\b/gi, 'pang es to')
    .replace(/\bdongéng\b/gi, 'dong eng')
    .replace(/\bhérang\b/gi, 'he rang')
    .replace(/\bbeunang\b/gi, 'běnang')
    .replace(/\bleuweung\b/gi, 'lěwěng')
    .replace(/\bseuneu\b/gi, 'sěně')
    .replace(/\bmeuli\b/gi, 'měli')
    .replace(/ᮊ/g, 'Ka')
    .replace(/ᮞ/g, 'Sa')
    .replace(/ᮠ/g, 'Ha')
    .replace(/ᮙ/g, 'Ma')
    .replace(/ᮕ/g, 'Pa')
    .replace(/ᮌ/g, 'Ga')
    .replace(/ᮍ/g, 'Nga')
    .replace(/ᮎ/g, 'Ca')
    .replace(/ᮏ/g, 'Ja')
    .replace(/ᮑ/g, 'Nya')
    .replace(/ᮒ/g, 'Ta')
    .replace(/ᮓ/g, 'Da')
    .replace(/ᮔ/g, 'Na')
    .replace(/ᮘ/g, 'Ba')
    .replace(/ᮚ/g, 'Ya')
    .replace(/ᮛ/g, 'Ra')
    .replace(/ᮜ/g, 'La')
    .replace(/ᮝ/g, 'Wa')
    .replace(/["'“”]/g, '')
    .trim();
}

function pickBestVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const preferredOrder = ['su-id', 'su', 'id-id', 'id', 'ms-my', 'ms'];
  for (const langPrefix of preferredOrder) {
    const match = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (match) return match;
  }
  return null;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export interface SpeakOptions {
  speed?: SpeechSpeed;
  vowelFallback?: VowelKey;
  onStart?: () => void;
  onEnd?: () => void;
}

export function speakSundanese(text: string, options: SpeakOptions = {}): boolean {
  const {speed = 'normal', vowelFallback, onStart, onEnd} = options;
  if (isMutedGlobal) {
    onEnd?.();
    return false;
  }

  if (!isSpeechSupported()) {
    if (vowelFallback) playVowelDemo(vowelFallback);
    onEnd?.();
    return false;
  }

  stopSpeech();

  const cleaned = normalizeForIndonesianTts(text);
  const utterance = new SpeechSynthesisUtterance(cleaned);
  const voice = pickBestVoice();
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  } else {
    utterance.lang = 'id-ID';
  }

  utterance.rate = speed === 'slow' ? 0.65 : 0.9;
  utterance.pitch = 1.0;

  let finished = false;
  const finish = () => {
    if (!finished) {
      finished = true;
      onEnd?.();
    }
  };

  utterance.onstart = () => onStart?.();
  utterance.onend = finish;
  utterance.onerror = () => {
    if (vowelFallback) playVowelDemo(vowelFallback);
    finish();
  };

  try {
    onStart?.();
    window.speechSynthesis.speak(utterance);
    window.setTimeout(finish, Math.max(2200, cleaned.length * 140));
    return true;
  } catch {
    if (vowelFallback) playVowelDemo(vowelFallback);
    finish();
    return false;
  }
}

export function playVowelDemo(vowel: VowelKey) {
  if (isMutedGlobal) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const specs: Record<VowelKey, {f1: number; f2: number; f3: number; base: number}> = {
    'é': {f1: 520, f2: 2120, f3: 2680, base: 155},
    e: {f1: 490, f2: 1420, f3: 2450, base: 142},
    eu: {f1: 460, f2: 1020, f3: 2250, base: 132},
  };

  const {f1, f2, f3, base} = specs[vowel];

  const source = ctx.createOscillator();
  source.type = 'sawtooth';
  source.frequency.setValueAtTime(base, now);
  source.frequency.linearRampToValueAtTime(base * 0.96, now + 0.48);

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(0.16, now + 0.05);
  master.gain.setValueAtTime(0.14, now + 0.32);
  master.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);

  [
    {freq: f1, q: 6, gain: 0.75},
    {freq: f2, q: 8, gain: 0.48},
    {freq: f3, q: 9, gain: 0.25},
  ].forEach(({freq, q, gain}) => {
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, now);
    filter.Q.setValueAtTime(q, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, now);

    source.connect(filter);
    filter.connect(g);
    g.connect(master);
  });

  master.connect(ctx.destination);
  source.start(now);
  source.stop(now + 0.54);
}

function playTone(
  freq: number,
  startOffset: number,
  duration: number,
  volume = 0.11,
  type: OscillatorType = 'triangle',
) {
  if (isMutedGlobal) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function sfxClick() {
  playTone(520, 0, 0.055, 0.05, 'sine');
}

export function sfxHint() {
  playTone(659.25, 0, 0.12, 0.075, 'sine');
  playTone(880.0, 0.08, 0.18, 0.07, 'triangle');
}

export function sfxTimerTick() {
  playTone(820, 0, 0.045, 0.045, 'sine');
}

export function sfxTimeout() {
  playTone(196, 0, 0.25, 0.12, 'triangle');
  playTone(146.83, 0.12, 0.38, 0.12, 'sine');
}

export function sfxCorrect() {
  playTone(523.25, 0, 0.14, 0.1, 'triangle');
  playTone(659.25, 0.08, 0.18, 0.1, 'triangle');
  playTone(783.99, 0.17, 0.28, 0.09, 'sine');
}

export function sfxWrong() {
  playTone(230, 0, 0.16, 0.09, 'triangle');
  playTone(190, 0.1, 0.22, 0.08, 'sine');
}

export function sfxStreak() {
  playTone(587.33, 0, 0.12, 0.09, 'triangle');
  playTone(783.99, 0.07, 0.14, 0.09, 'triangle');
  playTone(987.77, 0.15, 0.26, 0.1, 'sine');
}

export function sfxLevelPass() {
  const notes = [392.0, 523.25, 587.33, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone(freq, idx * 0.085, 0.34, 0.095, 'triangle');
  });
}

export function sfxCertificate() {
  const notes = [392.0, 440.0, 523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone(freq, idx * 0.09, 0.42, 0.1, 'triangle');
  });
}

export function sfxMatchPair() {
  playTone(587.33, 0, 0.12, 0.08, 'sine');
  playTone(880, 0.06, 0.2, 0.08, 'triangle');
}
