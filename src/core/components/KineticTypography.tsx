import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { clampedInterpolate, editorialSpring } from "../animations/motion";

interface KineticHeadlineProps {
  kicker?: string;
  title: string;
  caption?: string;
  theme?: "light" | "dark";
  accentColor?: string;
  fontFamily?: string;
  align?: "left" | "center";
  startDelay?: number;
  titleSize?: number;
  maxWidth?: number;
}

/**
 * Tipografía cinética editorial reutilizable para cualquier proyecto del estudio.
 */
export const KineticHeadline: React.FC<KineticHeadlineProps> = ({
  kicker,
  title,
  caption,
  theme = "light",
  accentColor,
  fontFamily = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  align = "left",
  startDelay = 6,
  titleSize = 62,
  maxWidth = 680,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const accent = accentColor ?? (theme === "dark" ? "#EA580C" : "#C2410C");
  const textPrimary = theme === "dark" ? "#FAFAFA" : "#171717";
  const textMuted = theme === "dark" ? "#A3A3A3" : "#737373";

  const kickerProgress = editorialSpring(frame, fps, startDelay);
  const titleProgress = editorialSpring(frame, fps, startDelay + 5);
  const captionProgress = editorialSpring(frame, fps, startDelay + 11);

  const kickerY = clampedInterpolate(kickerProgress, [0, 1], [14, 0], (t) => t);
  const titleY = clampedInterpolate(titleProgress, [0, 1], [22, 0], (t) => t);
  const captionY = clampedInterpolate(captionProgress, [0, 1], [16, 0], (t) => t);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: align === "center" ? "center" : "flex-start",
        textAlign: align,
        maxWidth,
      }}
    >
      {kicker ? (
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 16,
            opacity: kickerProgress,
            transform: `translateY(${kickerY}px)`,
          }}
        >
          <span
            style={{
              width: 22,
              height: 2,
              borderRadius: 999,
              backgroundColor: accent,
            }}
          />
          <span
            style={{
              fontFamily,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: accent,
            }}
          >
            {kicker}
          </span>
        </div>
      ) : null}

      <h1
        style={{
          margin: 0,
          fontFamily,
          fontSize: titleSize,
          fontWeight: 700,
          lineHeight: 1.07,
          letterSpacing: "-0.028em",
          color: textPrimary,
          opacity: titleProgress,
          transform: `translateY(${titleY}px)`,
        }}
      >
        {title}
      </h1>

      {caption ? (
        <p
          style={{
            margin: "18px 0 0 0",
            fontFamily,
            fontSize: 23,
            fontWeight: 400,
            lineHeight: 1.42,
            color: textMuted,
            opacity: captionProgress,
            transform: `translateY(${captionY}px)`,
            maxWidth: align === "center" ? 760 : 540,
          }}
        >
          {caption}
        </p>
      ) : null}
    </div>
  );
};
