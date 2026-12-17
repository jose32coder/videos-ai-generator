import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ArrowUpRight, BellRing, CheckCircle2, TrendingUp } from "lucide-react";
import {
  CINEMA_EASE,
  clampedInterpolate,
  editorialSpring,
  multiKeyframe,
  SMOOTH_IN_OUT,
} from "../../../core/animations/motion";
import { DeviceFrameDesktop } from "../../../core/components/DeviceFrameDesktop";
import { ElasticPill } from "../../../core/components/ElasticPill";
import { KineticHeadline } from "../../../core/components/KineticTypography";
import { LiveBadge } from "../../../core/components/LiveBadge";
import { useVideoFormat } from "../../../core/formats";
import { FOOD360_COLORS, FONT_FAMILY, SAFE_AREA } from "../styles/theme";

/**
 * Escena 5 — Dashboard, Ventas y Notificaciones v4 (355 frames / 11.83s → 00:35.17–00:46.50 neto).
 * Adaptada nativamente a 16:9 y 9:16 con estimulación visual continua:
 * - Acto A: Contador numérico animado ($0 → $1,842.50) + sparkline SVG dibujándose en vivo.
 * - Acto B: Máscara ascendente a Ventas + callout elástico sobre pico semanal 16 Dic (+15.9%).
 * - Acto C: Split 3D a Notificaciones + cascada de 2 toasts Sonner en vivo + SFX sutil.
 */
export const Scene05Analytics: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const format = useVideoFormat();
  const isPortrait = format.orientation === "portrait";

  const isNotifPhase = frame >= 228;
  const isSalesPhase = frame >= 126 && frame < 228;

  const stageEnter = editorialSpring(frame, fps, 4, {
    damping: 185,
    stiffness: 122,
    mass: 0.96,
  });
  const stageY = clampedInterpolate(stageEnter, [0, 1], [32, 0], (t) => t);

  // ACTO A: Cámara + contador numérico animado + sparkline dibujándose
  const dashZoom = multiKeyframe(
    frame,
    [0, 28, 72, 118],
    [1.0, 1.06, 1.05, 1.0],
    SMOOTH_IN_OUT,
  );
  const dashPanY = multiKeyframe(
    frame,
    [0, 28, 72, 118],
    [0, 22, -18, 0],
    SMOOTH_IN_OUT,
  );
  const kpiRollProgress = clampedInterpolate(frame, [28, 66], [0, 1], CINEMA_EASE);
  const animatedSales = (1842.5 * kpiRollProgress).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const animatedTicket = (40.05 * kpiRollProgress).toFixed(2);
  const sparklineProgress = clampedInterpolate(frame, [42, 88], [0, 1], CINEMA_EASE);

  // ACTO B: Máscara ascendente a Ventas + empuje dinámico
  const salesMaskTop = clampedInterpolate(frame, [118, 144], [100, 0], CINEMA_EASE);
  const salesVisible = frame >= 116;
  const salesZoom = multiKeyframe(frame, [130, 185, 220], [1.0, 1.04, 1.0], SMOOTH_IN_OUT);
  const salesFocusOpacity =
    clampedInterpolate(frame, [150, 166], [0, 1]) *
    clampedInterpolate(frame, [206, 220], [1, 0]);

  // ACTO C: Split espacial 3D hacia Notificaciones
  const mainFrameX = isPortrait
    ? 0
    : clampedInterpolate(frame, [216, 246], [0, -320], CINEMA_EASE);
  const mainFrameY = isPortrait
    ? clampedInterpolate(frame, [216, 246], [0, -64], CINEMA_EASE)
    : 0;
  const mainFrameScale = clampedInterpolate(
    frame,
    [216, 246],
    [1.0, isPortrait ? 0.86 : 0.72],
    CINEMA_EASE,
  );
  const mainFrameRotY = isPortrait
    ? 0
    : clampedInterpolate(frame, [216, 246], [0, 11], CINEMA_EASE);
  const mainFrameOpacity = clampedInterpolate(
    frame,
    [216, 246],
    [1, isPortrait ? 0.55 : 0.78],
    CINEMA_EASE,
  );

  const notifFrameEnter = editorialSpring(frame, fps, 222, {
    damping: 175,
    stiffness: 128,
    mass: 0.92,
  });
  const notifFrameX = isPortrait
    ? 0
    : clampedInterpolate(notifFrameEnter, [0, 1], [120, 0], (t) => t);
  const notifFrameY = isPortrait
    ? clampedInterpolate(notifFrameEnter, [0, 1], [140, 0], (t) => t)
    : 0;
  const notifFrameRotY = isPortrait
    ? 0
    : clampedInterpolate(notifFrameEnter, [0, 1], [-10, -2.5], (t) => t);

  const captionText = isNotifPhase
    ? "Notificaciones en tiempo real para mantenerte al tanto de tu restaurante."
    : isSalesPhase
      ? "Analítica de ventas por período, ticket promedio y productos destacados."
      : "Dashboard claro con ventas de hoy, ticket promedio y ocupación.";

  const DESKTOP_W = isPortrait ? 952 : 1168;
  const DESKTOP_H = isPortrait ? 595 : 730;
  const NOTIF_W = isPortrait ? 892 : 864;
  const NOTIF_H = isPortrait ? 558 : 540;

  const kpiAnimatedCard = (
    <ElasticPill
      delay={24}
      exitStart={106}
      variant="light"
      borderRadius={18}
      padding="16px 20px"
      style={{
        width: isPortrait ? 330 : 254,
        flexDirection: "column",
        alignItems: "stretch",
        border: `1.5px solid ${FOOD360_COLORS.light.border}`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 4,
        }}
      >
        <span
          style={{
            fontFamily: FONT_FAMILY.sans,
            fontSize: 12.5,
            fontWeight: 600,
            color: FOOD360_COLORS.light.textMuted,
          }}
        >
          Ventas de hoy
        </span>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 2,
            padding: "2px 8px",
            borderRadius: 999,
            backgroundColor: FOOD360_COLORS.light.successSoft,
            color: FOOD360_COLORS.light.success,
            fontFamily: FONT_FAMILY.sans,
            fontSize: 11.5,
            fontWeight: 700,
          }}
        >
          <ArrowUpRight size={12} /> +15.9%
        </span>
      </div>
      <p
        style={{
          margin: 0,
          fontFamily: FONT_FAMILY.sans,
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: "-0.02em",
          color: FOOD360_COLORS.light.textPrimary,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        ${animatedSales}
      </p>
      <p
        style={{
          margin: "3px 0 10px 0",
          fontFamily: FONT_FAMILY.sans,
          fontSize: 12.5,
          color: FOOD360_COLORS.light.textMuted,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        Ticket promedio: ${animatedTicket}
      </p>

      {/* Mini sparkline SVG animado en vivo */}
      <svg width="100%" height="34" viewBox="0 0 210 34" style={{ display: "block" }}>
        <path
          d="M 4 28 Q 34 26, 52 21 T 106 16 T 156 12 T 206 4"
          fill="none"
          stroke={FOOD360_COLORS.light.accent}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeDasharray="240"
          strokeDashoffset={(1 - sparklineProgress) * 240}
        />
        {sparklineProgress > 0.92 ? (
          <circle cx="206" cy="4" r="4" fill={FOOD360_COLORS.light.accent} />
        ) : null}
      </svg>
    </ElasticPill>
  );

  const notificationsStage = (
    <div style={{ position: "relative" }}>
      <DeviceFrameDesktop
        width={NOTIF_W}
        height={NOTIF_H}
        urlLabel="admin.food360.app/notifications"
        variant="light"
      >
        <Img
          src={staticFile("projects/food360/captures/admin-notifications-light.png")}
          style={{ width: NOTIF_W, height: NOTIF_H, display: "block" }}
        />
      </DeviceFrameDesktop>

      {/* Toast 1: Nuevo pedido Mesa #4 */}
      <div
        style={{
          position: "absolute",
          top: isPortrait ? -34 : -28,
          right: isPortrait ? 12 : -18,
          zIndex: 25,
        }}
      >
        <ElasticPill
          delay={248}
          exitStart={338}
          exitDuration={16}
          variant="light"
          borderRadius={18}
          padding="15px 18px"
          style={{
            width: isPortrait ? 420 : 396,
            alignItems: "flex-start",
            gap: 14,
            border: `1.5px solid ${FOOD360_COLORS.light.accentBorder}`,
          }}
        >
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 11,
              backgroundColor: FOOD360_COLORS.light.accentSoft,
              color: FOOD360_COLORS.light.accent,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <BellRing size={18} />
          </div>
          <div style={{ flex: 1 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 3,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_FAMILY.sans,
                  fontSize: 15,
                  fontWeight: 700,
                  color: FOOD360_COLORS.light.textPrimary,
                }}
              >
                Nuevo pedido · Mesa #4
              </span>
              <span
                style={{
                  fontFamily: FONT_FAMILY.sans,
                  fontSize: 12,
                  fontWeight: 600,
                  color: FOOD360_COLORS.light.accent,
                }}
              >
                Ahora
              </span>
            </div>
            <p
              style={{
                margin: 0,
                fontFamily: FONT_FAMILY.sans,
                fontSize: 13.5,
                lineHeight: 1.38,
                color: FOOD360_COLORS.light.textMuted,
              }}
            >
              Sofía Morales · F360-004821 · $54.00 enviado a cocina KDS.
            </p>
          </div>
        </ElasticPill>
      </div>

      {/* Toast 2 en cascada: Cocina KDS Listo (mantiene estimulación hasta el cierre) */}
      <div
        style={{
          position: "absolute",
          top: isPortrait ? 78 : 82,
          right: isPortrait ? 12 : -18,
          zIndex: 24,
        }}
      >
        <ElasticPill
          delay={292}
          exitStart={340}
          exitDuration={15}
          variant="light"
          borderRadius={16}
          padding="13px 18px"
          style={{
            width: isPortrait ? 390 : 372,
            alignItems: "center",
            gap: 12,
            border: "1.5px solid rgba(22, 163, 74, 0.32)",
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              backgroundColor: FOOD360_COLORS.light.successSoft,
              color: FOOD360_COLORS.light.success,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <CheckCircle2 size={17} />
          </div>
          <div style={{ flex: 1 }}>
            <span
              style={{
                display: "block",
                fontFamily: FONT_FAMILY.sans,
                fontSize: 14,
                fontWeight: 700,
                color: FOOD360_COLORS.light.textPrimary,
              }}
            >
              Cocina KDS · #A48210 Listo
            </span>
            <span
              style={{
                fontFamily: FONT_FAMILY.sans,
                fontSize: 12.5,
                color: FOOD360_COLORS.light.textMuted,
              }}
            >
              Mesa #4 · Listo para servir en salón
            </span>
          </div>
        </ElasticPill>
      </div>
    </div>
  );

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 85%, ${FOOD360_COLORS.light.bgWarm} 0%, ${FOOD360_COLORS.light.bg} 66%)`,
        overflow: "hidden",
      }}
    >
      <Sequence from={250} durationInFrames={60}>
        <Audio
          src={staticFile("projects/food360/audio/kds-sound-notification.mp3")}
          volume={0.14}
        />
      </Sequence>

      {isPortrait ? (
        /* === LAYOUT VERTICAL NATIVO 9:16 === */
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            width: "100%",
            height: "100%",
            padding: `${format.safeArea.top - 16}px 56px ${format.safeArea.bottom}px 56px`,
            boxSizing: "border-box",
            gap: 22,
          }}
        >
          <KineticHeadline
            kicker="Control y Análisis"
            title="Métricas claras para mejores decisiones."
            theme="light"
            align="center"
            titleSize={46}
            maxWidth={900}
            startDelay={4}
          />

          <LiveBadge
            label={
              isNotifPhase
                ? "Centro de Notificaciones"
                : isSalesPhase
                  ? "Rendimiento · Últimos 7 días"
                  : "Dashboard operativo en vivo"
            }
            tone="accent"
            theme="light"
            icon={isNotifPhase ? <BellRing size={16} /> : <TrendingUp size={16} />}
          />

          <div
            style={{
              position: "relative",
              width: "100%",
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              marginTop: 18,
              opacity: stageEnter,
              transform: `translateY(${stageY}px)`,
            }}
          >
            {/* Marco Dashboard → Ventas */}
            <div
              style={{
                position: "relative",
                opacity: mainFrameOpacity,
                transform: `translateY(${mainFrameY}px) scale(${mainFrameScale})`,
              }}
            >
              <DeviceFrameDesktop
                width={DESKTOP_W}
                height={DESKTOP_H}
                urlLabel={frame >= 126 ? "admin.food360.app/sales" : "admin.food360.app"}
                variant="light"
              >
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    transform: `translateY(${dashPanY}px) scale(${dashZoom})`,
                  }}
                >
                  <Img
                    src={staticFile("projects/food360/captures/admin-dashboard-light.png")}
                    style={{ width: DESKTOP_W, height: DESKTOP_H, display: "block" }}
                  />
                </div>

                {salesVisible ? (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      clipPath: `inset(${salesMaskTop}% 0% 0% 0%)`,
                      backgroundColor: "#FFFFFF",
                      transform: `scale(${salesZoom})`,
                    }}
                  >
                    <Img
                      src={staticFile("projects/food360/captures/admin-sales-light.png")}
                      style={{ width: DESKTOP_W, height: DESKTOP_H, display: "block" }}
                    />
                    {salesFocusOpacity > 0.01 ? (
                      <div
                        style={{
                          position: "absolute",
                          right: "2.2%",
                          bottom: "8%",
                          width: "10.6%",
                          height: "26.5%",
                          borderRadius: 12,
                          border: `2px solid ${FOOD360_COLORS.light.accent}`,
                          backgroundColor: "rgba(194, 65, 12, 0.08)",
                          opacity: salesFocusOpacity,
                        }}
                      />
                    ) : null}
                  </div>
                ) : null}
              </DeviceFrameDesktop>

              {/* Callout pico semanal en Acto B */}
              <div style={{ position: "absolute", right: 20, bottom: -66, zIndex: 20 }}>
                <ElasticPill delay={152} exitStart={214} variant="accent" padding="10px 18px">
                  <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <TrendingUp size={15} />
                    <span style={{ fontFamily: FONT_FAMILY.sans, fontSize: 15, fontWeight: 700 }}>
                      Pico semanal · 16 Dic · +15.9%
                    </span>
                  </div>
                </ElasticPill>
              </div>
            </div>

            {/* Tarjeta KPI animada abajo en Acto A */}
            {frame < 120 ? (
              <div style={{ marginTop: 34 }}>{kpiAnimatedCard}</div>
            ) : null}

            {/* Acto C: Notificaciones emergiendo superpuesto desde abajo */}
            {frame >= 218 ? (
              <div
                style={{
                  position: "absolute",
                  bottom: 18,
                  opacity: notifFrameEnter,
                  transform: `translateY(${notifFrameY}px)`,
                  zIndex: 18,
                }}
              >
                {notificationsStage}
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        /* === LAYOUT HORIZONTAL 16:9 === */
        <>
          <div
            style={{
              position: "absolute",
              top: SAFE_AREA.y - 24,
              left: SAFE_AREA.x,
              right: SAFE_AREA.x,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              zIndex: 20,
            }}
          >
            <div>
              <KineticHeadline
                kicker="Control y Análisis"
                title="Métricas claras para mejores decisiones."
                theme="light"
                titleSize={50}
                maxWidth={1120}
                startDelay={4}
              />
              <p
                style={{
                  margin: "8px 0 0 0",
                  fontFamily: FONT_FAMILY.sans,
                  fontSize: 21,
                  color: FOOD360_COLORS.light.textMuted,
                  opacity: editorialSpring(frame, fps, 12),
                }}
              >
                {captionText}
              </p>
            </div>

            <div style={{ marginBottom: 6 }}>
              <LiveBadge
                label={
                  isNotifPhase
                    ? "Centro de Notificaciones"
                    : isSalesPhase
                      ? "Rendimiento · Últimos 7 días"
                      : "Dashboard operativo en vivo"
                }
                tone="accent"
                theme="light"
                icon={isNotifPhase ? <BellRing size={16} /> : <TrendingUp size={16} />}
              />
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 214,
              height: DESKTOP_H + 36,
              display: "flex",
              justifyContent: "center",
              perspective: 1850,
              opacity: stageEnter,
              transform: `translateY(${stageY}px)`,
            }}
          >
            {/* Marco principal: Dashboard → Ventas */}
            <div
              style={{
                position: "relative",
                width: DESKTOP_W,
                height: DESKTOP_H + 36,
                opacity: mainFrameOpacity,
                transform: `translateX(${mainFrameX}px) scale(${mainFrameScale}) rotateY(${mainFrameRotY}deg)`,
                transformStyle: "preserve-3d",
              }}
            >
              <DeviceFrameDesktop
                width={DESKTOP_W}
                height={DESKTOP_H}
                urlLabel={frame >= 126 ? "admin.food360.app/sales" : "admin.food360.app"}
                variant="light"
              >
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    transform: `translateY(${dashPanY}px) scale(${dashZoom})`,
                    transformOrigin: "center center",
                  }}
                >
                  <Img
                    src={staticFile("projects/food360/captures/admin-dashboard-light.png")}
                    style={{ width: DESKTOP_W, height: DESKTOP_H, display: "block" }}
                  />
                </div>

                {salesVisible ? (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      clipPath: `inset(${salesMaskTop}% 0% 0% 0%)`,
                      backgroundColor: "#FFFFFF",
                      transform: `scale(${salesZoom})`,
                    }}
                  >
                    <Img
                      src={staticFile("projects/food360/captures/admin-sales-light.png")}
                      style={{ width: DESKTOP_W, height: DESKTOP_H, display: "block" }}
                    />

                    {salesFocusOpacity > 0.01 ? (
                      <div
                        style={{
                          position: "absolute",
                          right: 26,
                          bottom: 58,
                          width: 124,
                          height: 192,
                          borderRadius: 12,
                          border: `2px solid ${FOOD360_COLORS.light.accent}`,
                          backgroundColor: "rgba(194, 65, 12, 0.07)",
                          boxShadow: "0 0 26px rgba(194, 65, 12, 0.22)",
                          opacity: salesFocusOpacity,
                          pointerEvents: "none",
                        }}
                      />
                    ) : null}
                  </div>
                ) : null}
              </DeviceFrameDesktop>

              {/* Tarjeta KPI animada con rolling numbers + sparkline (Acto A) */}
              <div style={{ position: "absolute", top: 148, left: -278, zIndex: 18 }}>
                {kpiAnimatedCard}
              </div>

              {/* Callout elástico sobre pico semanal 16 Dic (Acto B) */}
              <div style={{ position: "absolute", right: -42, bottom: 268, zIndex: 20 }}>
                <ElasticPill delay={152} exitStart={212} variant="accent" padding="10px 18px">
                  <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <TrendingUp size={15} />
                    <span style={{ fontFamily: FONT_FAMILY.sans, fontSize: 14.5, fontWeight: 700 }}>
                      Pico semanal · 16 Dic · +15.9%
                    </span>
                  </div>
                </ElasticPill>
              </div>
            </div>

            {/* Acto C: Centro de Notificaciones + 2 toasts Sonner en cascada */}
            {frame >= 218 ? (
              <div
                style={{
                  position: "absolute",
                  right: SAFE_AREA.x,
                  top: 76,
                  opacity: notifFrameEnter,
                  transform: `translateX(${notifFrameX}px) rotateY(${notifFrameRotY}deg)`,
                  zIndex: 16,
                }}
              >
                {notificationsStage}
              </div>
            ) : null}
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
