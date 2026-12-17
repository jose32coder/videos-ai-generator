import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import type { VoiceoverSegment } from "../types";

interface VoiceoverTrackProps {
  segments: readonly VoiceoverSegment[];
  /** Activar únicamente cuando los clips de voz existan en public/ */
  enabled?: boolean;
  volume?: number;
}

/**
 * Pista modular reutilizable de narración por escena para cualquier proyecto del estudio.
 */
export const VoiceoverTrack: React.FC<VoiceoverTrackProps> = ({
  segments,
  enabled = false,
  volume = 1.0,
}) => {
  if (!enabled || segments.length === 0) {
    return null;
  }

  return (
    <>
      {segments.map((segment) => (
        <Sequence
          key={segment.id}
          from={segment.startFrame}
          durationInFrames={segment.durationFrames + 15}
          name={segment.id}
        >
          <Audio src={staticFile(segment.audioFile)} volume={volume} />
        </Sequence>
      ))}
    </>
  );
};
