import type React from "react";
import type { VideoFormatKey } from "./formats";

export interface VoiceoverSegment {
  id: string;
  scene: number;
  /** Ruta relativa dentro de public/ (ej. "projects/food360/audio/voice/male/scene01.mp3") */
  audioFile: string;
  /** Frame global de inicio dentro de la composición maestra */
  startFrame: number;
  /** Duración estimada en frames de la locución */
  durationFrames: number;
  fullText: string;
  /** Texto fonético opcional enviado al motor TTS (ej. "Fud tres sesenta" en lugar de "Food360") */
  ttsText?: string;
}

export interface SubtitleCue {
  id: string;
  startFrame: number;
  endFrame: number;
  text: string;
  sceneTheme: "dark" | "light";
}

export interface PromoBaseProps {
  showSubtitles?: boolean;
  enableVoiceover?: boolean;
  voiceVariant?: "male" | "female";
}

export interface ProjectScenePreview {
  id: string;
  component: React.ComponentType;
  durationInFrames: number;
}

export interface ProjectCompositionEntry {
  /** ID exacto en Remotion Studio / CLI (ej. "Food360Promo", "MiAppPromo-9x16") */
  id: string;
  format: VideoFormatKey;
  component: React.ComponentType<PromoBaseProps>;
  defaultProps: PromoBaseProps;
}

export interface ProjectDefinition {
  slug: string;
  name: string;
  folderName: string;
  fps: number;
  durationInFrames: number;
  compositions: ProjectCompositionEntry[];
  scenes?: ProjectScenePreview[];
}
