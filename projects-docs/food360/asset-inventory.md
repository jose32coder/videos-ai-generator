# Inventario de Recursos y Plan de Dependencias — Food360 Promo

## 1. Recursos de Marca Existentes (Copia de Solo Lectura desde Food360)

Origen: `J:\Mis proyectos\food360\apps\admin\public\` → Destino en Fase 2: `j:\Mis proyectos\videos-ai\public\brand\`

| Archivo origen | Uso en el video |
| --- | --- |
| `logos/food360-bg-b.svg` | Escena 1 (Intro) y Escena 6 (Cierre sobre oscuro) |
| `logos/food360-bg-w.svg` | Referencia / uso eventual en fondos claros |
| `logos/orbit-360-bg-b.svg` | Referencia geométrica para la órbita 3D y marca de agua sutil |
| `notifications/kds-sound-notification.mp3` | Micro-SFX opcional (volumen sutil -18 dB) al aparecer la notificación en Escena 4/5 |

## 2. Capturas Auténticas Necesarias (Playwright @2x — Entorno Local)

Todas las capturas se obtendrán localmente en `deviceScaleFactor: 2` en Fase 2 sin datos sensibles reales:

### A. Experiencia del Cliente (`apps/client`, `390×844` @2x → `780×1688 px`)
1. `client-hub-light.png` — Página pública del restaurante (`/[slug]`).
2. `client-menu-light.png` — Carta digital con categorías y platos populares (`/menu` — cuenta con datos demo integrados).
3. `client-cart-light.png` — Carrito con artículos y selección de modalidad (`/cart`).
4. `client-order-tracking.png` — Pantalla de seguimiento de pedido en tiempo real (`/order/[code]`).

### B. Panel Administrativo (`apps/admin`, `1440×900` @2x → `2880×1800 px`)
5. `admin-orders-light.png` — Vista de Órdenes activas (`/orders`) con estados reales visibles.
6. `admin-kds-dark.png` — Pantalla KDS (`/kds`) en modo oscuro con comandas en las 3 columnas (`Pendientes`, `En Preparación`, `Listos para Servir`).
7. `admin-tables-dark.png` — Grilla de Mesas (`/tables`) con ocupación activa.
8. `admin-table-qr-modal.png` — Modal de código QR de mesa (`TableQrModal`).
9. `admin-dashboard-light.png` — Dashboard principal (`/`) con KPIs y gráfico de evolución de ventas.
10. `admin-sales-light.png` — Analítica de Ventas (`/sales`) con gráfico temporal, origen y top productos.
11. `admin-notifications-light.png` — Referencia visual del centro de notificaciones (`/notifications`) / toast de nuevo pedido.

> **Nota sobre captura de pantallas autenticadas (`apps/admin`)**: En Fase 2, se utilizará únicamente una sesión local autorizada en el entorno local de desarrollo (o estado local controlado) con datos de restaurante de demostración, verificando que no aparezcan correos, teléfonos ni datos reales sensibles.

## 3. Audio (Música Instrumental Licenciada)

- **Requisito**: Pista instrumental moderna, estilo *clean tech / SaaS corporate minimal* (105–118 BPM, pulso cálido y optimista, sin vocales, sin drops agresivos de EDM).
- **Licencia**: Royalty-free / CC0 / Pixabay / Mixkit con atribución/licencia documentada en `public/audio/LICENSE.txt`.
- **Alternativa de respaldo**: Generación/selección local de pista libre de derechos confirmada antes del render final.
- **Duración editada**: 54.0 segundos exactos, con fade-in de `0.8 s` y fade-out suave de `2.0 s`.

## 4. Dependencias Propuestas para Fase 2 (Aún NO Instaladas)

Todas se instalarán exclusivamente en `j:\Mis proyectos\videos-ai`:

### Dependencias de Producción
| Paquete | Justificación |
| --- | --- |
| `remotion` | Motor principal determinista de composición, vista previa y renderizado frame-a-frame. |
| `@remotion/cli` | Studio visual (`remotion studio`), stills de verificación (`remotion still`) y render MP4 H.264 con FFmpeg integrado. |
| `@remotion/transitions` | Transiciones cinematográficas deterministas (`TransitionSeries`, `fade`, `slide`) entre las 6 escenas. |
| `@remotion/google-fonts` | Carga determinista de `Plus Jakarta Sans` y `Playfair Display` (tipografías reales de Food360). |
| `@remotion/three` | Integración oficial determinista de React Three Fiber dentro del ciclo de frames de Remotion. |
| `three` y `@react-three/fiber` | Escenas 3D minimalistas justificadas: Órbita 360 (Escena 1) y Showcase integrado de dispositivos (Escena 6). |
| `react` y `react-dom` | Base de componentes de Remotion. |
| `lucide-react` | Misma librería de íconos usada por Food360 para micro-badges y callouts fieles a la UI real. |

### Dependencias de Desarrollo
| Paquete | Justificación |
| --- | --- |
| `typescript`, `@types/react`, `@types/three` | Tipado estricto y seguro en composiciones y escenas 3D. |
| `playwright` | Automatización de capturas limpias `@2x` de `apps/client` y `apps/admin` en el navegador local. |

### Dependencias Evaluadas y Descartadas (para evitar redundancia)
- **GSAP**: No es necesario instalarlo de entrada porque `@remotion/transitions` + `spring()` / `interpolate()` con curvas cúbicas nativas de Remotion cubren el 100% de las animaciones planificadas de forma más simple y 100% determinista. Solo se agregaría si surgiera una secuencia vectorial compleja que lo justifique.
- **FFmpeg externo**: No es necesario instalarlo manualmente en el sistema; `@remotion/cli` incluye el compositor con FFmpeg integrado para H.264 + AAC.
- **Tailwind CSS**: Opcional/prescindible para Remotion puro; usar tokens tipados en `src/styles/theme.ts` evita configuración extra y mantiene control exacto de píxeles a 1920×1080.
