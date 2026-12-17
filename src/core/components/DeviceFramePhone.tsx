import React from "react";

interface DeviceFramePhoneProps {
  children: React.ReactNode;
  width?: number;
  height?: number;
  variant?: "light" | "dark";
  style?: React.CSSProperties;
}

/**
 * Marco de smartphone editorial minimalista (reutilizable para 16:9, 9:16 y 1:1).
 */
export const DeviceFramePhone: React.FC<DeviceFramePhoneProps> = ({
  children,
  width = 360,
  height = 778,
  variant = "light",
  style,
}) => {
  const bezel = 11;
  const isDark = variant === "dark";

  return (
    <div
      style={{
        width: width + bezel * 2,
        height: height + bezel * 2,
        borderRadius: 46,
        padding: bezel,
        backgroundColor: "#171717",
        border: `1.5px solid ${isDark ? "#333333" : "#2B2B2B"}`,
        boxShadow: isDark
          ? "0 40px 95px -18px rgba(0,0,0,0.75)"
          : "0 36px 90px -20px rgba(17, 17, 17, 0.22)",
        position: "relative",
        boxSizing: "border-box",
        ...style,
      }}
    >
      <div
        style={{
          width,
          height,
          borderRadius: 36,
          overflow: "hidden",
          position: "relative",
          backgroundColor: isDark ? "#0A0A0A" : "#FAFAFA",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            height: 28,
            width: "100%",
            backgroundColor: isDark ? "#0A0A0A" : "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            zIndex: 20,
          }}
        >
          <div
            style={{
              width: 72,
              height: 14,
              borderRadius: 999,
              backgroundColor: "#141414",
              opacity: 0.92,
            }}
          />
        </div>
        <div
          style={{
            position: "relative",
            width,
            height: height - 28,
            overflow: "hidden",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
