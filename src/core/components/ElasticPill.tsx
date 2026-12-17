import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clampedInterpolate } from "../animations/motion";

interface ElasticPillProps {
  children: React.ReactNode;
  delay?: number;
  exitStart?: number;
  exitDuration?: number;
  variant?: "dark" | "light" | "accent" | "success";
  padding?: string;
  borderRadius?: number;
  style?: React.CSSProperties;
}

/**
 * Burbuja / píldora elástica con física spring orgánica, micro-blur de entrada
 * y perspectiva 3D sutil (inspirada en UI kinetic motion sin sobreestimular).
 */
export const ElasticPill: React.FC<ElasticPillProps> = ({
  children,
  delay = 0,
  exitStart,
  exitDuration = 12,
  variant = "light",
  padding = "10px 18px",
  borderRadius = 999,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterSpring = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: {
      damping: 16,
      stiffness: 185,
      mass: 0.72,
    },
  });

  const enterOpacity = clampedInterpolate(frame, [delay, delay + 8], [0, 1]);
  const exitProgress =
    exitStart !== undefined
      ? clampedInterpolate(frame, [exitStart, exitStart + exitDuration], [1, 0])
      : 1;

  const opacity = Math.min(enterOpacity, exitProgress);
  if (exitStart !== undefined && frame > exitStart + exitDuration) {
    return null;
  }

  const scale =
    (0.84 + 0.16 * enterSpring) *
    (exitStart !== undefined ? 0.92 + 0.08 * exitProgress : 1);
  const translateY = (1 - enterSpring) * 16 - (1 - exitProgress) * 10;
  const rotX = (1 - enterSpring) * 11;
  const enterBlur = clampedInterpolate(frame, [delay, delay + 9], [4.5, 0]);
  const exitBlur =
    exitStart !== undefined
      ? clampedInterpolate(frame, [exitStart, exitStart + exitDuration], [0, 4])
      : 0;
  const blur = Math.max(enterBlur, exitBlur);

  const palette =
    variant === "accent"
      ? {
          bg: "linear-gradient(135deg, rgba(234, 88, 12, 0.94) 0%, rgba(194, 65, 12, 0.96) 100%)",
          border: "1px solid rgba(255, 255, 255, 0.24)",
          color: "#FFFFFF",
          shadow:
            "0 20px 44px -14px rgba(234, 88, 12, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.28)",
        }
      : variant === "success"
        ? {
            bg: "rgba(22, 163, 74, 0.94)",
            border: "1px solid rgba(255, 255, 255, 0.22)",
            color: "#FFFFFF",
            shadow:
              "0 20px 42px -14px rgba(22, 163, 74, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.26)",
          }
        : variant === "dark"
          ? {
              bg: "rgba(20, 20, 20, 0.86)",
              border: "1px solid rgba(255, 255, 255, 0.14)",
              color: "#FAFAFA",
              shadow:
                "0 20px 48px -16px rgba(0, 0, 0, 0.58), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
            }
          : {
              bg: "rgba(255, 255, 255, 0.94)",
              border: "1px solid rgba(23, 23, 23, 0.10)",
              color: "#171717",
              shadow:
                "0 22px 46px -16px rgba(17, 17, 17, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
            };

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding,
        borderRadius,
        background: palette.bg,
        border: palette.border,
        color: palette.color,
        boxShadow: palette.shadow,
        backdropFilter: "blur(12px)",
        opacity,
        transform: `perspective(900px) translateY(${translateY}px) rotateX(${rotX}deg) scale(${scale})`,
        filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : undefined,
        willChange: "transform, opacity",
        ...style,
      }}
    >
      {children}
    </div>
  );
};
