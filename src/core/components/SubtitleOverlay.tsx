import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clampedInterpolate } from "../animations/motion";
import { useVideoFormat } from "../formats";
import type { SubtitleCue } from "../types";

interface SubtitleOverlayProps {
  cues: readonly SubtitleCue[];
  enabled?: boolean;
  fontFamily?: string;
  accentColor?: string;
}

/**
 * Capa reutilizable de subtítulos cinéticos estilo tarjeta glass viva.
 * - Entrada/salida con física elástica suave y micro-blur de profundidad.
 * - Lectura progresiva palabra por palabra sincronizada al avance del cue (sin distraer).
 * - Se adapta automáticamente a 16:9, 9:16 (zonas seguras TikTok/Reels) y 1:1.
 */
export const SubtitleOverlay: React.FC<SubtitleOverlayProps> = ({
  cues,
  enabled = true,
  fontFamily = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  accentColor = "#FF8A00",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const format = useVideoFormat();

  if (!enabled) {
    return null;
  }

  const activeCue = cues.find(
    (cue) => frame >= cue.startFrame && frame <= cue.endFrame,
  );

  if (!activeCue) {
    return null;
  }

  const localFrame = frame - activeCue.startFrame;
  const totalCueFrames = Math.max(1, activeCue.endFrame - activeCue.startFrame);

  // Entrada elástica orgánica + salida limpia
  const popSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 18, stiffness: 210, mass: 0.72 },
  });
  const fadeIn = clampedInterpolate(
    frame,
    [activeCue.startFrame, activeCue.startFrame + 7],
    [0, 1],
  );
  const fadeOut = clampedInterpolate(
    frame,
    [activeCue.endFrame - 8, activeCue.endFrame],
    [1, 0],
  );
  const opacity = Math.min(fadeIn, fadeOut);
  const scale = (0.93 + 0.07 * popSpring) * (0.96 + 0.04 * fadeOut);
  const translateY = (1 - popSpring) * 12;
  const blur = Math.max(
    clampedInterpolate(frame, [activeCue.startFrame, activeCue.startFrame + 7], [3.5, 0]),
    clampedInterpolate(frame, [activeCue.endFrame - 7, activeCue.endFrame], [0, 3]),
  );

  // Avance progresivo por palabra (deja un 8% de aire final para terminar de leer)
  const words = activeCue.text.split(" ");
  const cueProgress = clampedInterpolate(
    localFrame,
    [4, Math.max(8, totalCueFrames * 0.92)],
    [0, 1],
    (t) => t,
  );
  const activeWordFloat = cueProgress * words.length;

  const isDarkScene = activeCue.sceneTheme === "dark";
  const horizontalPad = format.orientation === "portrait" ? 64 : 120;
  const maxWidth =
    format.orientation === "portrait"
      ? 920
      : format.orientation === "square"
        ? 920
        : 1200;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        zIndex: 80,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: horizontalPad,
          right: horizontalPad,
          bottom: format.subtitleBottom,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            opacity,
            transform: `translateY(${translateY}px) scale(${scale})`,
            filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : undefined,
            maxWidth,
            padding:
              format.orientation === "portrait" ? "14px 28px 16px" : "12px 30px 14px",
            borderRadius: 18,
            backgroundColor: isDarkScene
              ? "rgba(16, 16, 16, 0.86)"
              : "rgba(20, 20, 20, 0.90)",
            border: isDarkScene
              ? "1px solid rgba(255, 255, 255, 0.16)"
              : "1px solid rgba(255, 255, 255, 0.12)",
            boxShadow:
              "0 18px 42px -14px rgba(0, 0, 0, 0.50), inset 0 1px 0 rgba(255, 255, 255, 0.16)",
            backdropFilter: "blur(14px)",
            textAlign: "center",
          }}
        >
          <span
            style={{
              fontFamily,
              fontSize: format.subtitleFontSize,
              fontWeight: 500,
              lineHeight: 1.34,
              letterSpacing: "-0.012em",
            }}
          >
            {words.map((word, idx) => {
              const wordProgress = Math.max(0, Math.min(1, activeWordFloat - idx));
              const isCurrent =
                activeWordFloat >= idx && activeWordFloat < idx + 1.15;
              const wordOpacity = 0.56 + 0.44 * wordProgress;
              return (
                <React.Fragment key={`${activeCue.id}-${idx}`}>
                  <span
                    style={{
                      color: isCurrent ? "#FFFFFF" : "#F5F5F5",
                      opacity: wordOpacity,
                      textShadow: isCurrent
                        ? `0 0 16px ${accentColor}44`
                        : "none",
                    }}
                  >
                    {word}
                  </span>
                  {idx < words.length - 1 ? " " : ""}
                </React.Fragment>
              );
            })}
          </span>

          {/* Línea de progreso ultra discreta en el borde inferior */}
          <div
            style={{
              position: "absolute",
              left: 0,
              bottom: 0,
              height: 2.5,
              width: `${Math.round(cueProgress * 100)}%`,
              background: `linear-gradient(90deg, #EA580C 0%, ${accentColor} 100%)`,
              opacity: 0.85,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
