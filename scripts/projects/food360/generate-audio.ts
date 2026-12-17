import fs from "node:fs";
import path from "node:path";

/**
 * Generador determinista de banda sonora instrumental original v2 (CC0 / libre de derechos)
 * optimizada específicamente para convivir con narración comercial (Voice-Ready Mix)
 * en los 54.0 segundos exactos de Food360 Promo.
 *
 * Estética musical: Modern Editorial SaaS — Warm Felt Piano, Wide Stereo Pad,
 * Muted Pluck & Subtle Brush Groove | 104 BPM | D Mayor (Dmaj9 → Aadd9 → Bm9 → Gmaj9).
 *
 * Mejoras v2 para voz comercial:
 * - Vocal Pocket EQ (filtro peaking biquad atenuando ~1.35 kHz en -3.8 dB) para claridad vocal.
 * - Imagen estéreo abierta en pads y plucks (deja el centro mono limpio para la voz).
 * - Micro-swells suaves de aire en los 5 cambios de escena (6.0s, 15.0s, 23.5s, 34.0s, 44.5s).
 * - Sidechain suave al kick para groove moderno sin saturar el espectro medio.
 */

const SAMPLE_RATE = 48_000;
const DURATION_SECONDS = 55.0;
const TOTAL_SAMPLES = Math.floor(SAMPLE_RATE * DURATION_SECONDS);
const BPM = 104;
const BEAT_SEC = 60 / BPM;
const BAR_SEC = BEAT_SEC * 4;

// Cambios exactos de escena según src/projects/food360/styles/timeline.ts (55.00 s exactos)
const SCENE_TRANSITIONS_SEC = [8.33, 18.0, 25.67, 35.17, 46.5];

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function smoothStep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

interface ChordDef {
  bass: number;
  pad: number[];
  felt: number[];
  pluck: number[];
}

// Progresión cálida editorial: Dmaj9 → Aadd9 → Bm9 → Gmaj9
const PROGRESSION: ChordDef[] = [
  { bass: 38, pad: [50, 57, 61, 66], felt: [50, 57, 62, 66, 73], pluck: [62, 66, 69, 73] }, // Dmaj9
  { bass: 45, pad: [52, 57, 61, 64], felt: [49, 57, 61, 64, 71], pluck: [61, 64, 69, 71] }, // Aadd9
  { bass: 47, pad: [50, 54, 59, 61], felt: [47, 54, 59, 62, 69], pluck: [59, 62, 66, 69] }, // Bm9
  { bass: 43, pad: [50, 55, 59, 66], felt: [47, 55, 59, 62, 66], pluck: [59, 62, 66, 71] }, // Gmaj9
];

/**
 * Filtro Biquad Peaking EQ para abrir "vocal pocket" en el centro de frecuencias de la voz humana.
 */
function applyPeakingEQ(
  samples: Float32Array,
  centerFreq: number,
  q: number,
  gainDb: number,
): void {
  const A = Math.pow(10, gainDb / 40);
  const w0 = (2 * Math.PI * centerFreq) / SAMPLE_RATE;
  const cosW0 = Math.cos(w0);
  const alpha = Math.sin(w0) / (2 * q);

  const b0 = 1 + alpha * A;
  const b1 = -2 * cosW0;
  const b2 = 1 - alpha * A;
  const a0 = 1 + alpha / A;
  const a1 = -2 * cosW0;
  const a2 = 1 - alpha / A;

  const nb0 = b0 / a0;
  const nb1 = b1 / a0;
  const nb2 = b2 / a0;
  const na1 = a1 / a0;
  const na2 = a2 / a0;

  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;

  for (let i = 0; i < samples.length; i++) {
    const x0 = samples[i];
    const y0 = nb0 * x0 + nb1 * x1 + nb2 * x2 - na1 * y1 - na2 * y2;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
    samples[i] = y0;
  }
}

function renderTrack(): { left: Float32Array; right: Float32Array } {
  const left = new Float32Array(TOTAL_SAMPLES);
  const right = new Float32Array(TOTAL_SAMPLES);
  const rand = mulberry32(3602027);

  // 1. Felt Piano (más cálido y redondo que Rhodes brillante, cero aspereza con la voz)
  const addFeltNote = (
    startSec: number,
    durationSec: number,
    midi: number,
    gain: number,
    pan: number,
  ) => {
    const startIdx = Math.floor(startSec * SAMPLE_RATE);
    const len = Math.floor(durationSec * SAMPLE_RATE);
    const freq = midiToFreq(midi);
    const omega = (2 * Math.PI * freq) / SAMPLE_RATE;
    const gainL = gain * Math.cos(((pan + 1) * Math.PI) / 4);
    const gainR = gain * Math.sin(((pan + 1) * Math.PI) / 4);

    for (let i = 0; i < len; i++) {
      const idx = startIdx + i;
      if (idx < 0 || idx >= TOTAL_SAMPLES) continue;
      const t = i / SAMPLE_RATE;
      const attack = Math.min(1, t / 0.018);
      const decay = Math.exp(-t * 1.18);
      const release = t > durationSec - 0.22 ? Math.max(0, (durationSec - t) / 0.22) : 1;
      const env = attack * decay * release;

      // Fieltro cálido: fundamental dominante + 2do armónico aterciopelado + leve martillo orgánico
      const feltHammer = Math.sin(omega * 2.0 * i) * Math.exp(-t * 3.2) * 0.14;
      const warmth = Math.sin(omega * 0.5 * i) * Math.exp(-t * 2.5) * 0.06;
      const body = Math.sin(omega * i) * 0.84 + feltHammer + warmth;

      const sample = body * env;
      left[idx] += sample * gainL;
      right[idx] += sample * gainR;
    }
  };

  // 2. Pluck minimalista paneado en los bordes (L/R) para dar pulso moderno sin pisar la voz central
  const addMutedPluck = (
    startSec: number,
    midi: number,
    gain: number,
    pan: number,
  ) => {
    const startIdx = Math.floor(startSec * SAMPLE_RATE);
    const len = Math.floor(0.45 * SAMPLE_RATE);
    const freq = midiToFreq(midi);
    const omega = (2 * Math.PI * freq) / SAMPLE_RATE;
    const gainL = gain * Math.cos(((pan + 1) * Math.PI) / 4);
    const gainR = gain * Math.sin(((pan + 1) * Math.PI) / 4);

    for (let i = 0; i < len; i++) {
      const idx = startIdx + i;
      if (idx < 0 || idx >= TOTAL_SAMPLES) continue;
      const t = i / SAMPLE_RATE;
      const env = Math.min(1, t / 0.005) * Math.exp(-t * 7.5);
      const s = (Math.sin(omega * i) * 0.8 + Math.sin(omega * 2 * i) * 0.2 * Math.exp(-t * 18)) * env;
      left[idx] += s * gainL;
      right[idx] += s * gainR;
    }
  };

  // 3. Kick suave profundo (sub-pulso limpio) + registro para sidechain
  const kickTimes: number[] = [];
  const addSoftKick = (startSec: number, gain: number) => {
    kickTimes.push(startSec);
    const startIdx = Math.floor(startSec * SAMPLE_RATE);
    const len = Math.floor(0.24 * SAMPLE_RATE);
    let phase = 0;
    for (let i = 0; i < len; i++) {
      const idx = startIdx + i;
      if (idx < 0 || idx >= TOTAL_SAMPLES) continue;
      const t = i / SAMPLE_RATE;
      const freq = 44 + 62 * Math.exp(-t * 30);
      phase += (2 * Math.PI * freq) / SAMPLE_RATE;
      const env = Math.min(1, t / 0.005) * Math.exp(-t * 14);
      const s = Math.sin(phase) * env * gain;
      left[idx] += s;
      right[idx] += s;
    }
  };

  // 4. Rim/tick sutil estilo UI minimalista (en lugar de shaker constante que compite con las "s" de la voz)
  const addSoftBrushTick = (startSec: number, gain: number, pan: number) => {
    const startIdx = Math.floor(startSec * SAMPLE_RATE);
    const len = Math.floor(0.042 * SAMPLE_RATE);
    let prev = 0;
    let lp = 0;
    const gainL = gain * (0.5 - pan * 0.42);
    const gainR = gain * (0.5 + pan * 0.42);
    for (let i = 0; i < len; i++) {
      const idx = startIdx + i;
      if (idx < 0 || idx >= TOTAL_SAMPLES) continue;
      const t = i / SAMPLE_RATE;
      const white = rand() * 2 - 1;
      const hp = white - prev * 0.78;
      prev = white;
      // Band-limit para evitar frecuencias sibilantes (5-8kHz)
      lp += (hp - lp) * 0.35;
      const env = Math.min(1, t / 0.004) * Math.exp(-t * 72);
      left[idx] += lp * env * gainL;
      right[idx] += lp * env * gainR;
    }
  };

  // 5. Micro-swell suave de transición entre escenas (diseño sonoro cinematográfico sutil)
  const addTransitionAirSwell = (peakSec: number, gain: number) => {
    const preSec = 0.55;
    const postSec = 0.42;
    const startIdx = Math.floor((peakSec - preSec) * SAMPLE_RATE);
    const len = Math.floor((preSec + postSec) * SAMPLE_RATE);
    let lpL = 0;
    let lpR = 0;
    let prevL = 0;
    let prevR = 0;
    for (let i = 0; i < len; i++) {
      const idx = startIdx + i;
      if (idx < 0 || idx >= TOTAL_SAMPLES) continue;
      const t = i / SAMPLE_RATE;
      const env =
        t < preSec
          ? Math.pow(t / preSec, 2.2)
          : Math.exp(-((t - preSec) / postSec) * 4.5);
      const wL = rand() * 2 - 1;
      const wR = rand() * 2 - 1;
      const hpL = wL - prevL * 0.7;
      const hpR = wR - prevR * 0.7;
      prevL = wL;
      prevR = wR;
      const cutoff = 0.05 + 0.16 * env;
      lpL += (hpL - lpL) * cutoff;
      lpR += (hpR - lpR) * cutoff;
      left[idx] += lpL * env * gain;
      right[idx] += lpR * env * gain;
    }
  };

  for (const cueSec of SCENE_TRANSITIONS_SEC) {
    addTransitionAirSwell(cueSec, 0.055);
  }

  const totalBars = Math.ceil(DURATION_SECONDS / BAR_SEC);

  for (let bar = 0; bar < totalBars; bar++) {
    const barStart = bar * BAR_SEC;
    const chord = PROGRESSION[bar % PROGRESSION.length];

    const inIntro = barStart < 5.6;
    const inMidGroove = barStart >= 22.8 && barStart < 44.0;
    const inOutroResolve = barStart >= 45.2;

    // Acorde cálido de Felt Piano con arpegio abierto estéreo
    chord.felt.forEach((midi, idx) => {
      const strum = idx * 0.022;
      const pan = -0.55 + (idx / Math.max(1, chord.felt.length - 1)) * 1.1;
      const vel = inOutroResolve ? 0.092 : inIntro ? 0.095 : 0.105;
      addFeltNote(barStart + strum, BAR_SEC * 1.05, midi, vel, pan);
    });

    // Plucks sutiles en bordes izquierdo y derecho (dan dinamismo moderno sin estorbar la voz)
    if (barStart >= 5.2 && barStart < 45.8) {
      const steps = inMidGroove ? [0, 1.5, 2, 3, 3.5] : [0, 2, 3.5];
      steps.forEach((beatOffset, sIdx) => {
        const tStep = barStart + beatOffset * BEAT_SEC;
        if (tStep >= 46.2) return;
        const note = chord.pluck[(bar + sIdx) % chord.pluck.length];
        const pan = sIdx % 2 === 0 ? -0.68 : 0.68;
        const gain = inMidGroove ? 0.042 : 0.032;
        addMutedPluck(tStep, note, gain, pan);
      });
    }

    // Pulso rítmico limpio (Escenas 2 a 5; se retira al entrar en el cierre de marca)
    if (barStart >= 5.5 && barStart < 44.8) {
      const pulseAmp = inMidGroove ? 0.145 : 0.115;
      addSoftKick(barStart, pulseAmp);
      addSoftKick(barStart + BEAT_SEC * 2, pulseAmp * 0.88);
      if (inMidGroove) {
        addSoftKick(barStart + BEAT_SEC * 3.5, pulseAmp * 0.5);
      }

      // Brush ticks espaciados (a contratiempo) en vez de ruido constante
      for (const beatOff of [0.5, 1.5, 2.5, 3.5]) {
        const tTick = barStart + beatOff * BEAT_SEC;
        const pan = beatOff % 2 < 1 ? -0.55 : 0.55;
        addSoftBrushTick(tTick, inMidGroove ? 0.036 : 0.026, pan);
      }
    }
  }

  // Acorde final resolutivo cinematográfico justo para "Food360. Todo tu restaurante, conectado." (~49.8s)
  const finalChord = [50, 57, 62, 66, 69, 73, 78];
  finalChord.forEach((midi, idx) => {
    const pan = -0.5 + (idx / (finalChord.length - 1)) * 1.0;
    addFeltNote(49.8 + idx * 0.032, 5.1, midi, 0.088, pan);
  });

  // 6. Pad estéreo amplio + sub-bajo cálido con sidechain suave sincronizado a kickTimes
  let kickCursor = 0;
  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    const t = i / SAMPLE_RATE;
    while (kickCursor + 1 < kickTimes.length && kickTimes[kickCursor + 1] <= t) {
      kickCursor++;
    }
    const dtKick =
      kickTimes.length > 0 && t >= kickTimes[kickCursor]
        ? t - kickTimes[kickCursor]
        : 99;
    // Ducking musical suave (-24% en el golpe del kick, recuperación en 180ms)
    const sidechain = dtKick < 0.25 ? 1 - 0.24 * Math.exp(-dtKick * 14) : 1;

    const barPos = t / BAR_SEC;
    const barIdx = Math.floor(barPos);
    const barFrac = barPos - barIdx;
    const chord = PROGRESSION[barIdx % PROGRESSION.length];
    const chordFade =
      smoothStep(0, 0.14, barFrac) * (1 - smoothStep(0.9, 1.0, barFrac) * 0.3);

    const bassFreq = midiToFreq(chord.bass);
    const bassPresence =
      smoothStep(4.2, 6.2, t) * (1 - smoothStep(46.5, 51.5, t));
    const bassSample =
      (Math.sin(2 * Math.PI * bassFreq * t) * 0.86 +
        Math.sin(2 * Math.PI * bassFreq * 2 * t) * 0.14) *
      0.115 *
      bassPresence *
      chordFade *
      sidechain;

    let padL = 0;
    let padR = 0;
    const padPresence =
      (0.58 + 0.42 * smoothStep(14.0, 25.0, t)) *
      (1 - smoothStep(50.2, 53.8, t) * 0.65);

    for (let n = 0; n < chord.pad.length; n++) {
      const f = midiToFreq(chord.pad[n]);
      const lfo = 1 + 0.0022 * Math.sin(2 * Math.PI * (0.18 + n * 0.06) * t);
      // Fase desfasada L/R para apertura estéreo envolvente alrededor de la voz central
      padL += Math.sin(2 * Math.PI * f * lfo * t + n * 1.1);
      padR += Math.sin(2 * Math.PI * f * (2 - lfo) * t + n * 1.1 + 1.35);
    }
    const padGain = 0.026 * padPresence * chordFade * sidechain;

    left[i] += bassSample + padL * padGain;
    right[i] += bassSample + padR * padGain;
  }

  // 7. Vocal Pocket EQ: atenuamos suavemente 1.35 kHz (-3.8 dB) para que la voz respire sin competir
  applyPeakingEQ(left, 1350, 1.05, -3.8);
  applyPeakingEQ(right, 1350, 1.05, -3.8);

  // 8. Reverb estéreo tipo Hall limpio
  const delaysL = [Math.floor(0.033 * SAMPLE_RATE), Math.floor(0.071 * SAMPLE_RATE)];
  const delaysR = [Math.floor(0.041 * SAMPLE_RATE), Math.floor(0.079 * SAMPLE_RATE)];
  const wetL = new Float32Array(TOTAL_SAMPLES);
  const wetR = new Float32Array(TOTAL_SAMPLES);

  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    let rL = 0;
    let rR = 0;
    for (const d of delaysL) {
      if (i >= d) rL += (left[i - d] + wetL[i - d] * 0.36) * 0.23;
    }
    for (const d of delaysR) {
      if (i >= d) rR += (right[i - d] + wetR[i - d] * 0.36) * 0.23;
    }
    wetL[i] = rL;
    wetR[i] = rR;
  }

  // 9. Masterización final: suavizado high-shelf + fades limpios + soft limiter con headroom
  let lpL = 0;
  let lpR = 0;
  for (let i = 0; i < TOTAL_SAMPLES; i++) {
    const t = i / SAMPLE_RATE;
    const fadeIn = smoothStep(0, 0.9, t);
    const fadeOut = 1 - smoothStep(DURATION_SECONDS - 2.4, DURATION_SECONDS, t);
    const env = fadeIn * fadeOut;

    const rawL = (left[i] * 0.84 + wetL[i] * 0.36 + wetR[i] * 0.12) * env;
    const rawR = (right[i] * 0.84 + wetR[i] * 0.36 + wetL[i] * 0.12) * env;

    // Suavizado agudo suave para que la música suene cálida bajo la voz
    lpL += (rawL - lpL) * 0.56;
    lpR += (rawR - lpR) * 0.56;

    left[i] = Math.tanh(lpL * 1.12) * 0.76;
    right[i] = Math.tanh(lpR * 1.12) * 0.76;
  }

  return { left, right };
}

function writeStereoWav(
  filePath: string,
  left: Float32Array,
  right: Float32Array,
): void {
  const numChannels = 2;
  const bitsPerSample = 16;
  const byteRate = (SAMPLE_RATE * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = left.length * blockAlign;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < left.length; i++) {
    const sL = Math.max(-1, Math.min(1, left[i]));
    const sR = Math.max(-1, Math.min(1, right[i]));
    buffer.writeInt16LE(Math.round(sL * 32767), offset);
    buffer.writeInt16LE(Math.round(sR * 32767), offset + 2);
    offset += 4;
  }

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, buffer);
}

const outPath = path.resolve(
  __dirname,
  "..",
  "..",
  "..",
  "public",
  "projects",
  "food360",
  "audio",
  "food360-theme.wav",
);
console.log(
  "[audio] Sintetizando pista instrumental v2 Voice-Ready (54.0s, 48kHz estéreo, Vocal Pocket EQ)...",
);
const { left, right } = renderTrack();
writeStereoWav(outPath, left, right);
console.log(`[audio] Pista v2 guardada en ${outPath}`);
