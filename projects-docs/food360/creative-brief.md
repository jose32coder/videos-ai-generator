# Brief Creativo — Video Promocional de Food360

## 1. Resumen Ejecutivo

Producir una pieza audiovisual promocional de **54 segundos** en español para **Food360**, plataforma SaaS multi-tenant para restaurantes. El video debe presentar el software real —tanto la experiencia del cliente como el panel administrativo y la pantalla de cocina (KDS)— con un nivel de dirección artística equiparable a lanzamientos de productos SaaS de primer nivel (Stripe, Linear, Vercel, Toast).

## 2. Propuesta de Valor Real de Food360

> **"Todo tu restaurante, conectado."**

Food360 unifica en una sola plataforma multi-tenant:
1. **Experiencia pública del cliente (`apps/client`)**: página pública del restaurante, carta digital editorial, carrito fluido, auto-pedido por QR de mesa y seguimiento de pedido en tiempo real.
2. **Operación y gestión en vivo (`apps/admin`)**: panel de órdenes en tiempo real, pantalla de cocina Kanban (KDS), control de mesas con QR y sesiones activas, gestión de carta/disponibilidad, dashboard personalizable, analítica de ventas y notificaciones en tiempo real.

## 3. Audiencia Objetivo

- Propietarios y gerentes de restaurantes, cafeterías, dark kitchens y grupos gastronómicos en Latinoamérica y España.
- Directores de operaciones que buscan digitalizar pedidos, cocina y control de ventas sin fricción.

## 4. Tono y Personalidad

- **Profesional y confiable**: tecnología sólida pensada para la operación real del día a día.
- **Editorial y gastronómico**: calidez sutil inspirada en la estética limpia de Food360 (off-white artesanal, negro carbón y acento terracota/naranja).
- **Claro y directo**: copy breve en español neutro, sin jerga innecesaria ni exageraciones comerciales.

## 5. Objetivos de Comunicación

1. Mostrar en los primeros 5 segundos qué es Food360 y su promesa central.
2. Demostrar el flujo real de punta a punta: **cliente pide → pedido llega al panel → cocina prepara en KDS → mesa y ventas quedan registradas**.
3. Dejar claro que se trata de un producto real, moderno y usable en móvil, escritorio y pantalla de cocina.

## 6. Especificaciones Técnicas

| Parámetro | Valor |
| --- | --- |
| Duración objetivo | 54 segundos (1620 frames) |
| Duración máxima absoluta | 60 segundos |
| Resolución | 1920 × 1080 (Full HD) |
| Relación de aspecto | 16:9 |
| Frecuencia | 30 FPS |
| Formato de entrega | MP4 (H.264, `yuv420p`) |
| Idioma | Español |
| Voz en off | No (primera versión con textos cinéticos integrados) |
| Audio | Música instrumental licenciada + micro-SFX opcionales |

## 7. Restricciones Estrictas

- Solo funcionalidades realmente implementadas en el repositorio `food360`.
- No mostrar módulos inexistentes (ej. reservas, inventario de ingredientes, delivery propio con mapa).
- No modificar el proyecto `food360` ni conectarse a producción o Supabase remoto.
- No usar datos personales reales ni credenciales en las capturas.
