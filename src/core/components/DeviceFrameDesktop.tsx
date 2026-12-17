import React from "react";

interface DeviceFrameDesktopProps {
  children: React.ReactNode;
  width: number;
  height: number;
  urlLabel?: string;
  variant?: "light" | "dark";
  fontFamily?: string;
  style?: React.CSSProperties;
}

/**
 * Marco de escritorio / navegador sobrio estilo keynote SaaS (reutilizable en cualquier proyecto).
 * Respeta la relación de aspecto exacta de las capturas reales sin deformarlas.
 */
export const DeviceFrameDesktop: React.FC<DeviceFrameDesktopProps> = ({
  children,
  width,
  height,
  urlLabel = "app.producto.com",
  variant = "light",
  fontFamily = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  style,
}) => {
  const isDark = variant === "dark";
  const chromeHeight = 36;
  const borderColor = isDark ? "#262626" : "#E5E5E5";
  const chromeBg = isDark ? "#141414" : "#F6F6F6";
  const bodyBg = isDark ? "#0A0A0A" : "#FFFFFF";
  const shadow = isDark
    ? "0 40px 100px -20px rgba(0, 0, 0, 0.72)"
    : "0 32px 80px -24px rgba(17, 17, 17, 0.16)";

  return (
    <div
      style={{
        width,
        height: height + chromeHeight,
        borderRadius: 18,
        overflow: "hidden",
        border: `1px solid ${borderColor}`,
        backgroundColor: bodyBg,
        boxShadow: shadow,
        display: "flex",
        flexDirection: "column",
        ...style,
      }}
    >
      <div
        style={{
          height: chromeHeight,
          backgroundColor: chromeBg,
          borderBottom: `1px solid ${borderColor}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              style={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                backgroundColor: isDark ? "#333333" : "#D4D4D4",
              }}
            />
          ))}
        </div>

        <div
          style={{
            fontFamily,
            fontSize: 12,
            fontWeight: 500,
            color: isDark ? "#8A8A8A" : "#737373",
            letterSpacing: "0.01em",
            padding: "3px 14px",
            borderRadius: 999,
            backgroundColor: isDark ? "#1C1C1C" : "#ECECEC",
          }}
        >
          {urlLabel}
        </div>

        <div style={{ width: 42 }} />
      </div>

      <div
        style={{
          width,
          height,
          position: "relative",
          overflow: "hidden",
          backgroundColor: bodyBg,
        }}
      >
        {children}
      </div>
    </div>
  );
};
