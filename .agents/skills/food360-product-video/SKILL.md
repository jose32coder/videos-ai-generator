---
name: food360-product-video
description: Reglas de dirección artística, consistencia visual, arquitectura Remotion, captura auténtica y renderizado para el video promocional profesional de Food360 en videos-ai.
---

# Food360 Product Video — Guía de Producción y Dirección Artística

Esta skill gobierna toda la producción audiovisual de **Food360** dentro del repositorio aislado `j:\Mis proyectos\videos-ai`.

## 1. Aislamiento y Reglas de Integridad

- **Workspace exclusivo**: Todo el código, assets, capturas, audio y renders viven dentro de `j:\Mis proyectos\videos-ai`.
- **Fuente de solo lectura**: `J:\Mis proyectos\food360` es únicamente referencia visual y funcional. **Nunca** modificar archivos de Food360.
- **Sin acceso remoto ni datos reales**: No ejecutar migraciones, no consultar Supabase de staging/producción, no exponer credenciales ni datos personales reales.
- **Fidelidad absoluta al producto**: Solo mostrar módulos y flujos realmente implementados en Food360 (Carta digital, Hub público, Carrito, Seguimiento de pedido, Dashboard, Órdenes, KDS, Mesas QR, Ventas, Notificaciones, Gestión de Menú). No inventar métricas, reseñas ni módulos inexistentes (ej. reservas o inventario de insumos).

## 2. Identidad Visual Oficial de Food360

Los tokens provienen directamente de `packages/theme/src/globals.css`, `apps/client/src/app/globals.css` y `apps/admin/public/logos/`.

### Paleta de Colores

| Rol | Modo Claro (Editorial Cliente) | Modo Oscuro (Operación / Cine) |
| --- | --- | --- |
| Fondo base | `#FAFAFA` | `#0A0A0A` |
| Superficie / Card | `#FFFFFF` | `#141414` |
| Superficie secundaria (Muted) | `#F5F5F5` | `#1A1A1A` |
| Borde sutil | `#E5E5E5` | `#262626` |
| Texto principal | `#171717` | `#FAFAFA` |
| Texto cuerpo | `#404040` | `#E5E5E5` |
| Texto secundario | `#737373` | `#A3A3A3` |
| **Acento UI principal (Terracota)** | `#C2410C` (hover `#9A3412`) | `#EA580C` (hover `#F97316`) |
| **Acento Logotipo SVG (Ámbar 360)** | `#FF8A00` | `#FF8A00` |
| Éxito / Abierto | `#15803D` | `#22C55E` |
| Advertencia | `#B45309` | `#D97706` |
| Alerta / Destructivo | `#DC2626` | `#EF4444` |

### Tipografías

- **Sans principal (UI, titulares SaaS, subtítulos y badges)**: `Plus Jakarta Sans` (pesos 400, 500, 600, 700, 800).
- **Serif editorial (acentos gastronómicos y experiencia cliente)**: `Playfair Display` (pesos 500, 600, 700).
- Cargarlas localmente con `@remotion/google-fonts` para garantizar render determinista sin FOUT.

## 3. Reglas de Dirección Artística y Motion Design

1. **Estética SaaS Premium**: Limpia, arquitectónica, editorial y moderna. Cero aspecto de "plantilla genérica" o "video genérico de IA".
2. **Jerarquía y respiración**: Máximo 1 titular principal + 1 kicker o micro-caption por escena. Mantener al menos 35–40% de espacio negativo equilibrado.
3. **Legibilidad garantizada**:
   - Titulares principales: `56px–72px` en 1920×1080, contraste mínimo WCAG AA (≥ 4.5:1).
   - Permanencia mínima en pantalla: ≥ 2.5 segundos en estado completamente legible antes de iniciar salida.
4. **Curvas de movimiento naturales**:
   - Usar `spring()` con damping alto (`damping: 200`, `stiffness: 120–160`, `mass: 0.9`) o curvas `Easing.bezier(0.16, 1, 0.3, 1)` (la misma curva editorial de Food360).
   - Prohibido el rebote excesivo, glitches, explosiones de partículas, lens flares artificiales o zooms agresivos.
5. **Integridad de capturas reales**:
   - Nunca estirar ni deformar aspect ratios de capturas reales de la app.
   - Presentarlas en marcos de dispositivo sobrios (browser/desktop frame o smartphone bezel minimalista) con sombras suaves coherentes y bordes `1px` en `#E5E5E5` / `#262626`.
6. **Uso justificado de 3D (React Three Fiber)**:
   - Reservar Three.js exclusivamente para momentos con valor espacial real: Escena 1 (órbita/anillo 360 de marca) y Escena 6 (composición espacial de la plataforma integrada).
   - Iluminación de estudio controlada (luz clave suave + rim light en `#EA580C`), materiales mate/satinados, rotación máxima sutil (±14°).

## 4. Determinismo en Remotion (Obligatorio)

- **100% dirigido por `frame`**: Toda animación debe depender exclusivamente de `useCurrentFrame()` y `fps` (`useVideoConfig()`).
- **Prohibido**: `setTimeout`, `setInterval`, `requestAnimationFrame`, transiciones CSS (`transition: ...`), `@keyframes` CSS no controlados por frame o `Math.random()` sin semilla fija (`random('seed')` de Remotion).
- **Si se usa GSAP**: Crear timelines pausados (`gsap.timeline({ paused: true })`) y posicionarlos exactamente con `tl.time(frame / fps)` dentro de cada render.
- **Si se usa Three.js (`@remotion/three`)**: Usar `<ThreeCanvas>` y derivar toda rotación, posición de cámara e intensidad de luz desde `frame`, nunca desde `useFrame((state, delta) => ...)` acumulativo.

## 5. Especificaciones Técnicas de Renderizado

- **Resolución**: `1920 × 1080` (16:9 Full HD).
- **Framerate**: `30 FPS`.
- **Duración objetivo**: `54 segundos` (`1620 frames`, nunca superar `60 segundos` / `1800 frames`).
- **Codec de video**: H.264 (`libx264`), perfil `high`, pixel format `yuv420p`, `crf: 18` (alta nitidez en interfaces UI).
- **Audio**: AAC `192 kbps`, `48 kHz`, pista instrumental con licencia libre/comercial válida, con fade-in de 0.8s y fade-out de 2.0s.

## 6. Convenciones de Arquitectura del Proyecto

```text
videos-ai/
├── .agents/skills/food360-product-video/SKILL.md
├── docs/                          # Brief, storyboard, guía visual, inventario
├── public/
│   ├── brand/                     # Copias locales de SVGs oficiales de Food360
│   ├── captures/                  # Capturas PNG @2x tomadas con Playwright
│   └── audio/                     # Pista instrumental licenciada + SFX sutiles
├── scripts/
│   ├── capture-app.ts             # Script Playwright para capturas limpias
│   └── render.ts                  # Script de renderizado y verificación final
└── src/
    ├── Root.tsx                   # Registro de composiciones Remotion
    ├── compositions/              # Composición master (Food360Promo) y previews
    ├── scenes/                    # 6 escenas independientes y autocontenidas
    ├── components/                # Device frames, kinetic typography, badges, HUD
    ├── three/                     # Escenas 3D (BrandOrbit3D, PlatformShowcase3D)
    ├── animations/                # Curvas, helpers deterministas y timelines
    └── styles/                    # Tokens de marca Food360 y tipografía
```

## 7. Checklist de Verificación Antes de Render Final

- [ ] Ningún texto se corta ni queda fuera de safe margins (`80px` horizontal, `60px` vertical).
- [ ] Ninguna captura está deformada, pixelada o con placeholders rotos.
- [ ] Cero datos sensibles, emails reales o teléfonos reales visibles en capturas.
- [ ] Audio balanceado, sin clipping, con fade-in y fade-out limpios.
- [ ] Duración final entre 50s y 55s (≤ 60s).
- [ ] Frames clave inspeccionados visualmente con `remotion still` antes del encode MP4 final.
