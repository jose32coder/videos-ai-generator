import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  CINEMA_EASE,
  clampedInterpolate,
  multiKeyframe,
  SMOOTH_IN_OUT,
} from "../../../core/animations/motion";

interface LoadedTextures {
  phone: THREE.Texture;
  desktop: THREE.Texture;
  kds: THREE.Texture;
}

function loadSharpTexture(url: string): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    const loader = new THREE.TextureLoader();
    loader.load(
      url,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.needsUpdate = true;
        resolve(tex);
      },
      undefined,
      reject,
    );
  });
}

const ShowcaseCameraRig: React.FC<{
  x: number;
  y: number;
  z: number;
  targetX: number;
  targetY: number;
}> = ({ x, y, z, targetX, targetY }) => {
  const camera = useThree((state) => state.camera);
  camera.position.set(x, y, z);
  camera.lookAt(targetX, targetY, 0);
  return null;
};

interface DeviceSlabProps {
  texture: THREE.Texture;
  width: number;
  height: number;
  position: [number, number, number];
  rotation: [number, number, number];
  opacity: number;
  accentEdge?: boolean;
}

const DeviceSlab: React.FC<DeviceSlabProps> = ({
  texture,
  width,
  height,
  position,
  rotation,
  opacity,
  accentEdge = false,
}) => {
  const depth = 0.095;
  const bezelPad = 0.11;

  return (
    <group position={position} rotation={rotation}>
      {/* Chasis oscuro satinado con profundidad real */}
      <mesh position={[0, 0, -depth / 2]}>
        <boxGeometry args={[width + bezelPad, height + bezelPad, depth]} />
        <meshStandardMaterial
          color="#171717"
          metalness={0.68}
          roughness={0.28}
          emissive={accentEdge ? "#EA580C" : "#1F1F1F"}
          emissiveIntensity={accentEdge ? 0.1 * opacity : 0.04 * opacity}
          transparent
          opacity={opacity}
        />
      </mesh>

      {/* Pantalla real sin deformación ni lavado tonal */}
      <mesh position={[0, 0, 0.005]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          map={texture}
          toneMapped={false}
          transparent
          opacity={opacity}
        />
      </mesh>
    </group>
  );
};

interface PlatformShowcase3DProps {
  /** Frame local dentro de Scene06Outro (0–285) */
  localFrame: number;
}

/**
 * Escena 3D panorámica cinematográfica (Escena 6):
 * - Travelling orbital real de cámara recorriendo Cliente → Panel Admin → KDS en semicírculo.
 * - Entrada escalonada en profundidad Z de cada dispositivo.
 * - Arcos conectores TubeGeometry y pulsos de datos situados DETRÁS de las pantallas (cero cruce sobre UI).
 */
export const PlatformShowcase3D: React.FC<PlatformShowcase3DProps> = ({
  localFrame,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isPortrait = height > width;
  const [textures, setTextures] = useState<LoadedTextures | null>(null);
  const [handle] = useState(() =>
    delayRender("Cargando texturas reales de Food360 para Showcase 3D v2"),
  );

  useEffect(() => {
    let mounted = true;
    Promise.all([
      loadSharpTexture(staticFile("projects/food360/captures/client-order-tracking.png")),
      loadSharpTexture(staticFile("projects/food360/captures/admin-dashboard-light.png")),
      loadSharpTexture(staticFile("projects/food360/captures/admin-kds-dark.png")),
    ])
      .then(([phone, desktop, kds]) => {
        if (!mounted) return;
        setTextures({ phone, desktop, kds });
        continueRender(handle);
      })
      .catch((err) => {
        console.error("Error cargando texturas 3D:", err);
        continueRender(handle);
      });

    return () => {
      mounted = false;
    };
  }, [handle]);

  // Curvas conectores 3D situadas limpiamente DETRÁS de los planos (z = -0.95 a -1.55)
  const { curveLeftToCenter, curveCenterToRight, tubeGeoA, tubeGeoB } = useMemo(() => {
    const c1 = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-2.85, -0.1, -0.55),
      new THREE.Vector3(-1.55, 0.55, -1.35),
      new THREE.Vector3(-0.1, 0.05, -0.65),
    );
    const c2 = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.1, 0.05, -0.65),
      new THREE.Vector3(1.5, -0.45, -1.35),
      new THREE.Vector3(2.95, -0.05, -0.55),
    );
    return {
      curveLeftToCenter: c1,
      curveCenterToRight: c2,
      tubeGeoA: new THREE.TubeGeometry(c1, 48, 0.018, 12, false),
      tubeGeoB: new THREE.TubeGeometry(c2, 48, 0.018, 12, false),
    };
  }, []);

  const enterOpacity = clampedInterpolate(localFrame, [0, 14], [0, 1]);
  const exitOpacity = clampedInterpolate(localFrame, [86, 112], [1, 0]);
  const masterOpacity = Math.min(enterOpacity, exitOpacity);

  // Entrada escalonada en profundidad Z de los 3 dispositivos
  const phoneEnterZ = clampedInterpolate(localFrame, [0, 26], [-1.1, 0.42], CINEMA_EASE);
  const desktopEnterZ = clampedInterpolate(localFrame, [6, 32], [-1.3, 0.14], CINEMA_EASE);
  const kdsEnterZ = clampedInterpolate(localFrame, [12, 38], [-1.4, 0.28], CINEMA_EASE);

  // Repliegue elegante al converger hacia el cierre de marca justo al decir "Food360"
  const convergeZ = clampedInterpolate(localFrame, [84, 114], [0, -1.6], SMOOTH_IN_OUT);
  const convergeScale = clampedInterpolate(localFrame, [84, 114], [1.0, 0.82], SMOOTH_IN_OUT);

  // Travelling orbital real de cámara (adaptado a 16:9 y 9:16 vertical)
  const camX = multiKeyframe(
    localFrame,
    [0, 38, 82, 114],
    isPortrait ? [-0.85, -0.15, 0.35, 0.0] : [-1.65, -0.35, 0.52, 0.0],
    SMOOTH_IN_OUT,
  );
  const camY = multiKeyframe(localFrame, [0, 40, 82, 114], [0.46, 0.16, 0.08, 0.05], SMOOTH_IN_OUT);
  const camZ =
    multiKeyframe(localFrame, [0, 40, 82, 114], [7.85, 8.8, 8.55, 9.2], SMOOTH_IN_OUT) *
    (isPortrait ? 1.56 : 1.0);
  const targetX = multiKeyframe(localFrame, [0, 40, 82, 114], [-0.35, 0.0, 0.12, 0.0], SMOOTH_IN_OUT);

  // Pulsos luminosos deterministas viajando por las curvas traseras
  const pulseT1 = (localFrame % 54) / 54;
  const pulseT2 = ((localFrame + 27) % 54) / 54;
  const pulsePos1 = curveLeftToCenter.getPoint(pulseT1);
  const pulsePos2 = curveCenterToRight.getPoint(pulseT2);

  // Leve flotación sinusoidal por plano
  const floatA = Math.sin((frame / 30) * 1.15) * 0.045;
  const floatB = Math.sin((frame / 30) * 1.15 + 1.4) * 0.045;
  const floatC = Math.sin((frame / 30) * 1.15 + 2.8) * 0.045;

  const backdropRingRot = clampedInterpolate(localFrame, [0, 114], [-0.35, 0.42], SMOOTH_IN_OUT);

  if (!textures || masterOpacity <= 0.005) {
    return null;
  }

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ position: [camX, camY, camZ], fov: isPortrait ? 40 : 34 }}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
      }}
    >
      <ShowcaseCameraRig x={camX} y={camY} z={camZ} targetX={targetX} targetY={-0.12} />

      <ambientLight intensity={0.62} />
      <directionalLight position={[4.5, 5.5, 6.5]} intensity={1.45} color="#FFF8F2" />
      <pointLight position={[-5.2, 1.8, 3.2]} intensity={3.5} color="#EA580C" />
      <pointLight position={[5.2, -1.6, 3.2]} intensity={2.6} color="#FF8A00" />

      <group position={[0, -0.1, convergeZ]} scale={convergeScale}>
        {/* Anillos orbitales arquitectónicos situados DETRÁS del ecosistema */}
        <mesh rotation={[0.26, backdropRingRot, 0.12]} position={[0, 0.04, -1.75]}>
          <torusGeometry args={[3.7, 0.024, 24, 180]} />
          <meshStandardMaterial
            color="#EA580C"
            emissive="#FF8A00"
            emissiveIntensity={0.68}
            transparent
            opacity={0.52 * masterOpacity}
          />
        </mesh>

        <mesh rotation={[-0.24, -backdropRingRot * 0.7, -0.14]} position={[0, 0.04, -2.05]}>
          <torusGeometry args={[4.15, 0.012, 20, 160]} />
          <meshStandardMaterial
            color="#525252"
            emissive="#EA580C"
            emissiveIntensity={0.2}
            transparent
            opacity={0.36 * masterOpacity}
          />
        </mesh>

        {/* Arcos conectores TubeGeometry (detrás de las pantallas) + pulsos de señal */}
        <mesh geometry={tubeGeoA}>
          <meshStandardMaterial
            color="#EA580C"
            emissive="#FF8A00"
            emissiveIntensity={0.75}
            transparent
            opacity={0.55 * masterOpacity}
          />
        </mesh>
        <mesh geometry={tubeGeoB}>
          <meshStandardMaterial
            color="#EA580C"
            emissive="#FF8A00"
            emissiveIntensity={0.75}
            transparent
            opacity={0.55 * masterOpacity}
          />
        </mesh>

        <mesh position={[pulsePos1.x, pulsePos1.y, pulsePos1.z]}>
          <sphereGeometry args={[0.062, 18, 18]} />
          <meshStandardMaterial
            color="#FF8A00"
            emissive="#FF8A00"
            emissiveIntensity={2.0}
            transparent
            opacity={masterOpacity}
          />
        </mesh>
        <mesh position={[pulsePos2.x, pulsePos2.y, pulsePos2.z]}>
          <sphereGeometry args={[0.062, 18, 18]} />
          <meshStandardMaterial
            color="#FF8A00"
            emissive="#FF8A00"
            emissiveIntensity={2.0}
            transparent
            opacity={masterOpacity}
          />
        </mesh>

        {/* Plano 1: App Cliente móvil — 390:844 */}
        <DeviceSlab
          texture={textures.phone}
          width={isPortrait ? 1.25 : 1.12}
          height={isPortrait ? 2.7 : 2.42}
          position={isPortrait ? [-1.55, floatA + 1.55, phoneEnterZ] : [-2.9, floatA - 0.04, phoneEnterZ]}
          rotation={[0, 0.22, 0]}
          opacity={masterOpacity}
          accentEdge
        />

        {/* Plano 2: Panel Admin Dashboard — 1440:900 */}
        <DeviceSlab
          texture={textures.desktop}
          width={isPortrait ? 3.5 : 3.36}
          height={isPortrait ? 2.18 : 2.1}
          position={isPortrait ? [0.15, floatB - 0.1, desktopEnterZ] : [-0.08, floatB + 0.04, desktopEnterZ]}
          rotation={[0, 0, 0]}
          opacity={masterOpacity}
        />

        {/* Plano 3: Monitor KDS oscuro — 1440:900 */}
        <DeviceSlab
          texture={textures.kds}
          width={isPortrait ? 3.05 : 2.64}
          height={isPortrait ? 1.9 : 1.65}
          position={isPortrait ? [0.55, floatC - 2.15, kdsEnterZ] : [3.04, floatC - 0.05, kdsEnterZ]}
          rotation={[0, -0.2, 0]}
          opacity={masterOpacity}
          accentEdge
        />
      </group>
    </ThreeCanvas>
  );
};
