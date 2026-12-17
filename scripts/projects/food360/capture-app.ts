import http from "node:http";
import path from "node:path";
import fs from "node:fs";
import { spawn, type ChildProcess } from "node:child_process";
import { chromium, type BrowserContext } from "playwright";
import {
  DEMO_DASHBOARD_SUMMARY,
  DEMO_NOTIFICATIONS,
  DEMO_ORDER_CODE,
  DEMO_ORDER_ID,
  DEMO_ORDERS,
  DEMO_PRODUCTS,
  DEMO_PROFILE,
  DEMO_PUBLIC_MENU,
  DEMO_PUBLIC_RESTAURANT,
  DEMO_RESTAURANT_ID,
  DEMO_RESTAURANT_PUBLIC_ID,
  DEMO_RESTAURANT_SLUG,
  DEMO_SALES_LIST,
  DEMO_SALES_OVERVIEW,
  DEMO_TABLES,
  DEMO_TRACKING_TOKEN,
  DEMO_USER_ID,
  createDemoSessionObject,
} from "./local-demo-data";

const FOOD360_ROOT = "J:\\Mis proyectos\\food360";
const VIDEOS_AI_ROOT = path.resolve(__dirname, "..", "..", "..");
const CAPTURES_DIR = path.join(VIDEOS_AI_ROOT, "public", "projects", "food360", "captures");
const FETCH_PRELOAD = path.join(
  VIDEOS_AI_ROOT,
  "scripts",
  "projects",
  "food360",
  "local-fetch-intercept.cjs",
);

const MOCK_PORT = 4199;
const CLIENT_PORT = 3010;
const ADMIN_PORT = 3011;

function resolveMockPayload(
  rawPathname: string,
  method: string,
  searchParams: URLSearchParams,
): { status: number; body: unknown } {
  const pathname = rawPathname.replace(/^\/api\/v1/, "");

  // Supabase Auth
  if (pathname === "/auth/v1/user") {
    return { status: 200, body: createDemoSessionObject().user };
  }
  if (pathname === "/auth/v1/token") {
    return { status: 200, body: createDemoSessionObject() };
  }

  // Supabase PostgREST (usado por DashboardLayout SSR, Login y realtime fallbacks)
  if (pathname === "/rest/v1/restaurant_members") {
    return {
      status: 200,
      body: [
        {
          id: "cccccccc-cccc-4ccc-8ccc-ccccccccc001",
          restaurant_id: DEMO_RESTAURANT_ID,
          role: "admin",
          is_active: true,
          created_at: "2026-01-01T00:00:00.000Z",
        },
      ],
    };
  }
  if (pathname === "/rest/v1/profiles") {
    return {
      status: 200,
      body: { active_restaurant_id: DEMO_RESTAURANT_ID },
    };
  }
  if (pathname === "/rest/v1/platform_admins") {
    return { status: 200, body: null };
  }
  if (pathname.startsWith("/rest/v1/rpc/")) {
    return { status: 200, body: { ok: true } };
  }
  if (pathname.startsWith("/rest/v1/")) {
    return { status: 200, body: [] };
  }

  // Admin API
  if (pathname === "/profile/me") {
    return { status: 200, body: { success: true, data: DEMO_PROFILE } };
  }
  if (pathname === "/dashboard/summary") {
    return {
      status: 200,
      body: { success: true, data: DEMO_DASHBOARD_SUMMARY },
    };
  }
  if (pathname === "/dashboard/preferences") {
    return {
      status: 200,
      body: {
        success: true,
        data: {
          layout: {
            widgets: [
              { id: "sales", size: "small" },
              { id: "orders", size: "small" },
              { id: "average-ticket", size: "small" },
              { id: "sales-chart", size: "wide" },
              { id: "order-status", size: "small" },
              { id: "table-occupancy", size: "small" },
              { id: "popular-items", size: "wide" },
              { id: "recent-orders", size: "wide" },
            ],
          },
          updatedAt: null,
        },
      },
    };
  }
  if (pathname === "/orders") {
    return { status: 200, body: { success: true, data: DEMO_ORDERS } };
  }
  if (pathname.startsWith("/orders/")) {
    return { status: 200, body: { success: true, data: DEMO_ORDERS[0] } };
  }
  if (pathname === "/tables") {
    return { status: 200, body: { success: true, data: DEMO_TABLES } };
  }
  if (pathname === "/products") {
    return { status: 200, body: { success: true, data: DEMO_PRODUCTS } };
  }
  if (pathname === "/sales/overview") {
    return {
      status: 200,
      body: { success: true, data: DEMO_SALES_OVERVIEW },
    };
  }
  if (pathname === "/sales") {
    return { status: 200, body: DEMO_SALES_LIST };
  }
  if (pathname === "/notifications/unread-count") {
    return {
      status: 200,
      body: { success: true, data: { unreadCount: 2 } },
    };
  }
  if (pathname === "/notifications/push/vapid-public-key") {
    return {
      status: 200,
      body: { success: true, data: { enabled: true, publicKey: "demo-vapid-key" } },
    };
  }
  if (pathname === "/notifications/push/status") {
    return {
      status: 200,
      body: { success: true, data: { enabled: true, subscribed: true, count: 1 } },
    };
  }
  if (pathname === "/notifications") {
    return {
      status: 200,
      body: {
        success: true,
        data: DEMO_NOTIFICATIONS,
        unreadCount: 2,
        pagination: {
          limit: Number(searchParams.get("limit") || 20),
          offset: Number(searchParams.get("offset") || 0),
          total: DEMO_NOTIFICATIONS.length,
          hasMore: false,
        },
      },
    };
  }

  // Public Client API
  if (
    pathname === `/public/restaurants/${DEMO_RESTAURANT_SLUG}` ||
    pathname === `/public/restaurants/by-public-id/${DEMO_RESTAURANT_PUBLIC_ID}`
  ) {
    return {
      status: 200,
      body: { success: true, data: DEMO_PUBLIC_RESTAURANT },
    };
  }
  if (
    pathname === `/public/restaurants/${DEMO_RESTAURANT_SLUG}/menu` ||
    pathname === `/public/restaurants/${DEMO_RESTAURANT_PUBLIC_ID}/menu`
  ) {
    return {
      status: 200,
      body: {
        success: true,
        data: DEMO_PUBLIC_MENU,
      },
    };
  }
  if (pathname.includes("/public/orders/")) {
    return {
      status: 200,
      body: {
        success: true,
        data: {
          order_id: DEMO_ORDER_ID,
          public_order_code: DEMO_ORDER_CODE,
          status: "IN_PROGRESS",
          origin: "DINE_IN",
          table_number: 4,
          total_amount: 54.0,
          currency_snapshot: "USD",
          item_count: 3,
          created_at: DEMO_ORDERS[0].created_at,
          updated_at: DEMO_ORDERS[0].updated_at,
          items: DEMO_ORDERS[0].order_items.map((item) => ({
            product_id: item.product_id,
            product_name: item.product_name,
            quantity: item.quantity,
            unit_price: item.unit_price,
            subtotal: item.quantity * item.unit_price,
          })),
        },
      },
    };
  }

  if (method === "OPTIONS") {
    return { status: 204, body: null };
  }

  return { status: 200, body: { success: true, data: [] } };
}

function startMockServer(): Promise<http.Server> {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = new URL(req.url || "/", `http://127.0.0.1:${MOCK_PORT}`);
      const origin = req.headers.origin || "*";
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader(
        "Access-Control-Allow-Headers",
        "authorization, content-type, apikey, x-client-info, x-food360-restaurant-id, x-supabase-api-version",
      );
      res.setHeader(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, PATCH, DELETE, OPTIONS",
      );

      if (req.method === "OPTIONS") {
        res.statusCode = 204;
        res.end();
        return;
      }

      const { status, body } = resolveMockPayload(
        url.pathname,
        req.method || "GET",
        url.searchParams,
      );
      res.statusCode = status;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(body === null ? "" : JSON.stringify(body));
    });

    server.listen(MOCK_PORT, "127.0.0.1", () => {
      console.log(`[mock] Servidor local demo activo en http://127.0.0.1:${MOCK_PORT}`);
      resolve(server);
    });
  });
}

function spawnNextStart(appName: "client" | "admin", port: number): ChildProcess {
  const cwd = path.join(FOOD360_ROOT, "apps", appName);
  const nextBin = path.join(cwd, "node_modules", "next", "dist", "bin", "next");

  const child = spawn(
    process.execPath,
    ["-r", FETCH_PRELOAD, nextBin, "start", "-p", String(port), "-H", "127.0.0.1"],
    {
      cwd,
      env: {
        ...process.env,
        NODE_ENV: "production",
        VIDEOS_AI_MOCK_URL: `http://127.0.0.1:${MOCK_PORT}`,
        NEXT_PUBLIC_API_URL: `http://127.0.0.1:${MOCK_PORT}`,
        NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${MOCK_PORT}`,
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "local-demo-anon-key",
        NEXT_PUBLIC_PUBLIC_APP_URL: `http://127.0.0.1:${CLIENT_PORT}`,
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );

  child.stderr?.on("data", (chunk: Buffer) => {
    const text = chunk.toString().trim();
    if (text && !text.includes("ExperimentalWarning")) {
      console.log(`[${appName}:err] ${text.slice(0, 240)}`);
    }
  });

  return child;
}

async function waitForHttp(url: string, timeoutMs = 30_000): Promise<void> {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {
      // esperar
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timeout esperando servidor local en ${url}`);
}

async function attachOfflineRoutes(context: BrowserContext): Promise<{ getDetectedRef: () => string | null }> {
  let detectedSupabaseRef: string | null = null;

  await context.route("**/*", async (route) => {
    const req = route.request();
    const urlStr = req.url();
    const parsed = new URL(urlStr);

    // Permitir peticiones locales a las apps Next.js (client:3010 y admin:3011)
    if (
      (parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost") &&
      (parsed.port === String(CLIENT_PORT) || parsed.port === String(ADMIN_PORT))
    ) {
      await route.continue();
      return;
    }

    // Permitir imágenes estáticas de demostración ya definidas en apps/client/src/data/menu.ts
    if (parsed.hostname === "images.unsplash.com") {
      try {
        await route.continue();
      } catch {
        await route.abort();
      }
      return;
    }

    // Detectar el project ref embebido en el bundle para inyectar la cookie de sesión local demo
    if (parsed.hostname.endsWith(".supabase.co")) {
      detectedSupabaseRef = parsed.hostname.split(".")[0];
    }

    // Bloquear/resolver cualquier petición API o Supabase localmente (cero tráfico externo)
    const { status, body } = resolveMockPayload(
      parsed.pathname,
      req.method(),
      parsed.searchParams,
    );

    await route.fulfill({
      status,
      contentType: "application/json; charset=utf-8",
      headers: {
        "access-control-allow-origin": "*",
        "access-control-allow-credentials": "true",
      },
      body: body === null ? "" : JSON.stringify(body),
    });
  });

  return {
    getDetectedRef: () => detectedSupabaseRef,
  };
}

async function seedAdminSessionCookies(
  context: BrowserContext,
  refs: string[],
): Promise<void> {
  const sessionJson = JSON.stringify(createDemoSessionObject());
  const encoded = `base64-${Buffer.from(sessionJson, "utf-8").toString("base64url")}`;
  const uniqueRefs = Array.from(new Set(["127", "localhost", ...refs]));

  const cookies = uniqueRefs.map((ref) => ({
    name: `sb-${ref}-auth-token`,
    value: encoded,
    domain: "127.0.0.1",
    path: "/",
    httpOnly: false,
    secure: false,
    sameSite: "Lax" as const,
  }));

  await context.addCookies(cookies);
}

async function main() {
  fs.mkdirSync(CAPTURES_DIR, { recursive: true });

  const mockServer = await startMockServer();
  const clientProc = spawnNextStart("client", CLIENT_PORT);
  const adminProc = spawnNextStart("admin", ADMIN_PORT);

  const cleanup = () => {
    try {
      clientProc.kill();
    } catch {}
    try {
      adminProc.kill();
    } catch {}
    try {
      mockServer.close();
    } catch {}
  };

  try {
    console.log("[capture] Esperando arranque local de apps/client y apps/admin (solo lectura)...");
    await Promise.all([
      waitForHttp(`http://127.0.0.1:${CLIENT_PORT}/menu`),
      waitForHttp(`http://127.0.0.1:${ADMIN_PORT}/login`),
    ]);
    console.log("[capture] Ambos servidores locales responden.");

    const browser = await chromium.launch({
      channel: "msedge",
      headless: true,
    });

    try {
      // =========================================================
      // 1. CAPTURAS DE EXPERIENCIA CLIENTE (apps/client — 390x844 @2x)
      // =========================================================
      const clientContext = await browser.newContext({
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 2,
        locale: "es-ES",
      });
      await attachOfflineRoutes(clientContext);
      const clientPage = await clientContext.newPage();

      // 1A. Hub público del restaurante (/[slug])
      console.log("[capture] Capturando client-hub-light.png...");
      await clientPage.goto(
        `http://127.0.0.1:${CLIENT_PORT}/${DEMO_RESTAURANT_SLUG}`,
        { waitUntil: "networkidle" },
      );
      await clientPage.evaluate(() => document.fonts.ready);
      await clientPage.waitForTimeout(700);
      await clientPage.screenshot({
        path: path.join(CAPTURES_DIR, "client-hub-light.png"),
      });

      // 1B. Carta digital (/[slug]/menu con tenant real y platos demo en español — altura larga para scroll fluido)
      console.log("[capture] Capturando client-menu-light.png...");
      await clientPage.setViewportSize({ width: 390, height: 1420 });
      await clientPage.goto(
        `http://127.0.0.1:${CLIENT_PORT}/${DEMO_RESTAURANT_SLUG}/menu`,
        { waitUntil: "networkidle" },
      );
      await clientPage.evaluate(() => document.fonts.ready);
      await clientPage.waitForTimeout(1800);
      await clientPage.screenshot({
        path: path.join(CAPTURES_DIR, "client-menu-light.png"),
      });

      // 1C. Carrito con productos reales agregados (/[slug]/cart)
      console.log("[capture] Capturando client-cart-light.png...");
      await clientPage.setViewportSize({ width: 390, height: 844 });
      await clientPage.evaluate(
        ({ publicId, products }) => {
          const cartKey = `food360:cart:v1:${publicId}`;
          const items = [
            {
              menuItem: {
                id: products[0].id,
                name: products[0].name,
                description: products[0].description,
                price: products[0].price,
                category: products[0].categoryId,
                image: products[0].image,
                available: true,
              },
              quantity: 1,
            },
            {
              menuItem: {
                id: products[1].id,
                name: products[1].name,
                description: products[1].description,
                price: products[1].price,
                category: products[1].categoryId,
                image: products[1].image,
                available: true,
              },
              quantity: 1,
            },
            {
              menuItem: {
                id: products[4].id,
                name: products[4].name,
                description: products[4].description,
                price: products[4].price,
                category: products[4].categoryId,
                image: products[4].image,
                available: true,
              },
              quantity: 1,
            },
          ];
          window.sessionStorage.setItem(cartKey, JSON.stringify(items));
        },
        {
          publicId: DEMO_RESTAURANT_PUBLIC_ID,
          products: DEMO_PUBLIC_MENU.products,
        },
      );
      await clientPage.goto(
        `http://127.0.0.1:${CLIENT_PORT}/${DEMO_RESTAURANT_SLUG}/cart`,
        { waitUntil: "networkidle" },
      );
      await clientPage.evaluate(() => document.fonts.ready);
      await clientPage.waitForTimeout(1200);
      await clientPage.screenshot({
        path: path.join(CAPTURES_DIR, "client-cart-light.png"),
      });

      // 1D. Seguimiento de pedido en tiempo real (/[slug]/order/[code])
      console.log("[capture] Capturando client-order-tracking.png...");
      await clientPage.evaluate(
        ({ publicId, code, orderId, token, createdAt }) => {
          const receiptKey = `food360:order-receipt:v2:${encodeURIComponent(publicId)}:${encodeURIComponent(code)}`;
          const payload = {
            order: {
              id: orderId,
              publicOrderCode: code,
              trackingToken: token,
              status: "IN_PROGRESS",
              origin: "DINE_IN",
              tableNumber: 4,
              currencySnapshot: "USD",
              total: 54.0,
              itemCount: 3,
              createdAt,
              customer: {
                nombre: "Sofía Morales",
                telefono: "+1 555-0104",
                cedula: "V-00000000",
              },
              items: [
                {
                  menuItemId: "55555555-5555-4555-8555-555555555001",
                  name: "Burrata con Chili Crunch",
                  quantity: 1,
                  unitPrice: 14.0,
                  subtotal: 14.0,
                },
                {
                  menuItemId: "55555555-5555-4555-8555-555555555002",
                  name: "Lomo a la Brasa",
                  quantity: 1,
                  unitPrice: 26.0,
                  subtotal: 26.0,
                },
                {
                  menuItemId: "55555555-5555-4555-8555-555555555005",
                  name: "Margarita Cítrica de la Casa",
                  quantity: 1,
                  unitPrice: 14.0,
                  subtotal: 14.0,
                },
              ],
            },
            scheduledForLocal: null,
          };
          window.sessionStorage.setItem(receiptKey, JSON.stringify(payload));
        },
        {
          publicId: DEMO_RESTAURANT_PUBLIC_ID,
          code: DEMO_ORDER_CODE,
          orderId: DEMO_ORDER_ID,
          token: DEMO_TRACKING_TOKEN,
          createdAt: DEMO_ORDERS[0].created_at,
        },
      );
      await clientPage.goto(
        `http://127.0.0.1:${CLIENT_PORT}/${DEMO_RESTAURANT_SLUG}/order/${DEMO_ORDER_CODE}`,
        { waitUntil: "networkidle" },
      );
      await clientPage.evaluate(() => document.fonts.ready);
      await clientPage.waitForTimeout(1000);
      await clientPage.screenshot({
        path: path.join(CAPTURES_DIR, "client-order-tracking.png"),
      });

      await clientContext.close();

      // =========================================================
      // 2. CAPTURAS DEL PANEL ADMINISTRATIVO (apps/admin — 1440x900 @2x)
      // =========================================================
      const adminContext = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 2,
        locale: "es-ES",
      });
      const { getDetectedRef } = await attachOfflineRoutes(adminContext);
      await seedAdminSessionCookies(adminContext, []);

      await adminContext.addInitScript((restaurantId) => {
        try {
          window.localStorage.setItem("food360.currentRestaurantId", restaurantId);
        } catch {}
      }, DEMO_RESTAURANT_ID);

      const adminPage = await adminContext.newPage();

      // Autenticación local de demostración a través del propio formulario de login de Food360 Admin
      // (100% interceptado hacia el servidor local 127.0.0.1:4199, cero conexiones externas)
      console.log("[capture] Iniciando sesión local demo en Admin...");
      await adminPage.goto(`http://127.0.0.1:${ADMIN_PORT}/login`, {
        waitUntil: "networkidle",
      });
      await adminPage.fill('input[type="email"]', "admin@bistro360.demo");
      await adminPage.fill('input[type="password"]', "demo-local-only");
      await Promise.all([
        adminPage.waitForURL((u) => !u.pathname.includes("/login"), {
          timeout: 15_000,
        }),
        adminPage.click('button[type="submit"]'),
      ]);
      const ref = getDetectedRef();
      if (ref) {
        console.log(`[capture] Sesión local establecida para ref ${ref}`);
      }
      await adminPage.waitForLoadState("networkidle");
      await adminPage.waitForTimeout(1000);

      const setAdminTheme = async (theme: "light" | "dark") => {
        await adminPage.evaluate((mode) => {
          try {
            window.localStorage.setItem("theme", mode);
            window.localStorage.setItem("food360-theme", mode);
          } catch {}
          document.documentElement.classList.toggle("dark", mode === "dark");
          document.documentElement.style.colorScheme = mode;
        }, theme);
        await adminPage.waitForTimeout(350);
      };

      // 2A. Dashboard principal (light)
      console.log("[capture] Capturando admin-dashboard-light.png...");
      await setAdminTheme("light");
      await adminPage.waitForTimeout(1200);
      await adminPage.screenshot({
        path: path.join(CAPTURES_DIR, "admin-dashboard-light.png"),
      });

      // 2B. Gestión de Órdenes (/orders — light)
      console.log("[capture] Capturando admin-orders-light.png...");
      await adminPage.goto(`http://127.0.0.1:${ADMIN_PORT}/orders`, {
        waitUntil: "networkidle",
      });
      await setAdminTheme("light");
      await adminPage.waitForTimeout(1200);
      await adminPage.screenshot({
        path: path.join(CAPTURES_DIR, "admin-orders-light.png"),
      });

      // 2C. Pantalla de Cocina KDS (/kds — dark)
      console.log("[capture] Capturando admin-kds-dark.png...");
      await adminPage.goto(`http://127.0.0.1:${ADMIN_PORT}/kds`, {
        waitUntil: "networkidle",
      });
      await setAdminTheme("dark");
      await adminPage.waitForTimeout(1200);
      await adminPage.screenshot({
        path: path.join(CAPTURES_DIR, "admin-kds-dark.png"),
      });

      // 2D. Mesas y QR (/tables — dark) + Modal QR abierto
      console.log("[capture] Capturando admin-tables-dark.png...");
      await adminPage.goto(`http://127.0.0.1:${ADMIN_PORT}/tables`, {
        waitUntil: "networkidle",
      });
      await setAdminTheme("dark");
      await adminPage.waitForTimeout(1200);
      await adminPage.screenshot({
        path: path.join(CAPTURES_DIR, "admin-tables-dark.png"),
      });

      console.log("[capture] Capturando admin-table-qr-modal.png...");
      const qrBtns = adminPage.locator('button:has-text("QR"), button[title*="QR"], button[aria-label*="QR"]');
      const qrCount = await qrBtns.count();
      if (qrCount > 0) {
        // Abrir QR de Mesa #4 si existe (continuidad con pedido F360-004821), o primera mesa disponible
        await qrBtns.nth(Math.min(3, qrCount - 1)).click();
        await adminPage.waitForTimeout(700);
        await adminPage.screenshot({
          path: path.join(CAPTURES_DIR, "admin-table-qr-modal.png"),
        });
      }

      // 2E. Analítica de Ventas (/sales — light)
      console.log("[capture] Capturando admin-sales-light.png...");
      await adminPage.goto(`http://127.0.0.1:${ADMIN_PORT}/sales`, {
        waitUntil: "networkidle",
      });
      await setAdminTheme("light");
      await adminPage.waitForTimeout(1400);
      await adminPage.screenshot({
        path: path.join(CAPTURES_DIR, "admin-sales-light.png"),
      });

      // 2F. Centro de Notificaciones (/notifications — light)
      console.log("[capture] Capturando admin-notifications-light.png...");
      await adminPage.goto(`http://127.0.0.1:${ADMIN_PORT}/notifications`, {
        waitUntil: "networkidle",
      });
      await setAdminTheme("light");
      await adminPage.waitForTimeout(1200);
      await adminPage.screenshot({
        path: path.join(CAPTURES_DIR, "admin-notifications-light.png"),
      });

      await adminContext.close();
    } finally {
      await browser.close();
    }

    console.log("[capture] Capturas completadas en public/captures/");
  } finally {
    cleanup();
  }
}

main().catch((err) => {
  console.error("[capture] Error:", err);
  process.exit(1);
});
