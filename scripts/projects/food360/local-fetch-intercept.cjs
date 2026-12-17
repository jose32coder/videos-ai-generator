// Preload solo para procesos locales de captura (videos-ai).
// Redirige cualquier fetch saliente desde Next.js SSR hacia el servidor local de demostración (127.0.0.1:4199)
// para garantizar cero tráfico a Supabase o servicios externos durante la captura.
const MOCK_BASE = process.env.VIDEOS_AI_MOCK_URL || "http://127.0.0.1:4199";
const originalFetch = globalThis.fetch;

if (typeof originalFetch === "function") {
  globalThis.fetch = async function interceptedFetch(input, init) {
    try {
      const rawUrl =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.toString()
            : input && typeof input.url === "string"
              ? input.url
              : "";

      if (rawUrl && /^https?:\/\//i.test(rawUrl)) {
        const parsed = new URL(rawUrl);
        const isNextApp =
          (parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost") &&
          (parsed.port === "3010" || parsed.port === "3011");
        const isStaticDemoFoodPhoto = parsed.hostname === "images.unsplash.com";

        if (!isNextApp && !isStaticDemoFoodPhoto) {
          const redirected = `${MOCK_BASE}${parsed.pathname}${parsed.search}`;
          const headers = new Headers(
            (init && init.headers) ||
              (typeof input === "object" && input && "headers" in input ? input.headers : undefined),
          );
          headers.set("x-original-host", parsed.host);

          if (typeof input === "object" && input && !(input instanceof URL)) {
            return originalFetch(redirected, {
              method: init?.method || input.method,
              headers,
              body: init?.body,
            });
          }
          return originalFetch(redirected, { ...init, headers });
        }
      }
    } catch {
      // Fallback seguro al fetch original solo si la URL no es parseable
    }
    return originalFetch(input, init);
  };
}
