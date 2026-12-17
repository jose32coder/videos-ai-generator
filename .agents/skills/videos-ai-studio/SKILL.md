---
name: videos-ai-studio
description: Guía maestra del estudio multi-proyecto videos-ai (Remotion + React Three Fiber). Úsala siempre al crear, estructurar o renderizar videos de cualquier producto en formatos 16:9, 9:16 (TikTok/Reels/Shorts) o 1:1.
---

# Videos-AI Studio — Estándares Multi-Proyecto y Multiformato

## 1. Arquitectura de Aislamiento

- **Motor compartido (`src/core/`)**: Presets de formatos (`formats.ts`), tipos (`types.ts`), curvas deterministas (`animations/motion.ts`), ducking de audio (`audio/ducking.ts`) y componentes reutilizables (`DeviceFrameDesktop`, `DeviceFramePhone`, `KineticTypography`, `LiveBadge`, `SubtitleOverlay`, `VoiceoverTrack`).
- **Proyectos aislados**:
  - Código: `src/projects/<slug>/` (con su `project.ts` registrado en `src/projects/registry.ts`).
  - Entradas (assets): `public/projects/<slug>/{brand,fonts,captures,audio,audio/voice}`.
  - Documentación: `projects-docs/<slug>/{creative-brief.md,storyboard.md,asset-inventory.md}`.
  - Scripts propios (captura/audio): `scripts/projects/<slug>/`.
  - Salidas (renders locales, ignorados en Git): `out/<slug>/<formato>/`.
- **Repositorios externos de referencia**: Siempre en modo **solo lectura**. Jamás modificar archivos del producto real ni acceder a bases de datos remotas.

## 2. Cómo Iniciar un Proyecto Nuevo

Ejecutar el asistente interactivo desde la raíz de `videos-ai`:

```bash
pnpm run new:project
```

Este comando pregunta nombre, tipo de pieza, repositorio de referencia opcional, formatos (`16x9`, `9x16`, `both`, `1x1`, `all`), duración, FPS, subtítulos, voz TTS, 3D y color de acento; genera toda la estructura aislada y registra el proyecto en Remotion Studio automáticamente.

## 3. Reglas Multiformato (Horizontal, Vertical y Cuadrado)

Usar siempre `useVideoFormat()` de `src/core/formats.ts` para adaptar layouts de forma nativa (nunca estirar ni recortar a la fuerza un 16:9 en 9:16):

- **16:9 (`1920×1080` — YouTube / Web / LinkedIn)**: Composición horizontal (split 2 columnas o keynote centrado), `safeArea` `96px` lateral / `72px` vertical.
- **9:16 (`1080×1920` — TikTok / Instagram Reels / Shorts)**: Composición vertical apilada (titular superior + smartphone/UI protagonista al centro), respetando zonas seguras reales de redes sociales (`top: 150px`, `bottom: 320px`, `right: 112px`) para que los botones laterales y captions de TikTok/Reels jamás tapen texto ni subtítulos.
- **1:1 (`1080×1080` — Feed)**: Encuadre compacto equilibrado con márgenes seguros de `68px`.

## 4. Determinismo, Audio y GitHub Hygiene

- **100% determinista**: Todas las animaciones (2D y 3D en React Three Fiber) derivan exclusivamente de `useCurrentFrame()` y `fps`. Cero timers, cero transiciones CSS, cero `useFrame` acumulativo.
- **Cálculo exacto de `TransitionSeries`**: `duracion_neta = sum(escenas) - (num_transiciones * TRANSITION_FRAMES)`.
- **Voz y música**: Nunca consumir APIs de pago sin autorización explícita. Dejar montada la arquitectura `VoiceoverTrack` + `computeDuckedMusicVolume` para integrar clips locales por escena.
- **GitHub**: Nunca subir `.env.local`, renders `.mp4` (`out/`) ni archivos pesados `.wav`/locuciones privadas. Mantener código, docs, skills, SVGs, fuentes locales OFL y `LICENSE.txt`.
