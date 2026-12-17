import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Check, Clock3, Plus, QrCode, ShoppingBag, UtensilsCrossed } from "lucide-react";
import {
  CINEMA_EASE,
  clampedInterpolate,
  editorialSpring,
  gentleFloat,
  multiKeyframe,
  SMOOTH_IN_OUT,
  tapRipple,
} from "../../../core/animations/motion";
import { DeviceFramePhone } from "../../../core/components/DeviceFramePhone";
import { ElasticPill } from "../../../core/components/ElasticPill";
import { KineticHeadline } from "../../../core/components/KineticTypography";
import { useVideoFormat } from "../../../core/formats";
import { FOOD360_COLORS, FONT_FAMILY, SAFE_AREA } from "../styles/theme";

const FLOW_STEPS = [
  { label: "01  Hub del restaurante", short: "Hub", icon: UtensilsCrossed, start: 0, end: 72 },
  { label: "02  Carta digital editorial", short: "Carta", icon: QrCode, start: 72, end: 210 },
  { label: "03  Tu comanda al instante", short: "Comanda", icon: ShoppingBag, start: 210, end: 305 },
] as const;

/**
 * Escena 2 — Experiencia del Cliente y Carta Digital v4 (305 frames / 10.17s → 00:08.33–00:18.00 neto).
 * Adaptada nativamente a 16:9 y 9:16 con acción continua cada ~0.7s:
 * - Barra de progreso viva en cada paso del flujo.
 * - 3 taps táctiles (Hub → Burrata → Lomo a la Brasa → Confirmar comanda).
 * - Contador con micro-bounce cada vez que sube (1 → 2 → 3).
 * - Doble confirmación elástica en el cierre ("Enviado a cocina" + "Tiempo estimado · 15 min").
 */
export const Scene02Client: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const format = useVideoFormat();
  const isPortrait = format.orientation === "portrait";

  const phoneEnter = editorialSpring(frame, fps, 3, {
    damping: 175,
    stiffness: 128,
    mass: 0.92,
  });
  const phoneEnterY = clampedInterpolate(phoneEnter, [0, 1], [64, 0], (t) => t);
  const phoneFloatY = gentleFloat(frame, 5.5, 118);

  const phoneRotateY = multiKeyframe(
    frame,
    [0, 38, 118, 198, 305],
    isPortrait ? [-7, -2.5, 1.5, -2.0, 2.5] : [-12, -5.5, -1.8, -3.5, 4.5],
    SMOOTH_IN_OUT,
  );
  const phoneRotateX = multiKeyframe(
    frame,
    [0, 44, 180, 305],
    [4.5, 1.2, 0.4, 1.4],
    SMOOTH_IN_OUT,
  );
  const phoneScale = multiKeyframe(
    frame,
    [0, 72, 165, 240, 305],
    [0.95, 1.0, 1.035, 1.015, 1.035],
    SMOOTH_IN_OUT,
  );

  const bgParallaxX = clampedInterpolate(frame, [0, 305], [35, -40], SMOOTH_IN_OUT);

  // Micro-interacciones táctiles
  const hubTap = tapRipple(frame, 36, 24);
  const menuSlideX = clampedInterpolate(frame, [62, 82], [100, 0], CINEMA_EASE);
  const hubShiftX = clampedInterpolate(frame, [62, 82], [0, -28], CINEMA_EASE);
  const menuVisible = frame >= 60;

  const addTap1 = tapRipple(frame, 92, 24);
  const menuScrollY = clampedInterpolate(frame, [118, 204], [0, -490], SMOOTH_IN_OUT);
  const addTap2 = tapRipple(frame, 146, 24);

  // Contador vivo con micro-bounce cada vez que sube (1 → 2 → 3)
  const cartCount = frame < 96 ? 0 : frame < 150 ? 1 : frame < 184 ? 2 : 3;
  const lastIncrementFrame = frame < 150 ? 96 : frame < 184 ? 150 : 184;
  const countBumpSpring = spring({
    frame: Math.max(0, frame - lastIncrementFrame),
    fps,
    config: { damping: 12, stiffness: 260, mass: 0.6 },
  });
  const countBumpScale = 1 + (1 - countBumpSpring) * 0.14;

  // Transición a Tu comanda + tap final en Confirmar
  const cartSlideX = clampedInterpolate(frame, [206, 226], [100, 0], CINEMA_EASE);
  const cartVisible = frame >= 204;
  const confirmTap = tapRipple(frame, 236, 24);

  const PHONE_W = isPortrait ? 406 : 356;
  const PHONE_H = isPortrait ? 878 : 770;

  const phoneStage = (
    <div
      style={{
        position: "relative",
        width: isPortrait ? "100%" : 820,
        height: isPortrait ? PHONE_H + 30 : "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: 1650,
      }}
    >
      <div
        style={{
          opacity: phoneEnter,
          transform: `translateY(${phoneEnterY + phoneFloatY}px) scale(${phoneScale}) rotateY(${phoneRotateY}deg) rotateX(${phoneRotateX}deg)`,
          transformStyle: "preserve-3d",
          position: "relative",
        }}
      >
        <DeviceFramePhone width={PHONE_W} height={PHONE_H} variant="light">
          {/* 1. Hub público real */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: `translateX(${hubShiftX}%)`,
            }}
          >
            <Img
              src={staticFile("projects/food360/captures/client-hub-light.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "top center",
              }}
            />
            {hubTap.active ? (
              <div
                style={{
                  position: "absolute",
                  right: 48,
                  top: "43%",
                  width: 58,
                  height: 58,
                  borderRadius: "50%",
                  border: `2.5px solid ${FOOD360_COLORS.light.accent}`,
                  backgroundColor: "rgba(234, 88, 12, 0.24)",
                  transform: `translate(50%, -50%) scale(${hubTap.scale})`,
                  opacity: hubTap.opacity,
                  pointerEvents: "none",
                }}
              />
            ) : null}
          </div>

          {/* 2. Carta digital real */}
          {menuVisible ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                transform: `translateX(${menuSlideX}%)`,
                backgroundColor: "#FAFAFA",
                overflow: "hidden",
                boxShadow: "-12px 0 32px rgba(0, 0, 0, 0.14)",
              }}
            >
              <Img
                src={staticFile("projects/food360/captures/client-menu-light.png")}
                style={{
                  width: PHONE_W,
                  height: "auto",
                  display: "block",
                  transform: `translateY(${menuScrollY}px)`,
                }}
              />
              {addTap1.active ? (
                <div
                  style={{
                    position: "absolute",
                    left: "68%",
                    top: "74%",
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    border: `2.5px solid ${FOOD360_COLORS.light.accent}`,
                    backgroundColor: "rgba(194, 65, 12, 0.24)",
                    transform: `translate(-50%, -50%) scale(${addTap1.scale})`,
                    opacity: addTap1.opacity,
                    pointerEvents: "none",
                  }}
                />
              ) : null}
              {addTap2.active ? (
                <div
                  style={{
                    position: "absolute",
                    left: "72%",
                    top: "64%",
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    border: `2.5px solid ${FOOD360_COLORS.light.accent}`,
                    backgroundColor: "rgba(194, 65, 12, 0.24)",
                    transform: `translate(-50%, -50%) scale(${addTap2.scale})`,
                    opacity: addTap2.opacity,
                    pointerEvents: "none",
                  }}
                />
              ) : null}
            </div>
          ) : null}

          {/* 3. Comanda / Carrito real */}
          {cartVisible ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                transform: `translateX(${cartSlideX}%)`,
                backgroundColor: "#FAFAFA",
                boxShadow: "-12px 0 32px rgba(0, 0, 0, 0.14)",
              }}
            >
              <Img
                src={staticFile("projects/food360/captures/client-cart-light.png")}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "top center",
                }}
              />
              {confirmTap.active ? (
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    bottom: 64,
                    width: 68,
                    height: 68,
                    borderRadius: "50%",
                    border: `2.5px solid ${FOOD360_COLORS.light.success}`,
                    backgroundColor: "rgba(22, 163, 74, 0.22)",
                    transform: `translate(-50%, 50%) scale(${confirmTap.scale})`,
                    opacity: confirmTap.opacity,
                    pointerEvents: "none",
                  }}
                />
              ) : null}
            </div>
          ) : null}
        </DeviceFramePhone>

        {/* Burbuja 1: QR Mesa #4 */}
        <div
          style={{
            position: "absolute",
            top: isPortrait ? 52 : 84,
            left: isPortrait ? -172 : -248,
          }}
        >
          <ElasticPill delay={16} exitStart={82} variant="light" padding="11px 18px">
            <div style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
              <QrCode size={16} color={FOOD360_COLORS.light.accent} />
              <span
                style={{
                  fontFamily: FONT_FAMILY.sans,
                  fontSize: 15,
                  fontWeight: 700,
                  color: FOOD360_COLORS.light.textPrimary,
                }}
              >
                Escanea QR · Mesa #4
              </span>
            </div>
          </ElasticPill>
        </div>

        {/* Burbuja 2A: Platillo 1 agregado (Burrata) */}
        <div
          style={{
            position: "absolute",
            top: isPortrait ? 190 : 270,
            left: isPortrait ? -210 : -294,
            transform: `translateY(${-phoneFloatY * 0.6}px)`,
          }}
        >
          <ElasticPill
            delay={94}
            exitStart={144}
            variant="light"
            borderRadius={18}
            padding="14px 18px"
            style={{
              width: 266,
              flexDirection: "column",
              alignItems: "stretch",
              border: `1.5px solid ${FOOD360_COLORS.light.accentBorder}`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 5,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_FAMILY.sans,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: FOOD360_COLORS.light.accent,
                }}
              >
                Agregado al carrito
              </span>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 3,
                  padding: "2px 8px",
                  borderRadius: 999,
                  backgroundColor: FOOD360_COLORS.light.accentSoft,
                  color: FOOD360_COLORS.light.accent,
                  fontFamily: FONT_FAMILY.sans,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                <Plus size={11} /> 1
              </span>
            </div>
            <p
              style={{
                margin: 0,
                fontFamily: FONT_FAMILY.sans,
                fontSize: 15,
                fontWeight: 700,
                color: FOOD360_COLORS.light.textPrimary,
              }}
            >
              Burrata con Chili Crunch
            </p>
            <p
              style={{
                margin: "3px 0 0 0",
                fontFamily: FONT_FAMILY.sans,
                fontSize: 13.5,
                fontWeight: 600,
                color: FOOD360_COLORS.light.textMuted,
              }}
            >
              $14.00 · Entradas
            </p>
          </ElasticPill>
        </div>

        {/* Burbuja 2B: Platillo 2 agregado durante el scroll (acción continua) */}
        <div
          style={{
            position: "absolute",
            top: isPortrait ? 310 : 340,
            left: isPortrait ? -210 : -294,
            transform: `translateY(${phoneFloatY * 0.5}px)`,
          }}
        >
          <ElasticPill
            delay={150}
            exitStart={202}
            variant="light"
            borderRadius={18}
            padding="14px 18px"
            style={{
              width: 266,
              flexDirection: "column",
              alignItems: "stretch",
              border: `1.5px solid ${FOOD360_COLORS.light.accentBorder}`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 5,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_FAMILY.sans,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: FOOD360_COLORS.light.accent,
                }}
              >
                Agregado al carrito
              </span>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 3,
                  padding: "2px 8px",
                  borderRadius: 999,
                  backgroundColor: FOOD360_COLORS.light.accentSoft,
                  color: FOOD360_COLORS.light.accent,
                  fontFamily: FONT_FAMILY.sans,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                <Plus size={11} /> 1
              </span>
            </div>
            <p
              style={{
                margin: 0,
                fontFamily: FONT_FAMILY.sans,
                fontSize: 15,
                fontWeight: 700,
                color: FOOD360_COLORS.light.textPrimary,
              }}
            >
              Lomo a la Brasa
            </p>
            <p
              style={{
                margin: "3px 0 0 0",
                fontFamily: FONT_FAMILY.sans,
                fontSize: 13.5,
                fontWeight: 600,
                color: FOOD360_COLORS.light.textMuted,
              }}
            >
              $26.00 · Platos Fuertes
            </p>
          </ElasticPill>
        </div>

        {/* Burbuja 3: Contador vivo con micro-bounce en cada incremento */}
        {cartCount > 0 ? (
          <div
            style={{
              position: "absolute",
              bottom: isPortrait ? 190 : 156,
              right: isPortrait ? -185 : -252,
              transform: `translateY(${phoneFloatY * 0.5}px) scale(${countBumpScale})`,
            }}
          >
            <ElasticPill delay={96} exitStart={214} variant="accent" padding="11px 18px">
              <div style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
                <ShoppingBag size={15} />
                <span
                  style={{
                    fontFamily: FONT_FAMILY.sans,
                    fontSize: 15,
                    fontWeight: 700,
                  }}
                >
                  {cartCount} {cartCount === 1 ? "producto" : "productos"} en comanda
                </span>
              </div>
            </ElasticPill>
          </div>
        ) : null}

        {/* Burbuja 4A: Confirmación verde de envío */}
        <div
          style={{
            position: "absolute",
            bottom: isPortrait ? 148 : 138,
            left: isPortrait ? -195 : -288,
          }}
        >
          <ElasticPill delay={242} variant="success" padding="12px 20px">
            <div style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
              <Check size={16} strokeWidth={2.8} />
              <span
                style={{
                  fontFamily: FONT_FAMILY.sans,
                  fontSize: 15,
                  fontWeight: 700,
                }}
              >
                Enviado a cocina · F360-004821
              </span>
            </div>
          </ElasticPill>
        </div>

        {/* Burbuja 4B: Detalle rápido de tiempo en cocina */}
        <div
          style={{
            position: "absolute",
            bottom: isPortrait ? 78 : 74,
            right: isPortrait ? -172 : -224,
          }}
        >
          <ElasticPill delay={266} variant="dark" padding="10px 18px">
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Clock3 size={15} color="#FF8A00" />
              <span
                style={{
                  fontFamily: FONT_FAMILY.sans,
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                Cocina KDS · En preparación
              </span>
            </div>
          </ElasticPill>
        </div>
      </div>
    </div>
  );

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${isPortrait ? "50% 62%" : "74% 48%"}, ${FOOD360_COLORS.light.bgWarm} 0%, ${FOOD360_COLORS.light.bg} 62%)`,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          right: isPortrait ? "50%" : 205,
          top: isPortrait ? "58%" : "48%",
          width: 680,
          height: 680,
          borderRadius: "50%",
          transform: isPortrait
            ? `translate(calc(50% + ${bgParallaxX}px), -50%)`
            : `translate(${bgParallaxX}px, -50%)`,
          background:
            "radial-gradient(circle, rgba(194, 65, 12, 0.10) 0%, rgba(194, 65, 12, 0.025) 48%, rgba(194, 65, 12, 0) 72%)",
        }}
      />

      {isPortrait ? (
        /* === LAYOUT VERTICAL NATIVO 9:16 (TikTok / Reels / Shorts) === */
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            width: "100%",
            height: "100%",
            padding: `${format.safeArea.top - 24}px 64px ${format.safeArea.bottom}px 64px`,
            boxSizing: "border-box",
            gap: 28,
          }}
        >
          <KineticHeadline
            kicker="Experiencia Cliente"
            title="Tu carta digital, rápida y sin fricción."
            theme="light"
            align="center"
            titleSize={50}
            maxWidth={880}
            startDelay={4}
          />

          {/* Barra compacta de 3 pasos con progreso vivo */}
          <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            {FLOW_STEPS.map((step) => {
              const isActive = frame >= step.start && frame < step.end;
              const isCompleted = frame >= step.end;
              const Icon = step.icon;
              return (
                <div
                  key={step.short}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "9px 18px",
                    borderRadius: 999,
                    backgroundColor: isActive
                      ? FOOD360_COLORS.light.accent
                      : isCompleted
                        ? FOOD360_COLORS.light.successSoft
                        : "rgba(255,255,255,0.72)",
                    border: `1px solid ${
                      isActive
                        ? FOOD360_COLORS.light.accent
                        : FOOD360_COLORS.light.border
                    }`,
                    color: isActive
                      ? "#FFFFFF"
                      : isCompleted
                        ? FOOD360_COLORS.light.success
                        : FOOD360_COLORS.light.textMuted,
                    fontFamily: FONT_FAMILY.sans,
                    fontSize: 16,
                    fontWeight: 700,
                  }}
                >
                  {isCompleted ? <Check size={15} /> : <Icon size={15} />}
                  {step.short}
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: 12 }}>{phoneStage}</div>
        </div>
      ) : (
        /* === LAYOUT HORIZONTAL 16:9 === */
        <div
          style={{
            display: "flex",
            width: "100%",
            height: "100%",
            padding: `${SAFE_AREA.y - 14}px ${SAFE_AREA.x}px ${SAFE_AREA.y + 34}px ${SAFE_AREA.x}px`,
            alignItems: "center",
            justifyContent: "space-between",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              width: 740,
              display: "flex",
              flexDirection: "column",
              gap: 32,
            }}
          >
            <KineticHeadline
              kicker="Experiencia Cliente"
              title="Tu carta digital, rápida y sin fricción."
              caption="Menú editorial, carrito inmediato y pedidos desde mesa QR."
              theme="light"
              titleSize={62}
              maxWidth={700}
              startDelay={6}
            />

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {FLOW_STEPS.map((step, idx) => {
                const stepEnter = editorialSpring(frame, fps, 18 + idx * 6);
                const isActive = frame >= step.start && frame < step.end;
                const isCompleted = frame >= step.end;
                const stepFill = clampedInterpolate(
                  frame,
                  [step.start, step.end],
                  [0, 1],
                  (t) => t,
                );
                const Icon = step.icon;
                return (
                  <div
                    key={step.label}
                    style={{
                      position: "relative",
                      overflow: "hidden",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      width: 410,
                      padding: "13px 18px",
                      borderRadius: 14,
                      backgroundColor: isActive
                        ? FOOD360_COLORS.light.surface
                        : "rgba(255, 255, 255, 0.58)",
                      border: `1px solid ${
                        isActive
                          ? FOOD360_COLORS.light.accentBorder
                          : FOOD360_COLORS.light.border
                      }`,
                      boxShadow: isActive
                        ? "0 14px 30px -14px rgba(194, 65, 12, 0.24)"
                        : "none",
                      opacity: stepEnter * (isActive ? 1 : 0.72),
                      transform: `translateX(${isActive ? 12 : 0}px)`,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 10,
                          backgroundColor: isActive
                            ? FOOD360_COLORS.light.accent
                            : isCompleted
                              ? FOOD360_COLORS.light.successSoft
                              : FOOD360_COLORS.light.muted,
                          color: isActive
                            ? "#FFFFFF"
                            : isCompleted
                              ? FOOD360_COLORS.light.success
                              : FOOD360_COLORS.light.textMuted,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        {isCompleted ? <Check size={16} /> : <Icon size={17} />}
                      </div>
                      <span
                        style={{
                          fontFamily: FONT_FAMILY.sans,
                          fontSize: 17,
                          fontWeight: isActive ? 700 : 500,
                          color: isActive
                            ? FOOD360_COLORS.light.textPrimary
                            : FOOD360_COLORS.light.textMuted,
                        }}
                      >
                        {step.label}
                      </span>
                    </div>

                    {isActive ? (
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          backgroundColor: FOOD360_COLORS.light.accent,
                        }}
                      />
                    ) : null}

                    {/* Barra de progreso viva dentro del paso activo */}
                    {isActive ? (
                      <div
                        style={{
                          position: "absolute",
                          left: 0,
                          bottom: 0,
                          height: 3,
                          width: `${Math.round(stepFill * 100)}%`,
                          background:
                            "linear-gradient(90deg, #C2410C 0%, #FF8A00 100%)",
                        }}
                      />
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          {phoneStage}
        </div>
      )}
    </AbsoluteFill>
  );
};
