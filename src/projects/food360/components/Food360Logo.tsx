import React from "react";
import { Img, staticFile } from "remotion";

interface Food360LogoProps {
  width?: number;
  style?: React.CSSProperties;
}

/**
 * Logotipo vectorial oficial de Food360 (derivado directamente de apps/admin/public/logos/food360-bg-b.svg,
 * recortado exactamente al viewBox de la marca y sin fondo sólido para integrarse en estudio oscuro).
 */
export const Food360Logo: React.FC<Food360LogoProps> = ({
  width = 480,
  style,
}) => {
  return (
    <Img
      src={staticFile("projects/food360/brand/food360-logo-dark.svg")}
      style={{
        width,
        height: "auto",
        display: "block",
        ...style,
      }}
    />
  );
};
