import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  CINEMA_EASE,
  clampedInterpolate,
  editorialSpring,
  SMOOTH_IN_OUT,
} from "../../../core/animations/motion";
import { ElasticPill } from "../../../core/components/ElasticPill";
import { useVideoFormat } from "../../../core/formats";
import { Food360Logo } from "../components/Food360Logo";
import { FOOD360_COLORS, FONT_FAMILY, SAFE_AREA } from "../styles/theme";
import { BrandOrbit3D } from "../three/BrandOrbit3D";
import { PlatformShowcase3D } from "../three/PlatformShowcase3D";

const FINAL_CAPABILITIES = [
  "Carta digital",
  "Pedidos",
  "Cocina KDS",
  "Mesas QR",
  "Ventas",
] as const;

/**
 * Escena 6 — Ecosistema Integrado 3D y Cierre de Marca v4 (255 frames / 8.50s → 00:46.50–00:55.00 neto).
 * Adaptada nativamente a 16:9 y 9:16 con acción viva hasta el cierre:
 * - f0–f104: Travelling orbital 3D (en vertical los 3 dispositivos se apilan en diagonal 3D).
 * - f92–f124: Doble onda radial de morph → Logo oficial + light sweep especular (f126–f164).
 * - f144–f238: Énfasis en "conectado." + onda secuencial recorriendo las 5 ElasticPills + push-in suave.
 */
export const Scene06Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const format = useVideoFormat();
  const isPortrait = format.orientation === "portrait";

  // Sub-bloque A: Titular superior durante el showcase 3D
  const showcaseHeadlineIn = editorialSpring(frame, fps, 6);
  const showcaseHeadlineOut = clampedInterpolate(frame, [84, 106], [1, 0]);
  const showcaseHeadlineOpacity = Math.min(showcaseHeadlineIn, showcaseHeadlineOut);
  const showcaseHeadlineY = clampedInterpolate(showcaseHeadlineIn, [0, 1], [18, 0], (t) => t);

  // Doble pulso radial cálido en la transición 3D → Logo
  const morphPulse1Scale = clampedInterpolate(frame, [90, 124], [0.38, 2.35], CINEMA_EASE);
  const morphPulse1Opacity =
    clampedInterpolate(frame, [90, 102], [0, 0.62]) *
    clampedInterpolate(frame, [106, 124], [1, 0]);
  const morphPulse2Scale = clampedInterpolate(frame, [98, 132], [0.28, 2.05], CINEMA_EASE);
  const morphPulse2Opacity =
    clampedInterpolate(frame, [98, 110], [0, 0.36]) *
    clampedInterpolate(frame, [114, 132], [1, 0]);

  // Sub-bloque B: Logo oficial + light sweep + cámara push-in continua
  const outroLogoElastic = spring({
    frame: Math.max(0, frame - 96),
    fps,
    config: { damping: 15, stiffness: 170, mass: 0.8 },
  });
  const outroLogoOpacity = clampedInterpolate(frame, [95, 106], [0, 1]);
  const outroLogoScale = 0.85 + 0.15 * outroLogoElastic;
  const outroLogoY = (1 - outroLogoElastic) * 26;
  const outroCameraPush = clampedInterpolate(frame, [96, 255], [0.98, 1.055], SMOOTH_IN_OUT);

  const sweepX = clampedInterpolate(frame, [124, 162], [-140, 680], CINEMA_EASE);
  const sweepOpacity =
    clampedInterpolate(frame, [124, 136], [0, 0.54]) *
    clampedInterpolate(frame, [150, 162], [1, 0]);

  const dividerWidth = clampedInterpolate(frame, [112, 142], [0, isPortrait ? 164 : 196], CINEMA_EASE);

  const taglineSpring = editorialSpring(frame, fps, 120);
  const taglineY = clampedInterpolate(taglineSpring, [0, 1], [18, 0], (t) => t);
  const connectedPop = spring({
    frame: Math.max(0, frame - 142),
    fps,
    config: { damping: 14, stiffness: 195, mass: 0.72 },
  });
  const connectedScale = 0.92 + 0.08 * connectedPop;
  const connectedGlow = clampedInterpolate(frame, [142, 162], [0, 1]);

  // Onda secuencial recorriendo las 5 píldoras en el hold final (f174–f236)
  const waveActiveIndex =
    frame < 174 ? -1 : Math.min(4, Math.floor((frame - 174) / 12));

  const outroGlowScale = clampedInterpolate(frame, [96, 255], [0.92, 1.14]);
  const finalFadeOut = clampedInterpolate(frame, [237, 255], [1, 0]);

  const logoWidth = isPortrait ? 440 : 560;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: FOOD360_COLORS.dark.bg,
        overflow: "hidden",
      }}
    >
      <AbsoluteFill style={{ opacity: finalFadeOut }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(234, 88, 12, 0.21) 0%, rgba(234, 88, 12, 0.05) 38%, rgba(10, 10, 10, 0) 70%)",
            transform: `scale(${outroGlowScale})`,
          }}
        />

        {/* Doble onda radial de morph */}
        {morphPulse1Opacity > 0.01 ? (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "49%",
              width: 340,
              height: 340,
              borderRadius: "50%",
              transform: `translate(-50%, -50%) scale(${morphPulse1Scale})`,
              border: "2px solid rgba(255, 138, 0, 0.55)",
              boxShadow: "0 0 46px rgba(234, 88, 12, 0.34)",
              opacity: morphPulse1Opacity,
              pointerEvents: "none",
            }}
          />
        ) : null}
        {morphPulse2Opacity > 0.01 ? (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "49%",
              width: 340,
              height: 340,
              borderRadius: "50%",
              transform: `translate(-50%, -50%) scale(${morphPulse2Scale})`,
              border: "1.5px solid rgba(255, 255, 255, 0.25)",
              opacity: morphPulse2Opacity,
              pointerEvents: "none",
            }}
          />
        ) : null}

        {/* Sub-bloque A: Showcase 3D responsivo */}
        <PlatformShowcase3D localFrame={frame} />

        {/* Sub-bloque B: Halo orbital 3D calmado */}
        {frame >= 94 ? (
          <BrandOrbit3D mode="outro" localFrame={Math.max(0, frame - 94)} />
        ) : null}

        {/* Titular superior del Showcase 3D */}
        <div
          style={{
            position: "absolute",
            top: isPortrait ? format.safeArea.top - 10 : SAFE_AREA.y - 6,
            left: isPortrait ? 56 : SAFE_AREA.x,
            right: isPortrait ? 56 : SAFE_AREA.x,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            opacity: showcaseHeadlineOpacity,
            transform: `translateY(${showcaseHeadlineY}px)`,
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              fontFamily: FONT_FAMILY.sans,
              fontSize: isPortrait ? 18 : 16,
              fontWeight: 700,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: FOOD360_COLORS.dark.accent,
              marginBottom: 12,
            }}
          >
            Ecosistema Food360
          </span>
          <h2
            style={{
              margin: 0,
              fontFamily: FONT_FAMILY.sans,
              fontSize: isPortrait ? 46 : 52,
              fontWeight: 700,
              letterSpacing: "-0.025em",
              color: FOOD360_COLORS.dark.textPrimary,
              lineHeight: 1.1,
            }}
          >
            Una sola plataforma para toda tu operación.
          </h2>
        </div>

        {/* Etiquetas discretas inferiores del Showcase */}
        <div
          style={{
            position: "absolute",
            bottom: isPortrait ? format.safeArea.bottom + 24 : 108,
            left: isPortrait ? 48 : SAFE_AREA.x,
            right: isPortrait ? 48 : SAFE_AREA.x,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: isPortrait ? "10px 26px" : "0 48px",
            opacity: showcaseHeadlineOpacity * 0.9,
            pointerEvents: "none",
          }}
        >
          {["Experiencia Cliente", "Panel Administrativo", "Cocina KDS en Vivo"].map(
            (label) => (
              <span
                key={label}
                style={{
                  fontFamily: FONT_FAMILY.sans,
                  fontSize: isPortrait ? 18 : 16.5,
                  fontWeight: 500,
                  color: FOOD360_COLORS.dark.textMuted,
                  letterSpacing: "0.02em",
                }}
              >
                {label}
              </span>
            ),
          )}
        </div>

        {/* Sub-bloque B: Cierre oficial de marca */}
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: isPortrait
              ? `${format.safeArea.top}px 64px ${format.safeArea.bottom}px 64px`
              : "0 96px 36px 96px",
            pointerEvents: "none",
            transform: `scale(${outroCameraPush})`,
          }}
        >
          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div
              style={{
                position: "absolute",
                width: isPortrait ? 840 : 980,
                height: 500,
                borderRadius: "50%",
                background:
                  "radial-gradient(ellipse at center, rgba(10, 10, 10, 0.88) 0%, rgba(10, 10, 10, 0.5) 48%, rgba(10, 10, 10, 0) 76%)",
                opacity: outroLogoOpacity,
                pointerEvents: "none",
              }}
            />

            <div
              style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              {/* Logo con barrido especular diagonal */}
              <div
                style={{
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: 16,
                  opacity: outroLogoOpacity,
                  transform: `translateY(${outroLogoY}px) scale(${outroLogoScale})`,
                }}
              >
                <Food360Logo width={logoWidth} />
                {sweepOpacity > 0.01 ? (
                  <div
                    style={{
                      position: "absolute",
                      top: -20,
                      bottom: -20,
                      left: sweepX,
                      width: 115,
                      background:
                        "linear-gradient(105deg, rgba(255,255,255,0) 0%, rgba(255,244,232,0.56) 50%, rgba(255,255,255,0) 100%)",
                      transform: "skewX(-20deg)",
                      opacity: sweepOpacity,
                      pointerEvents: "none",
                    }}
                  />
                ) : null}
              </div>

              <div
                style={{
                  width: dividerWidth,
                  height: 2.5,
                  borderRadius: 999,
                  background:
                    "linear-gradient(90deg, rgba(234,88,12,0) 0%, #EA580C 30%, #FF8A00 70%, rgba(255,138,0,0) 100%)",
                  marginTop: 30,
                  marginBottom: 24,
                }}
              />

              <p
                style={{
                  margin: 0,
                  fontFamily: FONT_FAMILY.sans,
                  fontSize: isPortrait ? 38 : 44,
                  fontWeight: 600,
                  letterSpacing: "-0.02em",
                  color: FOOD360_COLORS.dark.textPrimary,
                  opacity: taglineSpring,
                  transform: `translateY(${taglineY}px)`,
                  textAlign: "center",
                }}
              >
                Todo tu restaurante,{" "}
                <span
                  style={{
                    display: "inline-block",
                    color: FOOD360_COLORS.dark.brandAmber,
                    fontWeight: 800,
                    transform: `scale(${connectedScale})`,
                    textShadow: `0 0 ${Math.round(24 * connectedGlow)}px rgba(255, 138, 0, ${0.46 * connectedGlow})`,
                  }}
                >
                  conectado.
                </span>
              </p>

              {/* 5 píldoras con onda secuencial viva hasta el cierre */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  marginTop: 28,
                  flexWrap: "wrap",
                  justifyContent: "center",
                  maxWidth: isPortrait ? 780 : 960,
                }}
              >
                {FINAL_CAPABILITIES.map((item, idx) => {
                  const isWaveLit = waveActiveIndex === idx;
                  const wavePast = waveActiveIndex > idx;
                  return (
                    <div
                      key={item}
                      style={{
                        transform: `translateY(${isWaveLit ? -6 : 0}px) scale(${isWaveLit ? 1.07 : 1})`,
                      }}
                    >
                      <ElasticPill
                        delay={148 + idx * 5}
                        variant={isWaveLit ? "accent" : "dark"}
                        padding={isPortrait ? "10px 20px" : "9px 18px"}
                        style={
                          wavePast
                            ? { border: "1px solid rgba(255, 138, 0, 0.45)" }
                            : undefined
                        }
                      >
                        <span
                          style={{
                            fontFamily: FONT_FAMILY.sans,
                            fontSize: isPortrait ? 18 : 16,
                            fontWeight: isWaveLit ? 700 : 600,
                            color: isWaveLit
                              ? "#FFFFFF"
                              : FOOD360_COLORS.dark.textBody,
                          }}
                        >
                          {item}
                        </span>
                      </ElasticPill>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
