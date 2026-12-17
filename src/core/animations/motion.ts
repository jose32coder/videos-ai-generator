import { Easing, interpolate, spring } from "remotion";

/** Curva editorial estándar (suave, desaceleración natural, cero rebote artificial) */
export const EDITORIAL_EASE = Easing.bezier(0.16, 1, 0.3, 1);

/** Curva simétrica para paneos lentos de cámara y transiciones espaciales */
export const SMOOTH_IN_OUT = Easing.bezier(0.45, 0, 0.55, 1);

/** Curva cinematográfica de impulso controlado para revelados y zoom focal */
export const CINEMA_EASE = Easing.bezier(0.22, 1, 0.36, 1);

export const SPRING_EDITORIAL = {
  damping: 200,
  stiffness: 140,
  mass: 0.9,
} as const;

export const SPRING_GENTLE = {
  damping: 180,
  stiffness: 95,
  mass: 1.0,
} as const;

export const SPRING_SNAPPY = {
  damping: 165,
  stiffness: 190,
  mass: 0.8,
} as const;

export function clampedInterpolate(
  frame: number,
  inputRange: readonly [number, number],
  outputRange: readonly [number, number],
  easing: (t: number) => number = EDITORIAL_EASE,
): number {
  return interpolate(
    frame,
    [inputRange[0], inputRange[1]],
    [outputRange[0], outputRange[1]],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing,
    },
  );
}

/**
 * Interpolación multipunto determinista para trayectorias de cámara virtual
 * (escala, paneo X/Y, rotación 3D) sin saltos entre segmentos.
 */
export function multiKeyframe(
  frame: number,
  frames: readonly number[],
  values: readonly number[],
  easing: (t: number) => number = SMOOTH_IN_OUT,
): number {
  return interpolate(frame, [...frames], [...values], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
}

export function editorialSpring(
  frame: number,
  fps: number,
  delay = 0,
  config: { damping: number; stiffness: number; mass: number } = SPRING_EDITORIAL,
): number {
  return spring({
    frame: Math.max(0, frame - delay),
    fps,
    config,
  });
}

/** Pulso determinista suave (0 → 1 → 0) para indicadores "En vivo" sin CSS keyframes */
export function deterministicPulse(frame: number, periodFrames = 45): number {
  const phase = ((frame % periodFrames) / periodFrames) * Math.PI * 2;
  return 0.5 + 0.5 * Math.sin(phase - Math.PI / 2);
}

/** Flotación orgánica sutil en píxeles (determinista, sinusoidal) */
export function gentleFloat(
  frame: number,
  amplitude = 6,
  periodFrames = 120,
  phaseOffset = 0,
): number {
  const angle = (frame / periodFrames) * Math.PI * 2 + phaseOffset;
  return Math.sin(angle) * amplitude;
}

/** Onda de toque táctil determinista (0 → 1) para micro-interacciones UI */
export function tapRipple(
  frame: number,
  triggerFrame: number,
  durationFrames = 26,
): { active: boolean; progress: number; scale: number; opacity: number } {
  if (frame < triggerFrame || frame > triggerFrame + durationFrames) {
    return { active: false, progress: 0, scale: 0.6, opacity: 0 };
  }
  const progress = clampedInterpolate(
    frame,
    [triggerFrame, triggerFrame + durationFrames],
    [0, 1],
    CINEMA_EASE,
  );
  return {
    active: true,
    progress,
    scale: 0.65 + progress * 1.45,
    opacity: (1 - progress) * 0.85,
  };
}
