# Guía Visual — Food360 Promo

Basada directamente en los tokens reales de `J:\Mis proyectos\food360\packages\theme\src\globals.css`, `apps/client/src/app/globals.css` y `apps/admin/public/logos/`.

## 1. Sistema de Color

### Escenas Claras (Cliente, Pedidos, Dashboard/Ventas)
- **Fondo de escenario**: `#FAFAFA` con degradado radial ultra sutil hacia `#F2EFEA` (evoca papel editorial limpio).
- **Superficies / Marcos**: `#FFFFFF` con borde `1px solid #E5E5E5`.
- **Texto principal**: `#171717`.
- **Texto secundario**: `#737373`.
- **Acento principal**: `#C2410C` (Terracota Food360).
- **Superficie de acento suave**: `rgba(194, 65, 12, 0.12)`.

### Escenas Oscuras (Intro, KDS/Mesas, Cierre 3D)
- **Fondo de escenario**: `#0A0A0A` con iluminación ambiental cálida contenida (`rgba(234, 88, 12, 0.12)`).
- **Superficies / Cards**: `#141414` / `#1A1A1A` con borde `1px solid #262626`.
- **Texto principal**: `#FAFAFA`.
- **Texto secundario**: `#A3A3A3`.
- **Acento principal**: `#EA580C` (Naranja terracota dark mode) y `#FF8A00` (Ámbar exclusivo del logotipo SVG).

### Estados Semánticos (Badges y Micro-UI)
- **Éxito / Listo**: `#15803D` (claro) / `#22C55E` (oscuro).
- **En preparación / Atención**: `#B45309` (claro) / `#D97706` (oscuro).

## 2. Tipografía y Escala (1920 × 1080)

- **Familia principal**: `Plus Jakarta Sans`
- **Familia editorial (uso selectivo en acentos gastronómicos)**: `Playfair Display`

| Elemento | Fuente | Tamaño | Peso | Tracking | Interlineado |
| --- | --- | --- | --- | --- | --- |
| Kicker / Eyebrow | Plus Jakarta Sans | `18px` | `700` | `+0.14em` (MAYÚSCULAS) | `1.2` |
| Titular de escena | Plus Jakarta Sans | `60px–68px` | `700` | `-0.025em` | `1.08` |
| Tagline editorial | Playfair Display / Jakarta | `36px–44px` | `600` | `-0.01em` | `1.2` |
| Micro-caption | Plus Jakarta Sans | `24px` | `400–500` | `0` | `1.4` |
| Badge / Pill UI | Plus Jakarta Sans | `15px–16px` | `600` | `+0.02em` | `1.1` |

## 3. Composición, Retícula y Safe Areas

- **Lienzo**: `1920 × 1080`.
- **Márgenes seguros**: `96px` izquierda/derecha, `72px` arriba/abajo.
- **Layouts aprobados**:
  - **Split editorial (42% texto / 58% producto)**: Escena 2 (Cliente).
  - **Composición en profundidad (Móvil primer plano + Desktop segundo plano)**: Escena 3 (Pedidos y seguimiento).
  - **Keynote centrado (Texto superior compacto + UI protagonista)**: Escenas 4 y 5 (KDS, Mesas, Dashboard, Ventas).
  - **Estudio 3D centrado**: Escenas 1 y 6 (Intro y Cierre).

## 4. Marcos de Dispositivo y Sombras

- **Desktop / Browser Frame**:
  - Radio exterior: `18px`, barra superior minimalista (`32px`) con 3 puntos discretos neutros y URL limpia (`admin.food360.app` o solo título de vista).
  - Borde: `1px solid` (`#E5E5E5` en claro, `#262626` en oscuro).
  - Sombra: `0 32px 80px -24px rgba(0, 0, 0, 0.18)` (claro) / `0 36px 90px -20px rgba(0, 0, 0, 0.65)` (oscuro).
- **Smartphone Frame**:
  - Relación `9:19.5` (`390×844` @2x), radio `44px`, bisel delgado de `10px` en grafito mate `#171717`, isla superior sutil sin distraer del contenido.
- **Regla de no-deformación**: Todas las capturas se renderizan con `object-fit: cover` o `contain` respetando su relación de aspecto nativa exacta.

## 5. Lenguaje de Movimiento

- **Curva estándar**: `cubic-bezier(0.16, 1, 0.3, 1)` (desaceleración editorial fluida).
- **Spring estándar**: `{ damping: 200, stiffness: 140, mass: 0.9 }` (cero rebote artificial).
- **Entradas de texto**: Desplazamiento vertical corto (`20px → 0`) + opacidad (`0 → 1`) en `14–18 frames` (0.5 s) con stagger de `4 frames` entre kicker, titular y caption.
- **Cámaras y paneos**: Máximo `3%–6%` de movimiento lento continuo por escena para dar vida cinematográfica sin fatiga visual.
