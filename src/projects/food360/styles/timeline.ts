/**
 * Cronograma maestro determinista — Food360 Promo v3 (55.00 s exactos).
 *
 * REGLA DE TRANSITIONSERIES:
 * Cada transición de duración T solapa T frames entre la escena saliente y la entrante.
 *   duración_neta = sum(escenas) - (num_transiciones * TRANSITION_FRAMES)
 *
 * Distribución v3 sincronizada a las duraciones reales (ffprobe) de ambas locuciones
 * ElevenLabs (Caballero Eric y Mujer Bella @ 1.10x):
 *   265 + 305 + 245 + 300 + 355 + 255 = 1725 frames brutos
 *   5 transiciones × 15 frames         =  -75 frames de solapamiento
 *   Duración neta exacta               = 1650 frames = 55.00 segundos @ 30 FPS
 */

export const VIDEO_FPS = 30;
export const VIDEO_WIDTH = 1920;
export const VIDEO_HEIGHT = 1080;

export const TRANSITION_FRAMES = 15; // 0.5 segundos de solapamiento suave

export const SCENES = {
  intro: {
    id: "Scene01Intro",
    durationInFrames: 265, // 8.83s bruto → 00:00.00 – 00:08.33 neto (voz max 7.71s)
  },
  client: {
    id: "Scene02Client",
    durationInFrames: 305, // 10.17s bruto → 00:08.33 – 00:18.00 neto (voz max 9.01s)
  },
  orders: {
    id: "Scene03Orders",
    durationInFrames: 245, // 8.17s bruto → 00:18.00 – 00:25.67 neto (voz max 6.95s)
  },
  kdsAndTables: {
    id: "Scene04KdsTables",
    durationInFrames: 300, // 10.00s bruto → 00:25.67 – 00:35.17 neto (voz max 8.80s)
  },
  analytics: {
    id: "Scene05Analytics",
    durationInFrames: 355, // 11.83s bruto → 00:35.17 – 00:46.50 neto (voz max 10.71s)
  },
  outro: {
    id: "Scene06Outro",
    durationInFrames: 255, // 8.50s bruto → 00:46.50 – 00:55.00 neto (voz 6.27s + cierre 1.93s)
  },
} as const;

export const SCENE_SEQUENCE = [
  SCENES.intro,
  SCENES.client,
  SCENES.orders,
  SCENES.kdsAndTables,
  SCENES.analytics,
  SCENES.outro,
] as const;

export const TRANSITION_COUNT = SCENE_SEQUENCE.length - 1;
export const TOTAL_TRANSITION_OVERLAP = TRANSITION_COUNT * TRANSITION_FRAMES;

export const TOTAL_DURATION_FRAMES =
  SCENE_SEQUENCE.reduce((acc, scene) => acc + scene.durationInFrames, 0) -
  TOTAL_TRANSITION_OVERLAP;

export const TOTAL_DURATION_SECONDS = TOTAL_DURATION_FRAMES / VIDEO_FPS;

// Frames netos globales de inicio de cada escena (para sincronización de voz, ducking y subtítulos)
export const GLOBAL_CUES = {
  scene1Start: 0, // 0.00s
  scene2Start: SCENES.intro.durationInFrames - TRANSITION_FRAMES, // 250 (8.33s)
  scene3Start:
    SCENES.intro.durationInFrames +
    SCENES.client.durationInFrames -
    2 * TRANSITION_FRAMES, // 540 (18.00s)
  scene4Start:
    SCENES.intro.durationInFrames +
    SCENES.client.durationInFrames +
    SCENES.orders.durationInFrames -
    3 * TRANSITION_FRAMES, // 770 (25.67s)
  scene5Start:
    SCENES.intro.durationInFrames +
    SCENES.client.durationInFrames +
    SCENES.orders.durationInFrames +
    SCENES.kdsAndTables.durationInFrames -
    4 * TRANSITION_FRAMES, // 1055 (35.17s)
  scene6Start:
    SCENES.intro.durationInFrames +
    SCENES.client.durationInFrames +
    SCENES.orders.durationInFrames +
    SCENES.kdsAndTables.durationInFrames +
    SCENES.analytics.durationInFrames -
    5 * TRANSITION_FRAMES, // 1395 (46.50s)
} as const;
