# Videos-AI Studio — Estudio Audiovisual Multi-Proyecto (Remotion + 3D)

Repositorio organizado para producir videos promocionales, demos de software y piezas comerciales en **16:9 (YouTube/Web)**, **9:16 (TikTok/Reels/Shorts)**, **1:1 (Feed)** o **múltiples formatos simultáneos**, manteniendo cada proyecto aislado y compartiendo un núcleo reutilizable de motion design, subtítulos, ducking de audio y 3D.

---

## 1. Estructura del Estudio

```text
videos-ai/
├── .agents/skills/
│   ├── videos-ai-studio/SKILL.md       # Reglas generales del estudio (cualquier proyecto)
│   └── food360-product-video/SKILL.md  # Dirección artística específica de Food360
├── src/
│   ├── core/                           # Motor compartido (formatos, motion, marcos, subtítulos, voz, ducking)
│   ├── projects/
│   │   ├── registry.ts                 # Registro central de todos los proyectos
│   │   └── food360/                    # Proyecto Food360 (escenas, 3D, theme, timeline, voiceover)
│   ├── Root.tsx                        # Monta automáticamente proyectos y formatos en Remotion Studio
│   └── index.ts
├── public/
│   └── projects/<slug>/                # Entradas por proyecto: brand/, fonts/, captures/, audio/, audio/voice/
├── projects-docs/<slug>/               # Brief creativo, storyboard, guía visual e inventario
├── scripts/
│   ├── new-project.ts                  # Asistente interactivo (`pnpm run new:project`)
│   ├── render.ts                       # Render unificado por proyecto y formato (`16x9`, `9x16`, `1x1`, `both`, `all`)
│   └── projects/<slug>/                # Scripts propios de captura Playwright o generación de audio
├── out/                                # Salidas renderizadas locales (ignorado en Git)
├── .env.example                        # Variables placeholder para TTS (nunca commitear .env.local)
└── .gitignore                          # Control estricto de qué sube a GitHub y qué queda local
```

---

## 2. Crear un Proyecto Nuevo (Asistente Interactivo)

Ejecuta:

```bash
pnpm run new:project
```

El asistente te guiará paso a paso para definir:
- Nombre y slug del proyecto.
- Tipo de video (Promo SaaS, Demo de funcionalidad, Lanzamiento, Anuncio corto).
- Repositorio local de referencia (opcional, siempre en modo solo lectura).
- Formatos de salida: **16:9**, **9:16**, **Ambos (16:9 + 9:16)**, **1:1** o **Todos**.
- Duración, FPS (`30`/`60`), subtítulos por defecto, arquitectura de voz TTS, 3D y color de acento.

Al terminar, crea las carpetas de código, entradas y documentación, genera escenas base responsivas para todos los formatos elegidos y registra el proyecto automáticamente en Remotion Studio.

---

## 3. Comandos de Trabajo Diario

```bash
# Instalar dependencias
pnpm install

# Abrir Remotion Studio (todos los proyectos organizados en carpetas)
pnpm run studio

# Validar tipos TypeScript
pnpm run typecheck

# Renderizar cualquier proyecto y formato(s)
pnpm run render -- --project=food360 --format=16x9 --quality=preview
pnpm run render -- --project=mi-app --format=both --quality=final
pnpm run render -- --project=mi-app --format=all --quality=stills

# Opciones adicionales de render
pnpm run render -- --project=mi-app --format=9x16 --quality=final --no-subtitles
pnpm run render -- --project=mi-app --format=both --quality=final --with-voice
```

### Atajos del Proyecto Food360

```bash
pnpm run capture:food360   # Recapturar 11 pantallas reales localmente (sin tocar food360 ni Supabase)
pnpm run audio:food360     # Regenerar pista instrumental original de 54.0 s (CC0)
pnpm run render:stills     # Generar 15 stills de verificación v2 (out/stills-v2/)
pnpm run render:preview    # Generar vista previa 540p v2
pnpm run render:final      # Generar MP4 definitivo 1080p v2 (out/food360-promo-1080p-v2.mp4)
```

---

## 4. Qué Sube a GitHub vs. Qué Queda en Local

- **Sube a GitHub**: código fuente (`src/`, `scripts/`), documentación (`README.md`, `projects-docs/`), skills (`.agents/skills/`), logotipos SVG, fuentes locales `.woff2` con licencia OFL, `LICENSE.txt`, `.env.example` y capturas PNG de producto.
- **Se queda local (`.gitignore`)**: `node_modules/`, `out/` (todos los `.mp4` renderizados), audios pesados generados (`.wav`) y clips de voz (`voice/*.mp3`), `.remotion/` y cualquier `.env` / `.env.local` con claves de API.

---

## 5. Formatos Soportados y Zonas Seguras

| Clave | Resolución | Plataformas | Zonas seguras integradas |
| --- | --- | --- | --- |
| `16x9` | `1920 × 1080` | YouTube, Web, LinkedIn | Márgenes `96px` lateral / `72px` vertical |
| `9x16` | `1080 × 1920` | TikTok, Instagram Reels, Shorts | `top: 150px`, `bottom: 320px`, `right: 112px` (evita UI de apps) |
| `1x1` | `1080 × 1080` | Instagram Feed, LinkedIn | Márgenes `68px` |
| `both` | `16x9` + `9x16` | Horizontal y Vertical en un solo comando | Adaptación automática vía `useVideoFormat()` |
| `all` | `16x9` + `9x16` + `1x1` | Todos los canales | Adaptación automática vía `useVideoFormat()` |
