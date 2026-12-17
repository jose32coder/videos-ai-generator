import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CheckCircle2, Flame, QrCode, Sparkles } from "lucide-react";
import {
  CINEMA_EASE,
  clampedInterpolate,
  editorialSpring,
  multiKeyframe,
  SMOOTH_IN_OUT,
  tapRipple,
} from "../../../core/animations/motion";
import { DeviceFrameDesktop } from "../../../core/components/DeviceFrameDesktop";
import { ElasticPill } from "../../../core/components/ElasticPill";
import { KineticHeadline } from "../../../core/components/KineticTypography";
import { LiveBadge } from "../../../core/components/LiveBadge";
import { useVideoFormat } from "../../../core/formats";
import { FOOD360_COLORS, FONT_FAMILY, SAFE_AREA } from "../styles/theme";

/**
 * Escena 4 — Operación en Cocina (KDS) y Mesas QR v4 (300 frames / 10.00s → 00:25.67–00:35.17 neto).
 * Adaptada nativamente a 16:9 y 9:16 con coordenadas relativas (%) exactas al píxel:
 * - Callouts elásticos en vivo por cada columna KDS (Pendientes → En fuego → Listo).
 * - Tap ripple sobre Mesa #4 antes de abrir el modal QR.
 * - Visor de esquinas luminosas + barrido óptico + doble confirmación verde al cierre.
 */
export const Scene04KdsTables: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const format = useVideoFormat();
  const isPortrait = format.orientation === "portrait";

  const isTablesPhase = frame >= 150;
  const isQrVerified = frame >= 252;

  const stageEnter = editorialSpring(frame, fps, 4, {
    damping: 185,
    stiffness: 122,
    mass: 0.96,
  });
  const stageEnterY = clampedInterpolate(stageEnter, [0, 1], [36, 0], (t) => t);
  const stageEnterRotX = clampedInterpolate(stageEnter, [0, 1], [5.5, 0], (t) => t);

  // FASE A: KDS columna a columna (f0–f152)
  const kdsScale = multiKeyframe(
    frame,
    [0, 26, 70, 114, 148],
    [1.0, 1.032, 1.036, 1.032, 1.0],
    SMOOTH_IN_OUT,
  );
  const kdsPanX = multiKeyframe(
    frame,
    [0, 30, 76, 122, 148],
    [0, 14, 0, -14, 0],
    SMOOTH_IN_OUT,
  );

  const col1Focus =
    clampedInterpolate(frame, [12, 22], [0, 1]) *
    clampedInterpolate(frame, [50, 62], [1, 0]);
  const col2Focus =
    clampedInterpolate(frame, [56, 68], [0, 1]) *
    clampedInterpolate(frame, [98, 110], [1, 0]);
  const col3Focus =
    clampedInterpolate(frame, [104, 116], [0, 1]) *
    clampedInterpolate(frame, [138, 150], [1, 0]);

  const kdsActiveLabel =
    frame < 56
      ? "1. Nuevas comandas · Pendientes"
      : frame < 104
        ? "2. En preparación · #A48210 Mesa 4"
        : "3. Listos para entregar";

  // Transición espacial 3D KDS → Mesas (f142–f170)
  const kdsExitOpacity = clampedInterpolate(frame, [142, 164], [1, 0], CINEMA_EASE);
  const kdsExitX = clampedInterpolate(frame, [142, 166], [0, -90], CINEMA_EASE);
  const kdsExitRotY = clampedInterpolate(frame, [142, 166], [0, -12], CINEMA_EASE);

  const tablesEnterOpacity = clampedInterpolate(frame, [146, 168], [0, 1], CINEMA_EASE);
  const tablesEnterX = clampedInterpolate(frame, [146, 172], [88, 0], CINEMA_EASE);
  const tablesEnterRotY = clampedInterpolate(frame, [146, 172], [10, 0], CINEMA_EASE);

  // FASE B: Foco Mesa #4 + tap ripple + Modal QR (f164–f300)
  const tablesZoom = multiKeyframe(
    frame,
    [164, 188, 212, 238],
    [1.0, 1.075, 1.075, 1.0],
    SMOOTH_IN_OUT,
  );
  const tablesPanX = multiKeyframe(
    frame,
    [164, 188, 212, 238],
    [0, -32, -32, 0],
    SMOOTH_IN_OUT,
  );
  const tablesPanY = multiKeyframe(
    frame,
    [164, 188, 212, 238],
    [0, 16, 16, 0],
    SMOOTH_IN_OUT,
  );
  const mesa4Highlight =
    clampedInterpolate(frame, [172, 186], [0, 1]) *
    clampedInterpolate(frame, [206, 218], [1, 0]);
  const mesa4Tap = tapRipple(frame, 190, 22);

  const qrModalSpring = editorialSpring(frame, fps, 208, {
    damping: 170,
    stiffness: 142,
    mass: 0.9,
  });
  const qrModalScale = clampedInterpolate(qrModalSpring, [0, 1], [0.9, 1.0], (t) => t);
  const qrModalY = clampedInterpolate(qrModalSpring, [0, 1], [24, 0], (t) => t);

  // Escaneo óptico sobre el código QR (en porcentajes exactos del frame 1440×900)
  const scanActive = frame >= 228 && frame <= 274;
  const scanTopPct = clampedInterpolate(frame, [228, 272], [29, 59], SMOOTH_IN_OUT);
  const scanOpacity =
    clampedInterpolate(frame, [228, 236], [0, 1]) *
    clampedInterpolate(frame, [262, 274], [1, 0]);

  const captionAOpacity = clampedInterpolate(frame, [138, 154], [1, 0]);
  const captionBOpacity = clampedInterpolate(frame, [152, 168], [0, 1]);

  const DESKTOP_W = isPortrait ? 952 : 1168;
  const DESKTOP_H = isPortrait ? 595 : 730;

  const monitorStage = (
    <div
      style={{
        position: "relative",
        width: DESKTOP_W,
        height: DESKTOP_H + 36,
        transformStyle: "preserve-3d",
      }}
    >
      {/* FASE A: Monitor KDS real */}
      {kdsExitOpacity > 0.01 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: kdsExitOpacity,
            transform: `translateX(${kdsExitX}px) rotateY(${kdsExitRotY}deg) rotateX(${stageEnterRotX}deg)`,
          }}
        >
          <DeviceFrameDesktop
            width={DESKTOP_W}
            height={DESKTOP_H}
            urlLabel="admin.food360.app/kds"
            variant="dark"
          >
            <div
              style={{
                position: "relative",
                width: DESKTOP_W,
                height: DESKTOP_H,
                transform: `translateX(${kdsPanX}px) scale(${kdsScale})`,
                transformOrigin: "center center",
              }}
            >
              <Img
                src={staticFile("projects/food360/captures/admin-kds-dark.png")}
                style={{ width: DESKTOP_W, height: DESKTOP_H, display: "block" }}
              />

              {/* Columna 1: Pendientes (%) */}
              {col1Focus > 0.01 ? (
                <div
                  style={{
                    position: "absolute",
                    left: "0.95%",
                    top: "13.4%",
                    width: "32.0%",
                    height: "84.4%",
                    borderRadius: 14,
                    border: "2px solid rgba(234, 88, 12, 0.9)",
                    boxShadow: "0 0 30px rgba(234, 88, 12, 0.28), inset 0 0 24px rgba(234, 88, 12, 0.08)",
                    opacity: col1Focus,
                    pointerEvents: "none",
                  }}
                />
              ) : null}

              {/* Columna 2: En preparación (%) */}
              {col2Focus > 0.01 ? (
                <div
                  style={{
                    position: "absolute",
                    left: "33.9%",
                    top: "13.4%",
                    width: "32.1%",
                    height: "84.4%",
                    borderRadius: 14,
                    border: "2px solid rgba(255, 138, 0, 0.95)",
                    boxShadow: "0 0 34px rgba(255, 138, 0, 0.30), inset 0 0 24px rgba(255, 138, 0, 0.08)",
                    opacity: col2Focus,
                    pointerEvents: "none",
                  }}
                />
              ) : null}

              {/* Columna 3: Listos para servir (%) */}
              {col3Focus > 0.01 ? (
                <div
                  style={{
                    position: "absolute",
                    left: "66.9%",
                    top: "13.4%",
                    width: "32.2%",
                    height: "84.4%",
                    borderRadius: 14,
                    border: "2px solid rgba(34, 197, 94, 0.9)",
                    boxShadow: "0 0 30px rgba(34, 197, 94, 0.28), inset 0 0 24px rgba(34, 197, 94, 0.08)",
                    opacity: col3Focus,
                    pointerEvents: "none",
                  }}
                />
              ) : null}
            </div>
          </DeviceFrameDesktop>

          {/* Callouts elásticos en vivo por columna KDS */}
          <div style={{ position: "absolute", left: "4%", bottom: isPortrait ? -70 : 28, zIndex: 24 }}>
            <ElasticPill delay={16} exitStart={52} variant="dark" padding="10px 18px">
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <Sparkles size={15} color="#FF8A00" />
                <span style={{ fontFamily: FONT_FAMILY.sans, fontSize: 14.5, fontWeight: 700 }}>
                  Nuevas comandas · Orden prioritario
                </span>
              </div>
            </ElasticPill>
          </div>
          <div style={{ position: "absolute", left: "34%", bottom: isPortrait ? -70 : 28, zIndex: 24 }}>
            <ElasticPill delay={60} exitStart={100} variant="accent" padding="10px 18px">
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <Flame size={15} />
                <span style={{ fontFamily: FONT_FAMILY.sans, fontSize: 14.5, fontWeight: 700 }}>
                  En preparación · #A48210 Mesa 4
                </span>
              </div>
            </ElasticPill>
          </div>
          <div style={{ position: "absolute", right: "4%", bottom: isPortrait ? -70 : 28, zIndex: 24 }}>
            <ElasticPill delay={108} exitStart={142} variant="success" padding="10px 18px">
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <CheckCircle2 size={15} />
                <span style={{ fontFamily: FONT_FAMILY.sans, fontSize: 14.5, fontWeight: 700 }}>
                  ¡Listo para servir en salón!
                </span>
              </div>
            </ElasticPill>
          </div>
        </div>
      ) : null}

      {/* FASE B: Monitor Mesas & QR real */}
      {tablesEnterOpacity > 0.01 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: tablesEnterOpacity,
            transform: `translateX(${tablesEnterX}px) rotateY(${tablesEnterRotY}deg)`,
          }}
        >
          <DeviceFrameDesktop
            width={DESKTOP_W}
            height={DESKTOP_H}
            urlLabel="admin.food360.app/tables"
            variant="dark"
          >
            <div
              style={{
                position: "relative",
                width: DESKTOP_W,
                height: DESKTOP_H,
                transform: `translate(${tablesPanX}px, ${tablesPanY}px) scale(${tablesZoom})`,
                transformOrigin: "center center",
              }}
            >
              <Img
                src={staticFile("projects/food360/captures/admin-tables-dark.png")}
                style={{ width: DESKTOP_W, height: DESKTOP_H, display: "block" }}
              />

              {/* Resaltado Mesa #4 (%) */}
              {mesa4Highlight > 0.01 ? (
                <div
                  style={{
                    position: "absolute",
                    left: "79.8%",
                    top: "21.6%",
                    width: "18.3%",
                    height: "25.2%",
                    borderRadius: 14,
                    border: "2px solid #EA580C",
                    boxShadow: "0 0 30px rgba(234, 88, 12, 0.42)",
                    opacity: mesa4Highlight,
                    pointerEvents: "none",
                  }}
                />
              ) : null}

              {/* Tap ripple sobre Mesa #4 justo antes de abrir el QR */}
              {mesa4Tap.active ? (
                <div
                  style={{
                    position: "absolute",
                    left: "88.5%",
                    top: "34%",
                    width: 64,
                    height: 64,
                    borderRadius: "50%",
                    border: "2.5px solid #FF8A00",
                    backgroundColor: "rgba(234, 88, 12, 0.25)",
                    transform: `translate(-50%, -50%) scale(${mesa4Tap.scale})`,
                    opacity: mesa4Tap.opacity,
                    pointerEvents: "none",
                  }}
                />
              ) : null}
            </div>

            {frame >= 206 ? (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  opacity: qrModalSpring,
                  transform: `translateY(${qrModalY}px) scale(${qrModalScale})`,
                }}
              >
                <Img
                  src={staticFile("projects/food360/captures/admin-table-qr-modal.png")}
                  style={{ width: DESKTOP_W, height: DESKTOP_H, display: "block" }}
                />

                {/* Marco óptico + barrido láser exacto sobre el código QR (%) */}
                {scanActive ? (
                  <>
                    <div
                      style={{
                        position: "absolute",
                        left: "39.6%",
                        top: "28.2%",
                        width: "20.8%",
                        height: "31.5%",
                        borderRadius: 12,
                        border: "2px solid rgba(255, 138, 0, 0.65)",
                        boxShadow: "0 0 28px rgba(234, 88, 12, 0.35)",
                        opacity: scanOpacity * 0.85,
                        pointerEvents: "none",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        left: "40.0%",
                        width: "20.0%",
                        top: `${scanTopPct}%`,
                        height: 3.5,
                        borderRadius: 999,
                        background:
                          "linear-gradient(90deg, rgba(234,88,12,0) 0%, #EA580C 20%, #FF8A00 50%, #EA580C 80%, rgba(234,88,12,0) 100%)",
                        boxShadow: "0 0 20px 4px rgba(234, 88, 12, 0.72)",
                        opacity: scanOpacity,
                        pointerEvents: "none",
                      }}
                    />
                  </>
                ) : null}
              </div>
            ) : null}
          </DeviceFrameDesktop>
        </div>
      ) : null}

      {/* Doble burbuja elástica al verificar QR */}
      <div
        style={{
          position: "absolute",
          right: isPortrait ? 12 : -52,
          bottom: isPortrait ? -78 : 66,
          zIndex: 25,
        }}
      >
        <ElasticPill delay={252} variant="success" padding="12px 20px">
          <div style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
            <QrCode size={16} />
            <span style={{ fontFamily: FONT_FAMILY.sans, fontSize: 15, fontWeight: 700 }}>
              Auto-pedido activo · Mesa #4
            </span>
          </div>
        </ElasticPill>
      </div>
      <div
        style={{
          position: "absolute",
          left: isPortrait ? 12 : -44,
          bottom: isPortrait ? -78 : 66,
          zIndex: 25,
        }}
      >
        <ElasticPill delay={272} variant="dark" padding="11px 18px">
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <CheckCircle2 size={15} color="#22C55E" />
            <span style={{ fontFamily: FONT_FAMILY.sans, fontSize: 14.5, fontWeight: 600 }}>
              Sesión QR vinculada en vivo
            </span>
          </div>
        </ElasticPill>
      </div>
    </div>
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: FOOD360_COLORS.dark.bg,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 60%, rgba(234, 88, 12, 0.16) 0%, rgba(234, 88, 12, 0.03) 40%, rgba(10, 10, 10, 0) 72%)",
        }}
      />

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
            gap: 26,
          }}
        >
          <KineticHeadline
            kicker="Cocina y Salón"
            title="Cocina organizada. Mesas bajo control."
            theme="dark"
            align="center"
            titleSize={48}
            maxWidth={900}
            startDelay={4}
          />

          <LiveBadge
            label={
              isQrVerified
                ? "QR verificado · Mesa #4"
                : isTablesPhase
                  ? "Mesas activas · QR por mesa"
                  : kdsActiveLabel
            }
            tone={isQrVerified || (!isTablesPhase && frame >= 104) ? "success" : "accent"}
            theme="dark"
            icon={
              isQrVerified ? (
                <CheckCircle2 size={16} />
              ) : isTablesPhase ? (
                <QrCode size={16} />
              ) : (
                <Flame size={16} />
              )
            }
          />

          <div
            style={{
              marginTop: 56,
              perspective: 1800,
              opacity: stageEnter,
              transform: `translateY(${stageEnterY}px)`,
            }}
          >
            {monitorStage}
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
                kicker="Cocina y Salón"
                title="Cocina organizada. Mesas bajo control."
                theme="dark"
                titleSize={50}
                maxWidth={1120}
                startDelay={4}
              />
              <div style={{ position: "relative", height: 32, marginTop: 8 }}>
                <p
                  style={{
                    position: "absolute",
                    inset: 0,
                    margin: 0,
                    fontFamily: FONT_FAMILY.sans,
                    fontSize: 21,
                    color: FOOD360_COLORS.dark.textMuted,
                    opacity: captionAOpacity * editorialSpring(frame, fps, 12),
                  }}
                >
                  Pantalla KDS en vivo: pendientes, en preparación y listos para servir.
                </p>
                <p
                  style={{
                    position: "absolute",
                    inset: 0,
                    margin: 0,
                    fontFamily: FONT_FAMILY.sans,
                    fontSize: 21,
                    color: FOOD360_COLORS.dark.textMuted,
                    opacity: captionBOpacity,
                  }}
                >
                  Códigos QR por mesa con sesiones activas en tiempo real.
                </p>
              </div>
            </div>

            <div style={{ marginBottom: 6 }}>
              <LiveBadge
                label={
                  isQrVerified
                    ? "QR verificado · Mesa #4"
                    : isTablesPhase
                      ? "Mesas activas · QR por mesa"
                      : kdsActiveLabel
                }
                tone={isQrVerified || (!isTablesPhase && frame >= 104) ? "success" : "accent"}
                theme="dark"
                icon={
                  isQrVerified ? (
                    <CheckCircle2 size={16} />
                  ) : isTablesPhase ? (
                    <QrCode size={16} />
                  ) : (
                    <Flame size={16} />
                  )
                }
              />
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 214,
              display: "flex",
              justifyContent: "center",
              perspective: 1800,
              opacity: stageEnter,
              transform: `translateY(${stageEnterY}px)`,
            }}
          >
            {monitorStage}
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
