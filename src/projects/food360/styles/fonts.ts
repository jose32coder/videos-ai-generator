import { continueRender, delayRender, staticFile } from "remotion";

let fontsLoaded = false;
let loadingPromise: Promise<void> | null = null;

/**
 * Carga determinista y 100% local de Plus Jakarta Sans y Playfair Display
 * desde los archivos .woff2 obtenidos de Food360 (public/fonts/), sin tráfico externo.
 */
export function ensureLocalFontsLoaded(): void {
  if (fontsLoaded || typeof window === "undefined" || typeof FontFace === "undefined") {
    return;
  }

  const handle = delayRender("Cargando tipografías locales de Food360");

  if (!loadingPromise) {
    const faces = [
      new FontFace(
        "Plus Jakarta Sans",
        `url(${staticFile("projects/food360/fonts/plus-jakarta-sans-latin.woff2")}) format("woff2")`,
        {
          weight: "200 800",
          style: "normal",
          unicodeRange:
            "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
        },
      ),
      new FontFace(
        "Plus Jakarta Sans",
        `url(${staticFile("projects/food360/fonts/plus-jakarta-sans-latin-ext.woff2")}) format("woff2")`,
        {
          weight: "200 800",
          style: "normal",
          unicodeRange:
            "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
        },
      ),
      new FontFace(
        "Playfair Display",
        `url(${staticFile("projects/food360/fonts/playfair-display-latin.woff2")}) format("woff2")`,
        {
          weight: "400 900",
          style: "normal",
          unicodeRange:
            "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
        },
      ),
      new FontFace(
        "Playfair Display",
        `url(${staticFile("projects/food360/fonts/playfair-display-latin-ext.woff2")}) format("woff2")`,
        {
          weight: "400 900",
          style: "normal",
          unicodeRange:
            "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
        },
      ),
    ];

    loadingPromise = Promise.all(
      faces.map(async (face) => {
        const loaded = await face.load();
        document.fonts.add(loaded);
      }),
    )
      .then(() => document.fonts.ready)
      .then(() => {
        fontsLoaded = true;
      });
  }

  loadingPromise
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error("Error cargando fuentes locales:", err);
      continueRender(handle);
    });
}
