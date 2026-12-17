import type { VoiceoverSegment } from "../types";

/**
 * Calcula el volumen de música con ducking suave determinista cuando la pista de voz está activa.
 * Si `enableVoiceover` es `false`, conserva el volumen base original intacto.
 */
export function computeDuckedMusicVolume(
  frame: number,
  segments: readonly VoiceoverSegment[],
  enableVoiceover: boolean,
  baseVolume = 0.85,
  duckedVolume = 0.24,
  rampInFrames = 12,
  rampOutFrames = 18,
): number {
  if (!enableVoiceover || segments.length === 0) {
    return baseVolume;
  }

  let duckAmount = 0;

  for (const seg of segments) {
    const start = seg.startFrame;
    const end = seg.startFrame + seg.durationFrames;

    if (frame >= start - rampInFrames && frame <= end + rampOutFrames) {
      if (frame < start) {
        duckAmount = Math.max(
          duckAmount,
          (frame - (start - rampInFrames)) / rampInFrames,
        );
      } else if (frame > end) {
        duckAmount = Math.max(
          duckAmount,
          1 - (frame - end) / rampOutFrames,
        );
      } else {
        duckAmount = 1;
      }
    }
  }

  return (
    baseVolume -
    (baseVolume - duckedVolume) * Math.max(0, Math.min(1, duckAmount))
  );
}
