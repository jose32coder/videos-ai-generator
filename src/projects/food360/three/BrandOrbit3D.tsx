import React from "react";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  CINEMA_EASE,
  clampedInterpolate,
  multiKeyframe,
  SMOOTH_IN_OUT,
} from "../../../core/animations/motion";

interface CameraRigProps {
  x: number;
  y: number;
  z: number;
}

const DeterministicCameraRig: React.FC<CameraRigProps> = ({ x, y, z }) => {
  const camera = useThree((state) => state.camera);
  camera.position.set(x, y, z);
  camera.lookAt(0, 0, 0);
  return null;
};

interface BrandOrbit3DProps {
  mode?: "intro" | "outro";
  /** Frame local opcional para reutilizar el halo 3D en el cierre de Escena 6 */
  localFrame?: number;
}

/**
 * Arquitectura orbital 3D minimalista (React Three Fiber) inspirada en Orbit 360.
 * - Modo "intro": cámara en 2 tiempos (acercamiento en el gancho inicial + giro orbital 22° al revelar Food360).
 * - Modo "outro": halo orbital calmo y luminoso que enmarca el cierre de marca.
 * 100% determinista por fotograma.
 */
export const BrandOrbit3D: React.FC<BrandOrbit3DProps> = ({
  mode = "intro",
  localFrame,
}) => {
  const currentFrame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const frame = localFrame ?? currentFrame;

  const isIntro = mode === "intro";
  const isPortrait = height > width;
  const zPortraitFactor = isPortrait ? 1.62 : 1.0;

  const progress = clampedInterpolate(
    frame,
    [0, isIntro ? durationInFrames : 165],
    [0, 1],
    SMOOTH_IN_OUT,
  );

  // Trayectoria continua a lo largo de los 265 frames de Intro (sin pausas al final)
  const camX = isIntro
    ? multiKeyframe(frame, [0, 92, 165, 265], [-1.2, -0.35, 0.45, 0.95], SMOOTH_IN_OUT)
    : clampedInterpolate(frame, [0, 165], [-0.45, 0.42], SMOOTH_IN_OUT);
  const camY = isIntro
    ? multiKeyframe(frame, [0, 92, 165, 265], [0.42, 0.12, -0.06, -0.18], SMOOTH_IN_OUT)
    : clampedInterpolate(frame, [0, 165], [0.16, -0.08], SMOOTH_IN_OUT);
  const camZ =
    (isIntro
      ? multiKeyframe(frame, [0, 94, 155, 265], [9.1, 7.6, 7.2, 6.85], CINEMA_EASE)
      : clampedInterpolate(frame, [0, 165], [8.4, 7.35], SMOOTH_IN_OUT)) *
    zPortraitFactor;

  const ringOpacity = isIntro
    ? clampedInterpolate(frame, [0, 22], [0, 1])
    : clampedInterpolate(frame, [0, 24], [0, 0.94]);
  const introScale = isIntro
    ? clampedInterpolate(frame, [0, 46], [0.82, 1.0], CINEMA_EASE)
    : clampedInterpolate(frame, [0, 34], [0.88, 1.0], CINEMA_EASE);

  // Aceleración sutil del giro justo en la revelación de marca (frames 90–155)
  const revealBoost = isIntro
    ? clampedInterpolate(frame, [90, 158], [0, 0.52], CINEMA_EASE)
    : 0;

  const primaryRotY = -0.62 + progress * 0.92 + revealBoost;
  const primaryRotX = 0.46 - progress * 0.22;
  const secondaryRotZ = 0.24 + progress * 0.72 + revealBoost * 0.65;
  const secondaryRotY = 0.42 - progress * 0.78;

  // Posiciones deterministas de 2 nodos orbitales sobre los anillos
  const nodeAngleA = 0.55 + progress * 2.4 + revealBoost * 1.4;
  const nodeAngleB = 3.65 + progress * 1.95;
  const outerRadius = 3.05;
  const midRadius = 2.66;

  // Pulso cálido controlado al revelar el logotipo en Escena 1
  const keyLightIntensity = isIntro
    ? multiKeyframe(frame, [0, 92, 128, 265], [2.4, 3.2, 5.1, 4.0], SMOOTH_IN_OUT)
    : 3.6;

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ position: [camX, camY, camZ], fov: isPortrait ? 40 : 35 }}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
      }}
    >
      <DeterministicCameraRig x={camX} y={camY} z={camZ} />

      <ambientLight intensity={0.42} />
      <directionalLight position={[5.5, 4.5, 6.5]} intensity={1.85} color="#FFF4EA" />
      <pointLight position={[-4.5, -2.2, 3.8]} intensity={keyLightIntensity} color="#EA580C" />
      <pointLight position={[4.4, 2.8, 2.8]} intensity={2.6} color="#FF8A00" />

      <group scale={introScale}>
        {/* Anillo principal esculpido (grafito satinado con filo cálido) */}
        <group rotation={[primaryRotX, primaryRotY, -0.2]}>
          <mesh>
            <torusGeometry args={[midRadius, 0.052, 32, 180]} />
            <meshStandardMaterial
              color="#262626"
              metalness={0.82}
              roughness={0.24}
              emissive="#EA580C"
              emissiveIntensity={0.26 * ringOpacity}
              transparent
              opacity={0.94 * ringOpacity}
            />
          </mesh>

          {/* Nodo interior cálido */}
          <mesh
            position={[
              Math.cos(nodeAngleB) * midRadius,
              Math.sin(nodeAngleB) * midRadius,
              0,
            ]}
          >
            <sphereGeometry args={[0.058, 20, 20]} />
            <meshStandardMaterial
              color="#EA580C"
              emissive="#EA580C"
              emissiveIntensity={1.5}
              transparent
              opacity={ringOpacity}
            />
          </mesh>
        </group>

        {/* Anillo exterior terracota / ámbar */}
        <group rotation={[-0.38, secondaryRotY, secondaryRotZ]}>
          <mesh>
            <torusGeometry args={[outerRadius, 0.023, 24, 180]} />
            <meshStandardMaterial
              color="#EA580C"
              metalness={0.58}
              roughness={0.28}
              emissive="#FF8A00"
              emissiveIntensity={0.7 * ringOpacity}
              transparent
              opacity={0.82 * ringOpacity}
            />
          </mesh>

          {/* Nodo luminoso exterior */}
          <mesh
            position={[
              Math.cos(nodeAngleA) * outerRadius,
              Math.sin(nodeAngleA) * outerRadius,
              0,
            ]}
          >
            <sphereGeometry args={[0.075, 24, 24]} />
            <meshStandardMaterial
              color="#FF8A00"
              emissive="#FF8A00"
              emissiveIntensity={1.8}
              transparent
              opacity={ringOpacity}
            />
          </mesh>
        </group>

        {/* Anillo interior fino */}
        <group rotation={[0.62, -primaryRotY * 0.55, 0.44]}>
          <mesh>
            <torusGeometry args={[2.24, 0.012, 20, 140]} />
            <meshStandardMaterial
              color="#666666"
              metalness={0.72}
              roughness={0.32}
              transparent
              opacity={0.42 * ringOpacity}
            />
          </mesh>
        </group>

        {/* Meridiano arquitectónico exterior de profundidad (baja opacidad) */}
        <group rotation={[0.18, primaryRotY * 0.4, 1.15]}>
          <mesh>
            <torusGeometry args={[3.48, 0.009, 16, 160]} />
            <meshStandardMaterial
              color="#737373"
              metalness={0.6}
              roughness={0.4}
              emissive="#EA580C"
              emissiveIntensity={0.14}
              transparent
              opacity={0.26 * ringOpacity}
            />
          </mesh>
        </group>
      </group>
    </ThreeCanvas>
  );
};
