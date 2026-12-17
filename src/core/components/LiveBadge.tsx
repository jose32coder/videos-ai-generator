import React from "react";
import { useCurrentFrame } from "remotion";
import { deterministicPulse } from "../animations/motion";

interface LiveBadgeProps {
  label: string;
  tone?: "accent" | "success";
  theme?: "light" | "dark";
  accentColor?: string;
  fontFamily?: string;
  icon?: React.ReactNode;
  style?: React.CSSProperties;
}

export const LiveBadge: React.FC<LiveBadgeProps> = ({
  label,
  tone = "accent",
  theme = "light",
  accentColor,
  fontFamily = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  icon,
  style,
}) => {
  const frame = useCurrentFrame();
  const pulse = deterministicPulse(frame, 42);

  const accent = accentColor ?? (theme === "dark" ? "#EA580C" : "#C2410C");
  const success = theme === "dark" ? "#22C55E" : "#15803D";
  const textPrimary = theme === "dark" ? "#FAFAFA" : "#171717";
  const dotColor = tone === "success" ? success : accent;

  const bg =
    theme === "dark"
      ? "rgba(20, 20, 20, 0.9)"
      : "rgba(255, 255, 255, 0.94)";
  const border =
    tone === "success"
      ? theme === "dark"
        ? "rgba(34, 197, 94, 0.35)"
        : "rgba(21, 128, 61, 0.25)"
      : theme === "dark"
        ? "rgba(234, 88, 12, 0.36)"
        : "rgba(194, 65, 12, 0.28)";

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 16px",
        borderRadius: 999,
        backgroundColor: bg,
        border: `1px solid ${border}`,
        boxShadow:
          theme === "dark"
            ? "0 16px 36px -12px rgba(0,0,0,0.6)"
            : "0 14px 32px -14px rgba(17,17,17,0.16)",
        ...style,
      }}
    >
      {icon ? (
        <span style={{ display: "flex", color: dotColor }}>{icon}</span>
      ) : (
        <span
          style={{
            position: "relative",
            width: 9,
            height: 9,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              position: "absolute",
              inset: -4 * pulse,
              borderRadius: "50%",
              backgroundColor: dotColor,
              opacity: 0.35 * (1 - pulse),
            }}
          />
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              backgroundColor: dotColor,
            }}
          />
        </span>
      )}
      <span
        style={{
          fontFamily,
          fontSize: 15,
          fontWeight: 600,
          color: textPrimary,
          letterSpacing: "0.01em",
        }}
      >
        {label}
      </span>
    </div>
  );
};
