import { useVideoConfig } from "remotion";

export type VideoFormatKey = "16x9" | "9x16" | "1x1";
export type FormatSelection = VideoFormatKey | "both" | "all";

export interface VideoFormatSpec {
  key: VideoFormatKey;
  label: string;
  platforms: string;
  width: number;
  height: number;
  orientation: "landscape" | "portrait" | "square";
  /** Márgenes seguros en píxeles (en 9:16 considera la zona inferior/derecha ocupada por UI de TikTok/Reels) */
  safeArea: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  subtitleBottom: number;
  subtitleFontSize: number;
}

export const VIDEO_FORMATS: Record<VideoFormatKey, VideoFormatSpec> = {
  "16x9": {
    key: "16x9",
    label: "Horizontal 16:9 (Full HD)",
    platforms: "YouTube · Web · LinkedIn · Presentaciones",
    width: 1920,
    height: 1080,
    orientation: "landscape",
    safeArea: { top: 72, bottom: 84, left: 96, right: 96 },
    subtitleBottom: 24,
    subtitleFontSize: 22,
  },
  "9x16": {
    key: "9x16",
    label: "Vertical 9:16 (Short-form)",
    platforms: "TikTok · Instagram Reels · YouTube Shorts",
    width: 1080,
    height: 1920,
    orientation: "portrait",
    // Zonas seguras reales para evitar iconos derechos y descripciones inferiores de TikTok/Reels
    safeArea: { top: 150, bottom: 320, left: 68, right: 112 },
    subtitleBottom: 250,
    subtitleFontSize: 28,
  },
  "1x1": {
    key: "1x1",
    label: "Cuadrado 1:1 (Feed)",
    platforms: "Instagram Feed · LinkedIn · Facebook",
    width: 1080,
    height: 1080,
    orientation: "square",
    safeArea: { top: 68, bottom: 96, left: 68, right: 68 },
    subtitleBottom: 28,
    subtitleFontSize: 22,
  },
};

export function expandFormatSelection(selection: FormatSelection): VideoFormatKey[] {
  switch (selection) {
    case "both":
      return ["16x9", "9x16"];
    case "all":
      return ["16x9", "9x16", "1x1"];
    default:
      return [selection];
  }
}

export function detectVideoFormat(width: number, height: number): VideoFormatSpec {
  if (height > width) return VIDEO_FORMATS["9x16"];
  if (width === height) return VIDEO_FORMATS["1x1"];
  return VIDEO_FORMATS["16x9"];
}

/** Hook de Remotion para adaptar cualquier escena al formato activo (16:9, 9:16 o 1:1) */
export function useVideoFormat(): VideoFormatSpec {
  const { width, height } = useVideoConfig();
  return detectVideoFormat(width, height);
}
