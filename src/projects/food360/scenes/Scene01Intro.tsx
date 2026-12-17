import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  CINEMA_EASE,
  clampedInterpolate,
  editorialSpring,
  multiKeyframe,
  SMOOTH_IN_OUT,
} from "../../../core/animations/motion";
import { ElasticPill } from "../../../core/components/ElasticPill";
import { useVideoFormat } from "../../../core/formats";
import { Food360Logo } from "../components/Food360Logo";
import { FOOD360_COLORS, FONT_FAMILY } from "../styles/theme";
import { BrandOrbit3D } from "../three/BrandOrbit3D";

const INTRO_CAPABILITIES = [
  "Carta digital",
  "Pedidos",
  "Cocina KDS",
  "Mesas QR",
  "Ventas",
] as const;

const HOOK_WORDS_L1 = ["Gestionar", "un", "restaurante"] as const;
const HOOK_WORDS_L2 = ["no", "debería", "ser"] as const;

/**
 * Escena 1 — Apertura Cinematográfica Dinámica (265 frames / 8.83s bruto → 00:00–00:08.33 neto).
 * Adaptada nativamente a 16:9 y 9:16:
 * - f0–f96: Orbe cálido + revelado palabra a palabra elástico + pill pop en "complicado.".
 * - f90–f124: Doble onda radial de morph → Logo Food360 con pop elástico + light sweep especular.
 * - f140–f265: 5 ElasticPills en cascada + onda secuencial de foco iluminando cada módulo sin pausas muertas.
 */
export const Scene01Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const format = useVideoFormat();
  const isPortrait = format.orientation === "portrait";

  const fadeIn = clampedInterpolate(frame, [0, 10], [0, 1]);

  // Movimiento continuo de cámara sutil (mantiene vida en cada segundo de la escena)
  const sceneCameraScale = multiKeyframe(
    frame,
    [0, 94, 150, 265],
    [0.96, 1.03, 0.99, 1.055],
    SMOOTH_IN_OUT,
  );

  // Orbe cálido expansivo de apertura (f0–f34)
  const orbIntroScale = multiKeyframe(
    frame,
    [0, 14, 34],
    [0.2, 1.12, 2.45],
    CINEMA_EASE,
  );
  const orbIntroOpacity = multiKeyframe(frame, [0, 11, 34], [0, 0.78, 0]);

  // === TIEMPO A: Frase gancho palabra por palabra (f4–f98) ===
  const complicatedPop = spring({
    frame: Math.max(0, frame - 34),
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.7 },
  });
  const hookUnderline = clampedInterpolate(frame, [42, 70], [0, 1], CINEMA_EASE);
  const hookOut = clampedInterpolate(frame, [80, 96], [1, 0], CINEMA_EASE);
  const hookOutScale = clampedInterpolate(frame, [80, 96], [1, 0.91], CINEMA_EASE);
  const hookOutY = clampedInterpolate(frame, [80, 96], [0, -28], CINEMA_EASE);

  // Doble onda radial de morph Tiempo A → Tiempo B (f88–f128)
  const morphRing1Scale = clampedInterpolate(frame, [88, 122], [0.35, 2.35], CINEMA_EASE);
  const morphRing1Opacity =
    clampedInterpolate(frame, [88, 100], [0, 0.62]) *
    clampedInterpolate(frame, [104, 122], [1, 0]);
  const morphRing2Scale = clampedInterpolate(frame, [95, 130], [0.25, 2.05], CINEMA_EASE);
  const morphRing2Opacity =
    clampedInterpolate(frame, [95, 107], [0, 0.38]) *
    clampedInterpolate(frame, [112, 130], [1, 0]);

  // === TIEMPO B: Logo oficial Food360 + light sweep especular (f96–f265) ===
  const logoElastic = spring({
    frame: Math.max(0, frame - 96),
    fps,
    config: { damping: 15, stiffness: 170, mass: 0.8 },
  });
  const logoOpacity = clampedInterpolate(frame, [95, 106], [0, 1]);
  const logoScale = 0.84 + 0.16 * logoElastic;
  const logoY = (1 - logoElastic) * 28;

  // Destello especular diagonal cruzando el logo (f124–f162)
  const sweepX = clampedInterpolate(frame, [122, 160], [-140, 680], CINEMA_EASE);
  const sweepOpacity =
    clampedInterpolate(frame, [122, 134], [0, 0.52]) *
    clampedInterpolate(frame, [148, 162], [1, 0]);

  const dividerWidth = clampedInterpolate(frame, [114, 144], [0, isPortrait ? 160 : 196], CINEMA_EASE);
  const taglineSpring = editorialSpring(frame, fps, 118);
  const taglineY = clampedInterpolate(taglineSpring, [0, 1], [18, 0], (t) => t);

  // Onda secuencial de foco iluminando las 5 pills 1 por 1 (f176–f256)
  const waveActiveIndex =
    frame < 176 ? -1 : Math.min(4, Math.floor((frame - 176) / 15));

  const glowScale = multiKeyframe(frame, [0, 92, 128, 265], [0.85, 0.98, 1.18, 1.12]);
  const glowOpacity = multiKeyframe(frame, [0, 92, 128, 265], [0.74, 0.86, 1.0, 0.94]);

  const hookFontSize = isPortrait ? 52 : 66;
  const logoWidth = isPortrait ? 430 : 540;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: FOOD360_COLORS.dark.bg,
        overflow: "hidden",
        opacity: fadeIn,
      }}
    >
      {/* Luz cálida ambiental */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 48%, rgba(234, 88, 12, 0.23) 0%, rgba(234, 88, 12, 0.06) 36%, rgba(10, 10, 10, 0) 68%)",
          transform: `scale(${glowScale})`,
          opacity: glowOpacity,
        }}
      />

      {/* Orbe cálido de apertura */}
      {orbIntroOpacity > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "48%",
            width: 260,
            height: 260,
            borderRadius: "50%",
            transform: `translate(-50%, -50%) scale(${orbIntroScale})`,
            background:
              "radial-gradient(circle, rgba(255, 138, 0, 0.92) 0%, rgba(234, 88, 12, 0.44) 48%, rgba(234, 88, 12, 0) 74%)",
            filter: "blur(18px)",
            opacity: orbIntroOpacity,
            pointerEvents: "none",
          }}
        />
      ) : null}

      {/* Doble pulso radial de morph */}
      {morphRing1Opacity > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "48%",
            width: 340,
            height: 340,
            borderRadius: "50%",
            transform: `translate(-50%, -50%) scale(${morphRing1Scale})`,
            border: "2px solid rgba(255, 138, 0, 0.55)",
            boxShadow: "0 0 48px rgba(234, 88, 12, 0.34)",
            opacity: morphRing1Opacity,
            pointerEvents: "none",
          }}
        />
      ) : null}
      {morphRing2Opacity > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "48%",
            width: 340,
            height: 340,
            borderRadius: "50%",
            transform: `translate(-50%, -50%) scale(${morphRing2Scale})`,
            border: "1.5px solid rgba(255, 255, 255, 0.28)",
            opacity: morphRing2Opacity,
            pointerEvents: "none",
          }}
        />
      ) : null}

      {/* Escena 3D orbital continua */}
      <BrandOrbit3D mode="intro" />

      {/* Contenedor con push-in sutil de cámara */}
      <AbsoluteFill style={{ transform: `scale(${sceneCameraScale})` }}>
        {/* TIEMPO A: Frase gancho palabra por palabra + pill pop */}
        {hookOut > 0.01 ? (
          <AbsoluteFill
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: isPortrait
                ? `${format.safeArea.top}px 64px ${format.safeArea.bottom}px 64px`
                : "0 120px 42px 120px",
              opacity: hookOut,
              transform: `translateY(${hookOutY}px) scale(${hookOutScale})`,
            }}
          >
            <div
              style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: 12,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  width: isPortrait ? 860 : 1020,
                  height: 440,
                  borderRadius: "50%",
                  background:
                    "radial-gradient(ellipse at center, rgba(10, 10, 10, 0.88) 0%, rgba(10, 10, 10, 0.45) 52%, rgba(10, 10, 10, 0) 76%)",
                  pointerEvents: "none",
                }}
              />

              {/* Línea 1 palabra por palabra */}
              <div
                style={{
                  position: "relative",
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  gap: isPortrait ? "0 14px" : "0 18px",
                }}
              >
                {HOOK_WORDS_L1.map((word, idx) => {
                  const wSpring = spring({
                    frame: Math.max(0, frame - (6 + idx * 5)),
                    fps,
                    config: { damping: 16, stiffness: 200, mass: 0.72 },
                  });
                  return (
                    <span
                      key={word}
                      style={{
                        fontFamily: FONT_FAMILY.sans,
                        fontSize: hookFontSize,
                        fontWeight: 700,
                        lineHeight: 1.12,
                        letterSpacing: "-0.03em",
                        color: FOOD360_COLORS.dark.textPrimary,
                        opacity: clampedInterpolate(frame, [6 + idx * 5, 13 + idx * 5], [0, 1]),
                        transform: `translateY(${(1 - wSpring) * 26}px) scale(${0.92 + 0.08 * wSpring})`,
                        display: "inline-block",
                      }}
                    >
                      {word}
                    </span>
                  );
                })}
              </div>

              {/* Línea 2 + pill naranja elástica sobre "complicado." */}
              <div
                style={{
                  position: "relative",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: isPortrait ? "10px 14px" : "0 16px",
                }}
              >
                {HOOK_WORDS_L2.map((word, idx) => {
                  const wSpring = spring({
                    frame: Math.max(0, frame - (20 + idx * 4)),
                    fps,
                    config: { damping: 16, stiffness: 200, mass: 0.72 },
                  });
                  return (
                    <span
                      key={word}
                      style={{
                        fontFamily: FONT_FAMILY.sans,
                        fontSize: hookFontSize,
                        fontWeight: 700,
                        lineHeight: 1.12,
                        letterSpacing: "-0.03em",
                        color: FOOD360_COLORS.dark.textPrimary,
                        opacity: clampedInterpolate(frame, [20 + idx * 4, 27 + idx * 4], [0, 1]),
                        transform: `translateY(${(1 - wSpring) * 24}px)`,
                        display: "inline-block",
                      }}
                    >
                      {word}
                    </span>
                  );
                })}

                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    padding: isPortrait ? "4px 20px 8px" : "4px 24px 8px",
                    borderRadius: 20,
                    background:
                      "linear-gradient(135deg, rgba(234, 88, 12, 0.24) 0%, rgba(255, 138, 0, 0.14) 100%)",
                    border: "1.5px solid rgba(255, 138, 0, 0.55)",
                    boxShadow: "0 16px 38px -12px rgba(234, 88, 12, 0.42)",
                    fontFamily: FONT_FAMILY.sans,
                    fontSize: hookFontSize,
                    fontWeight: 800,
                    lineHeight: 1.08,
                    letterSpacing: "-0.03em",
                    color: FOOD360_COLORS.dark.brandAmber,
                    opacity: clampedInterpolate(frame, [34, 42], [0, 1]),
                    transform: `scale(${0.82 + 0.18 * complicatedPop}) translateY(${(1 - complicatedPop) * 18}px)`,
                  }}
                >
                  complicado.
                </span>
              </div>

              <div
                style={{
                  position: "relative",
                  height: 3,
                  width: `${hookUnderline * 100}%`,
                  maxWidth: 380,
                  marginTop: 8,
                  borderRadius: 999,
                  background:
                    "linear-gradient(90deg, rgba(234,88,12,0) 0%, #EA580C 35%, #FF8A00 75%, rgba(255,138,0,0) 100%)",
                }}
              />
            </div>
          </AbsoluteFill>
        ) : null}

        {/* TIEMPO B: Logotipo oficial Food360 + light sweep + onda en pills */}
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: isPortrait
              ? `${format.safeArea.top}px 64px ${format.safeArea.bottom}px 64px`
              : "0 96px 36px 96px",
          }}
        >
          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                position: "absolute",
                width: isPortrait ? 840 : 980,
                height: 520,
                borderRadius: "50%",
                background:
                  "radial-gradient(ellipse at center, rgba(10, 10, 10, 0.88) 0%, rgba(10, 10, 10, 0.52) 48%, rgba(10, 10, 10, 0) 76%)",
                opacity: logoOpacity,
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
              {/* Logo con destello especular diagonal */}
              <div
                style={{
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: 16,
                  opacity: logoOpacity,
                  transform: `translateY(${logoY}px) scale(${logoScale})`,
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
                      width: 110,
                      background:
                        "linear-gradient(105deg, rgba(255,255,255,0) 0%, rgba(255,244,232,0.55) 50%, rgba(255,255,255,0) 100%)",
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
                  marginTop: 28,
                  marginBottom: 24,
                }}
              />

              <p
                style={{
                  margin: 0,
                  fontFamily: FONT_FAMILY.sans,
                  fontSize: isPortrait ? 36 : 42,
                  fontWeight: 600,
                  letterSpacing: "-0.02em",
                  color: FOOD360_COLORS.dark.textPrimary,
                  opacity: taglineSpring,
                  transform: `translateY(${taglineY}px)`,
                  textAlign: "center",
                }}
              >
                Todo tu restaurante, conectado.
              </p>

              {/* Píldoras elásticas con onda secuencial viva (cero tiempos muertos) */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                  marginTop: 28,
                  justifyContent: "center",
                  maxWidth: isPortrait ? 780 : 960,
                }}
              >
                {INTRO_CAPABILITIES.map((cap, idx) => {
                  const isWaveLit = waveActiveIndex === idx;
                  const wavePast = waveActiveIndex > idx;
                  return (
                    <div
                      key={cap}
                      style={{
                        transform: `translateY(${isWaveLit ? -6 : 0}px) scale(${isWaveLit ? 1.07 : 1})`,
                      }}
                    >
                      <ElasticPill
                        delay={138 + idx * 6}
                        variant={isWaveLit ? "accent" : "dark"}
                        padding={isPortrait ? "10px 20px" : "8px 18px"}
                        style={
                          wavePast
                            ? {
                                border: "1px solid rgba(255, 138, 0, 0.45)",
                              }
                            : undefined
                        }
                      >
                        <span
                          style={{
                            fontFamily: FONT_FAMILY.sans,
                            fontSize: isPortrait ? 18 : 15,
                            fontWeight: isWaveLit ? 700 : 600,
                            color: isWaveLit
                              ? "#FFFFFF"
                              : FOOD360_COLORS.dark.textBody,
                          }}
                        >
                          {cap}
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
