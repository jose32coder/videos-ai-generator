import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CheckCircle2, Clock3, Sparkles, Utensils } from "lucide-react";
import {
  CINEMA_EASE,
  clampedInterpolate,
  editorialSpring,
  multiKeyframe,
  SMOOTH_IN_OUT,
} from "../../../core/animations/motion";
import { DeviceFrameDesktop } from "../../../core/components/DeviceFrameDesktop";
import { DeviceFramePhone } from "../../../core/components/DeviceFramePhone";
import { ElasticPill } from "../../../core/components/ElasticPill";
import { KineticHeadline } from "../../../core/components/KineticTypography";
import { LiveBadge } from "../../../core/components/LiveBadge";
import { useVideoFormat } from "../../../core/formats";
import { FOOD360_COLORS, FONT_FAMILY, SAFE_AREA } from "../styles/theme";

/**
 * Escena 3 — Pedidos y Seguimiento en Tiempo Real v4 (245 frames / 8.17s → 00:18.00–00:25.67 neto).
 * - Cero `filter: blur()` sobre contenedores grandes (transición 100% sedosa a 30 FPS sin tirones en el seg 18).
 * - Doble pulso viajero Bézier + badge pop "+$54.00" + tarjeta glass 3D con cambio de estado vivo.
 * - Adaptada nativamente a 16:9 y 9:16.
 */
export const Scene03Orders: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const format = useVideoFormat();
  const isPortrait = format.orientation === "portrait";

  // Entrada fluida sin blur software costoso
  const desktopEnter = editorialSpring(frame, fps, 2, {
    damping: 190,
    stiffness: 132,
    mass: 0.92,
  });
  const phoneEnter = editorialSpring(frame, fps, 8, {
    damping: 180,
    stiffness: 138,
    mass: 0.88,
  });
  const desktopX = clampedInterpolate(desktopEnter, [0, 1], [44, 0], (t) => t);
  const phoneX = clampedInterpolate(phoneEnter, [0, 1], [-42, 0], (t) => t);

  // Scrim cinematográfico suave (reemplaza el blur software pesado para cero lag y máxima nitidez)
  const scrimOpacity =
    clampedInterpolate(frame, [84, 102], [0, 0.36], SMOOTH_IN_OUT) *
    clampedInterpolate(frame, [162, 178], [1, 0], SMOOTH_IN_OUT);

  // Cámara virtual suave (16:9)
  const cameraScale = multiKeyframe(
    frame,
    [0, 74, 108, 162, 198, 245],
    [0.985, 1.008, 1.062, 1.062, 1.012, 1.028],
    SMOOTH_IN_OUT,
  );
  const cameraPanX = isPortrait
    ? 0
    : multiKeyframe(frame, [0, 74, 108, 162, 198, 245], [0, -6, -40, -40, -6, 0], SMOOTH_IN_OUT);
  const cameraPanY = isPortrait
    ? 0
    : multiKeyframe(frame, [0, 74, 108, 162, 198, 245], [0, 0, -8, -8, 0, 0], SMOOTH_IN_OUT);

  const phoneRotY = multiKeyframe(frame, [0, 82, 165, 245], [7, 4.5, 2.5, 4.5], SMOOTH_IN_OUT);
  const desktopRotY = multiKeyframe(frame, [0, 82, 165, 245], [-3.8, -1.5, -0.4, -1.5], SMOOTH_IN_OUT);

  // Doble pulso de datos viajando por la curva Bézier
  const syncPathProgress = clampedInterpolate(frame, [26, 62], [0, 1], CINEMA_EASE);
  const pulseT1 = (Math.max(0, frame - 34) % 48) / 48;
  const pulseT2 = (Math.max(0, frame - 58) % 48) / 48;
  const evalQuad = (t: number, p0: [number, number], p1: [number, number], p2: [number, number]) => {
    const u = 1 - t;
    return {
      x: u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
      y: u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
    };
  };
  const d1 = evalQuad(pulseT1, [410, 500], [540, 445], [675, 512]);
  const d2 = evalQuad(pulseT2, [410, 500], [540, 445], [675, 512]);

  const highlightOpacity = clampedInterpolate(frame, [48, 70], [0, 1]);
  const rowShimmerX = clampedInterpolate(frame, [58, 96], [-120, 900], CINEMA_EASE);

  // Tarjeta glass 3D curva con cambio de estado vivo (f84–f178)
  const detailSpring = spring({
    frame: Math.max(0, frame - 84),
    fps,
    config: { damping: 15, stiffness: 185, mass: 0.74 },
  });
  const detailInOpacity = clampedInterpolate(frame, [84, 92], [0, 1]);
  const detailOut = clampedInterpolate(frame, [162, 176], [1, 0]);
  const detailCardOpacity = Math.min(detailInOpacity, detailOut);
  const detailScale = (0.86 + 0.14 * detailSpring) * (0.94 + 0.06 * detailOut);
  const detailY = (1 - detailSpring) * 26;
  const detailRotX = (1 - detailSpring) * 10 + 2.2;
  const detailRotY = isPortrait ? 0 : -4.2 + (1 - detailSpring) * 6;
  const isPreparingLive = frame >= 112;
  const cardProgressPct = clampedInterpolate(frame, [90, 158], [32, 74], SMOOTH_IN_OUT);

  // Progresión con pop de escala individual en la píldora de estados (f168–f245)
  const s1Pop = spring({ frame: Math.max(0, frame - 174), fps, config: { damping: 14, stiffness: 220, mass: 0.65 } });
  const s2Pop = spring({ frame: Math.max(0, frame - 190), fps, config: { damping: 14, stiffness: 220, mass: 0.65 } });
  const s3Pop = spring({ frame: Math.max(0, frame - 206), fps, config: { damping: 14, stiffness: 220, mass: 0.65 } });

  const DESKTOP_W = isPortrait ? 948 : 1088;
  const DESKTOP_H = isPortrait ? 592 : 680;
  const PHONE_W = isPortrait ? 276 : 286;
  const PHONE_H = isPortrait ? 596 : 618;

  const floatingDetailCard =
    detailCardOpacity > 0.01 ? (
      <div
        style={{
          width: isPortrait ? 520 : 464,
          padding: "20px 24px",
          borderRadius: 22,
          background:
            "linear-gradient(155deg, rgba(255, 255, 255, 0.98) 0%, rgba(255, 248, 242, 0.96) 100%)",
          border: `1.5px solid ${FOOD360_COLORS.light.accentBorder}`,
          boxShadow:
            "0 36px 76px -18px rgba(17, 17, 17, 0.30), inset 0 1px 0 rgba(255, 255, 255, 1)",
          opacity: detailCardOpacity,
          transform: `perspective(1100px) translateY(${detailY}px) rotateX(${detailRotX}deg) rotateY(${detailRotY}deg) scale(${detailScale})`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 10,
          }}
        >
          <span
            style={{
              fontFamily: FONT_FAMILY.sans,
              fontSize: 15,
              fontWeight: 800,
              color: FOOD360_COLORS.light.accent,
            }}
          >
            F360-004821 · Mesa 4
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "5px 12px",
              borderRadius: 999,
              backgroundColor: isPreparingLive
                ? FOOD360_COLORS.light.accent
                : FOOD360_COLORS.light.accentSoft,
              color: isPreparingLive ? "#FFFFFF" : FOOD360_COLORS.light.accent,
              fontFamily: FONT_FAMILY.sans,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            <Clock3 size={13} /> {isPreparingLive ? "En preparación" : "Recibido ahora"}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
          }}
        >
          <div>
            <p
              style={{
                margin: 0,
                fontFamily: FONT_FAMILY.sans,
                fontSize: 18,
                fontWeight: 700,
                color: FOOD360_COLORS.light.textPrimary,
              }}
            >
              Sofía Morales
            </p>
            <p
              style={{
                margin: "4px 0 0 0",
                fontFamily: FONT_FAMILY.sans,
                fontSize: 13.5,
                color: FOOD360_COLORS.light.textMuted,
              }}
            >
              1× Burrata · 1× Lomo a la Brasa · 1× Margarita
            </p>
          </div>
          <span
            style={{
              fontFamily: FONT_FAMILY.sans,
              fontSize: 23,
              fontWeight: 800,
              color: FOOD360_COLORS.light.textPrimary,
            }}
          >
            $54.00
          </span>
        </div>

        {/* Barra de avance de preparación viva */}
        <div
          style={{
            marginTop: 14,
            height: 5,
            borderRadius: 999,
            backgroundColor: "rgba(194, 65, 12, 0.12)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${Math.round(cardProgressPct)}%`,
              borderRadius: 999,
              background: "linear-gradient(90deg, #C2410C 0%, #FF8A00 100%)",
            }}
          />
        </div>
      </div>
    ) : null;

  const statusPill = (
    <ElasticPill delay={168} variant="light" padding="12px 22px">
      <div style={{ display: "inline-flex", alignItems: "center", gap: 14 }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontFamily: FONT_FAMILY.sans,
            fontSize: 14.5,
            fontWeight: 700,
            color: FOOD360_COLORS.light.success,
            opacity: 0.4 + 0.6 * s1Pop,
            transform: `scale(${0.92 + 0.08 * s1Pop})`,
          }}
        >
          <CheckCircle2 size={15} /> Recibido
        </span>
        <span style={{ color: "#D4D4D4" }}>→</span>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontFamily: FONT_FAMILY.sans,
            fontSize: 14.5,
            fontWeight: 700,
            color: FOOD360_COLORS.light.success,
            opacity: 0.4 + 0.6 * s2Pop,
            transform: `scale(${0.92 + 0.08 * s2Pop})`,
          }}
        >
          <CheckCircle2 size={15} /> Confirmado
        </span>
        <span style={{ color: "#D4D4D4" }}>→</span>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: frame >= 206 ? "5px 13px" : "5px 6px",
            borderRadius: 999,
            backgroundColor:
              frame >= 206 ? FOOD360_COLORS.light.accent : "transparent",
            fontFamily: FONT_FAMILY.sans,
            fontSize: 14.5,
            fontWeight: 700,
            color: frame >= 206 ? "#FFFFFF" : FOOD360_COLORS.light.accent,
            opacity: 0.42 + 0.58 * s3Pop,
            transform: `scale(${0.92 + 0.08 * s3Pop})`,
          }}
        >
          <Utensils size={14} /> En cocina KDS
        </span>
      </div>
    </ElasticPill>
  );

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${FOOD360_COLORS.light.bg} 0%, #F3EFE9 100%)`,
        overflow: "hidden",
      }}
    >
      {isPortrait ? (
        /* === LAYOUT VERTICAL NATIVO 9:16 === */
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            width: "100%",
            height: "100%",
            padding: `${format.safeArea.top - 24}px 56px ${format.safeArea.bottom}px 56px`,
            boxSizing: "border-box",
            gap: 24,
          }}
        >
          <KineticHeadline
            kicker="Pedidos en Vivo"
            title="Cada pedido sincronizado al instante."
            theme="light"
            align="center"
            titleSize={46}
            maxWidth={900}
            startDelay={4}
          />

          {/* Panel Admin Órdenes completo arriba */}
          <div
            style={{
              position: "relative",
              opacity: desktopEnter,
              transform: `translateY(${(1 - desktopEnter) * 28}px) scale(${0.99 + 0.02 * clampedInterpolate(frame, [0, 245], [0, 1])})`,
            }}
          >
            <DeviceFrameDesktop
              width={DESKTOP_W}
              height={DESKTOP_H}
              urlLabel="admin.food360.app/orders"
              variant="light"
            >
              <Img
                src={staticFile("projects/food360/captures/admin-orders-light.png")}
                style={{ width: DESKTOP_W, height: DESKTOP_H, display: "block" }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 182,
                  right: 20,
                  top: 432,
                  height: 52,
                  borderRadius: 10,
                  border: `2px solid ${FOOD360_COLORS.light.accent}`,
                  backgroundColor: "rgba(194, 65, 12, 0.08)",
                  opacity: highlightOpacity,
                }}
              />
              {scrimOpacity > 0.01 ? (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    backgroundColor: `rgba(250, 248, 245, ${scrimOpacity})`,
                  }}
                />
              ) : null}
            </DeviceFrameDesktop>

            <div style={{ position: "absolute", top: -18, right: 16, zIndex: 15 }}>
              <ElasticPill delay={44} exitStart={168} variant="accent" padding="9px 16px">
                <div style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                  <Sparkles size={14} />
                  <span style={{ fontFamily: FONT_FAMILY.sans, fontSize: 14, fontWeight: 700 }}>
                    Nuevo pedido · +$54.00
                  </span>
                </div>
              </ElasticPill>
            </div>
          </div>

          {/* Fila inferior: Smartphone seguimiento + Tarjeta 3D / Estados */}
          <div
            style={{
              position: "relative",
              width: "100%",
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 18px",
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                opacity: phoneEnter,
                transform: `translateX(${phoneX}px) rotateY(${phoneRotY}deg)`,
              }}
            >
              <DeviceFramePhone width={PHONE_W} height={PHONE_H} variant="light">
                <Img
                  src={staticFile("projects/food360/captures/client-order-tracking.png")}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "top center",
                  }}
                />
              </DeviceFramePhone>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: 24,
                maxWidth: 580,
              }}
            >
              {floatingDetailCard}
              {statusPill}
            </div>
          </div>
        </div>
      ) : (
        /* === LAYOUT HORIZONTAL 16:9 === */
        <>
          <div
            style={{
              position: "absolute",
              top: SAFE_AREA.y - 20,
              left: SAFE_AREA.x,
              right: SAFE_AREA.x,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              zIndex: 20,
            }}
          >
            <KineticHeadline
              kicker="Pedidos en Vivo"
              title="Cada pedido sincronizado al instante."
              caption="El cliente sigue su orden mientras tu equipo la gestiona."
              theme="light"
              titleSize={52}
              maxWidth={980}
              startDelay={4}
            />

            <div style={{ opacity: editorialSpring(frame, fps, 14), marginBottom: 8 }}>
              <LiveBadge label="Sincronización en tiempo real" tone="accent" theme="light" />
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 230,
              bottom: 84,
              perspective: 1800,
              transform: `translate(${cameraPanX}px, ${cameraPanY}px) scale(${cameraScale})`,
              transformOrigin: "64% 66%",
            }}
          >
            {/* Plano de fondo: Panel Admin Órdenes (sin blur pesado → cero lag) */}
            <div
              style={{
                position: "absolute",
                right: SAFE_AREA.x,
                top: 12,
                opacity: desktopEnter,
                transform: `translateX(${desktopX}px) rotateY(${desktopRotY}deg)`,
              }}
            >
              <DeviceFrameDesktop
                width={DESKTOP_W}
                height={DESKTOP_H}
                urlLabel="admin.food360.app/orders"
                variant="light"
              >
                <Img
                  src={staticFile("projects/food360/captures/admin-orders-light.png")}
                  style={{ width: DESKTOP_W, height: DESKTOP_H, display: "block" }}
                />

                {/* Fila F360-004821 con barrido shimmer */}
                <div
                  style={{
                    position: "absolute",
                    left: 210,
                    right: 24,
                    top: 496,
                    height: 58,
                    borderRadius: 12,
                    border: `2px solid ${FOOD360_COLORS.light.accent}`,
                    backgroundColor: "rgba(194, 65, 12, 0.075)",
                    boxShadow: "0 0 0 4px rgba(194, 65, 12, 0.11)",
                    opacity: highlightOpacity,
                    overflow: "hidden",
                    pointerEvents: "none",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      bottom: 0,
                      left: rowShimmerX,
                      width: 110,
                      background:
                        "linear-gradient(90deg, rgba(234,88,12,0) 0%, rgba(234,88,12,0.28) 50%, rgba(234,88,12,0) 100%)",
                    }}
                  />
                </div>

                {/* Scrim suave de profundidad cuando flota la tarjeta 3D */}
                {scrimOpacity > 0.01 ? (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      backgroundColor: `rgba(250, 248, 245, ${scrimOpacity})`,
                      pointerEvents: "none",
                    }}
                  />
                ) : null}
              </DeviceFrameDesktop>

              {/* Micro-badge pop de pedido nuevo entrando al panel */}
              <div style={{ position: "absolute", top: -20, right: 20, zIndex: 16 }}>
                <ElasticPill delay={46} exitStart={172} variant="accent" padding="9px 17px">
                  <div style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                    <Sparkles size={14} />
                    <span
                      style={{
                        fontFamily: FONT_FAMILY.sans,
                        fontSize: 14,
                        fontWeight: 700,
                      }}
                    >
                      Nuevo pedido · +$54.00
                    </span>
                  </div>
                </ElasticPill>
              </div>
            </div>

            {/* Conector Bézier SVG con doble pulso continuo */}
            <svg
              width="1920"
              height="740"
              viewBox="0 0 1920 740"
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                zIndex: 8,
              }}
            >
              <path
                d="M 410 500 Q 540 445 675 512"
                fill="none"
                stroke={FOOD360_COLORS.light.accent}
                strokeWidth="2.6"
                strokeDasharray="6 6"
                strokeDashoffset={(1 - syncPathProgress) * 320}
                opacity={0.85 * syncPathProgress}
              />
              {frame >= 34 ? (
                <>
                  <circle cx={d1.x} cy={d1.y} r={11} fill={FOOD360_COLORS.light.accent} opacity={0.22 * syncPathProgress} />
                  <circle cx={d1.x} cy={d1.y} r={5.4} fill={FOOD360_COLORS.light.accent} opacity={syncPathProgress} />
                </>
              ) : null}
              {frame >= 58 ? (
                <>
                  <circle cx={d2.x} cy={d2.y} r={9} fill="#FF8A00" opacity={0.2 * syncPathProgress} />
                  <circle cx={d2.x} cy={d2.y} r={4.4} fill="#FF8A00" opacity={syncPathProgress} />
                </>
              ) : null}
            </svg>

            {/* Primer plano: Smartphone seguimiento */}
            <div
              style={{
                position: "absolute",
                left: SAFE_AREA.x + 18,
                top: 48,
                zIndex: 12,
                opacity: phoneEnter,
                transform: `translateX(${phoneX}px) rotateY(${phoneRotY}deg)`,
              }}
            >
              <DeviceFramePhone width={PHONE_W} height={PHONE_H} variant="light">
                <Img
                  src={staticFile("projects/food360/captures/client-order-tracking.png")}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "top center",
                  }}
                />
              </DeviceFramePhone>
            </div>

            {/* Tarjeta glass 3D curva */}
            <div style={{ position: "absolute", left: 544, top: 306, zIndex: 18 }}>
              {floatingDetailCard}
            </div>

            {/* Píldora de estados */}
            <div style={{ position: "absolute", left: 446, bottom: 36, zIndex: 18 }}>
              {statusPill}
            </div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
