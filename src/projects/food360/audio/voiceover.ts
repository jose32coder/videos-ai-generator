import type { SubtitleCue, VoiceoverSegment } from "../../../core/types";
import { GLOBAL_CUES } from "../styles/timeline";

/**
 * 6 clips de narración comercial generados con ElevenLabs (eleven_multilingual_v2 · 1.10x)
 * en dos variantes completas:
 *   - male:   public/projects/food360/audio/voice/male/scene01.mp3 … scene06.mp3 (Eric)
 *   - female: public/projects/food360/audio/voice/female/scene01.mp3 … scene06.mp3 (Bella)
 * Sincronizados a 55.00 s exactos (1650 frames @ 30 FPS) sin cortes ni solapamientos.
 */
export const FOOD360_VOICEOVER_SEGMENTS: readonly VoiceoverSegment[] = [
  {
    id: "vo-scene-01",
    scene: 1,
    audioFile: "projects/food360/audio/voice/male/scene01.mp3",
    startFrame: GLOBAL_CUES.scene1Start + 6, // f6 → f238 (max 232f)
    durationFrames: 232,
    fullText:
      "Gestionar un restaurante no debería ser complicado. Con Food360, conecta toda tu operación desde una sola plataforma.",
    ttsText:
      "Gestionar un restaurante no debería ser complicado. Con Fud tres sesenta, conecta toda tu operación desde una sola plataforma.",
  },
  {
    id: "vo-scene-02",
    scene: 2,
    audioFile: "projects/food360/audio/voice/male/scene02.mp3",
    startFrame: GLOBAL_CUES.scene2Start + 6, // f256 → f527 (max 271f)
    durationFrames: 271,
    fullText:
      "Ofrece a tus clientes una carta digital moderna, donde exploran tus platos y envían su pedido en segundos desde su celular o el código QR de la mesa.",
  },
  {
    id: "vo-scene-03",
    scene: 3,
    audioFile: "projects/food360/audio/voice/male/scene03.mp3",
    startFrame: GLOBAL_CUES.scene3Start + 6, // f546 → f755 (max 209f)
    durationFrames: 209,
    fullText:
      "Cada pedido llega al instante a tu panel administrativo, mientras el cliente sigue el estado de su orden en tiempo real.",
  },
  {
    id: "vo-scene-04",
    scene: 4,
    audioFile: "projects/food360/audio/voice/male/scene04.mp3",
    startFrame: GLOBAL_CUES.scene4Start + 6, // f776 → f1041 (max 265f)
    durationFrames: 265,
    fullText:
      "Organiza tu cocina con una pantalla KDS en vivo para cada preparación, y mantén cada mesa bajo control con sesiones activas y códigos QR.",
  },
  {
    id: "vo-scene-05",
    scene: 5,
    audioFile: "projects/food360/audio/voice/male/scene05.mp3",
    startFrame: GLOBAL_CUES.scene5Start + 6, // f1061 → f1383 (max 322f)
    durationFrames: 322,
    fullText:
      "Consulta tus ventas, ticket promedio y rendimiento de tu negocio desde un dashboard claro. Además, recibe notificaciones para mantenerte al tanto de lo que sucede en tu restaurante.",
  },
  {
    id: "vo-scene-06",
    scene: 6,
    audioFile: "projects/food360/audio/voice/male/scene06.mp3",
    startFrame: GLOBAL_CUES.scene6Start + 8, // f1403 → f1592 (189f)
    durationFrames: 189,
    fullText:
      "Una sola plataforma para tu equipo y tus comensales. Food360. Todo tu restaurante, conectado.",
    ttsText:
      "Una sola plataforma para tu equipo y tus comensales. Fud tres sesenta. Todo tu restaurante, conectado.",
  },
] as const;

export function getFood360VoiceoverSegments(
  variant: "male" | "female" = "male",
): readonly VoiceoverSegment[] {
  return FOOD360_VOICEOVER_SEGMENTS.map((seg) => ({
    ...seg,
    audioFile: `projects/food360/audio/voice/${variant}/scene0${seg.scene}.mp3`,
  }));
}

export const FOOD360_SUBTITLE_CUES: readonly SubtitleCue[] = [
  // Escena 1 (f6 – f238)
  {
    id: "sub-01a",
    startFrame: GLOBAL_CUES.scene1Start + 6,
    endFrame: GLOBAL_CUES.scene1Start + 96,
    text: "Gestionar un restaurante no debería ser complicado.",
    sceneTheme: "dark",
  },
  {
    id: "sub-01b",
    startFrame: GLOBAL_CUES.scene1Start + 100,
    endFrame: GLOBAL_CUES.scene1Start + 238,
    text: "Con Food360, conecta toda tu operación desde una sola plataforma.",
    sceneTheme: "dark",
  },
  // Escena 2 (f256 – f527)
  {
    id: "sub-02a",
    startFrame: GLOBAL_CUES.scene2Start + 6,
    endFrame: GLOBAL_CUES.scene2Start + 138,
    text: "Ofrece a tus clientes una carta digital moderna donde exploran tus platos",
    sceneTheme: "light",
  },
  {
    id: "sub-02b",
    startFrame: GLOBAL_CUES.scene2Start + 142,
    endFrame: GLOBAL_CUES.scene2Start + 278,
    text: "y envían su pedido en segundos desde su celular o el código QR de la mesa.",
    sceneTheme: "light",
  },
  // Escena 3 (f546 – f755)
  {
    id: "sub-03a",
    startFrame: GLOBAL_CUES.scene3Start + 6,
    endFrame: GLOBAL_CUES.scene3Start + 110,
    text: "Cada pedido llega al instante a tu panel administrativo,",
    sceneTheme: "light",
  },
  {
    id: "sub-03b",
    startFrame: GLOBAL_CUES.scene3Start + 114,
    endFrame: GLOBAL_CUES.scene3Start + 216,
    text: "mientras el cliente sigue el estado de su orden en tiempo real.",
    sceneTheme: "light",
  },
  // Escena 4 (f776 – f1041)
  {
    id: "sub-04a",
    startFrame: GLOBAL_CUES.scene4Start + 6,
    endFrame: GLOBAL_CUES.scene4Start + 132,
    text: "Organiza tu cocina con una pantalla KDS en vivo para cada preparación,",
    sceneTheme: "dark",
  },
  {
    id: "sub-04b",
    startFrame: GLOBAL_CUES.scene4Start + 136,
    endFrame: GLOBAL_CUES.scene4Start + 272,
    text: "y mantén cada mesa bajo control con sesiones activas y códigos QR.",
    sceneTheme: "dark",
  },
  // Escena 5 (f1061 – f1383)
  {
    id: "sub-05a",
    startFrame: GLOBAL_CUES.scene5Start + 6,
    endFrame: GLOBAL_CUES.scene5Start + 154,
    text: "Consulta tus ventas, ticket promedio y rendimiento de tu negocio desde un dashboard claro.",
    sceneTheme: "light",
  },
  {
    id: "sub-05b",
    startFrame: GLOBAL_CUES.scene5Start + 158,
    endFrame: GLOBAL_CUES.scene5Start + 328,
    text: "Además, recibe notificaciones para mantenerte al tanto de lo que sucede en tu restaurante.",
    sceneTheme: "light",
  },
  // Escena 6 (f1403 – f1592)
  {
    id: "sub-06a",
    startFrame: GLOBAL_CUES.scene6Start + 8,
    endFrame: GLOBAL_CUES.scene6Start + 96,
    text: "Una sola plataforma para tu equipo y tus comensales.",
    sceneTheme: "dark",
  },
  {
    id: "sub-06b",
    startFrame: GLOBAL_CUES.scene6Start + 100,
    endFrame: GLOBAL_CUES.scene6Start + 204,
    text: "Food360. Todo tu restaurante, conectado.",
    sceneTheme: "dark",
  },
] as const;
