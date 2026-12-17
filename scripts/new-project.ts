import fs from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import {
  expandFormatSelection,
  VIDEO_FORMATS,
  type FormatSelection,
  type VideoFormatKey,
} from "../src/core/formats";

const ROOT = path.resolve(__dirname, "..");

interface WizardAnswers {
  name: string;
  slug: string;
  pascalName: string;
  camelName: string;
  videoType: string;
  referenceRepo: string;
  formats: VideoFormatKey[];
  formatSelection: FormatSelection;
  durationSec: number;
  fps: 30 | 60;
  subtitlesByDefault: boolean;
  includeVoiceArch: boolean;
  include3D: boolean;
  accentColor: string;
  tagline: string;
}

function toSlug(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "nuevo-proyecto";
}

function toPascalCase(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function toCamelCase(pascal: string): string {
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

async function askWizard(): Promise<WizardAnswers> {
  const rl = createInterface({ input, output });
  try {
    console.log("\n========================================================");
    console.log("  VIDEOS-AI STUDIO — Asistente para Nuevo Proyecto");
    console.log("========================================================\n");

    const nameRaw = (await rl.question("1. Nombre comercial del proyecto (ej. Kora POS): ")).trim();
    const name = nameRaw || "Nuevo Producto";
    const suggestedSlug = toSlug(name);

    const slugRaw = (await rl.question(`2. Slug de carpeta [${suggestedSlug}]: `)).trim();
    const slug = toSlug(slugRaw || suggestedSlug);

    console.log("\n3. Tipo de video:");
    console.log("   1) Promo SaaS / Producto completo");
    console.log("   2) Demo de funcionalidad");
    console.log("   3) Lanzamiento de producto");
    console.log("   4) Anuncio corto / Ads");
    const typeChoice = (await rl.question("   Elige [1-4] [1]: ")).trim() || "1";
    const typeMap: Record<string, { label: string; defaultSec: number }> = {
      "1": { label: "Promo SaaS / Producto completo", defaultSec: 54 },
      "2": { label: "Demo de funcionalidad", defaultSec: 40 },
      "3": { label: "Lanzamiento de producto", defaultSec: 45 },
      "4": { label: "Anuncio corto / Ads", defaultSec: 25 },
    };
    const chosenType = typeMap[typeChoice] ?? typeMap["1"];

    const referenceRepo = (
      await rl.question(
        "\n4. Ruta local del repositorio de referencia (opcional, solo lectura) [ninguna]: ",
      )
    ).trim();

    console.log("\n5. Formatos de salida:");
    console.log("   1) 16:9 Horizontal (YouTube / Web / LinkedIn — 1920x1080)");
    console.log("   2) 9:16 Vertical (TikTok / Instagram Reels / Shorts — 1080x1920)");
    console.log("   3) Ambos: 16:9 + 9:16 (Horizontal y Vertical)");
    console.log("   4) 1:1 Cuadrado (Instagram Feed / LinkedIn — 1080x1080)");
    console.log("   5) Todos: 16:9 + 9:16 + 1:1");
    const fmtChoice = (await rl.question("   Elige [1-5] [3]: ")).trim() || "3";
    const fmtMap: Record<string, FormatSelection> = {
      "1": "16x9",
      "2": "9x16",
      "3": "both",
      "4": "1x1",
      "5": "all",
    };
    const formatSelection = fmtMap[fmtChoice] ?? "both";
    const formats = expandFormatSelection(formatSelection);

    const durRaw = (
      await rl.question(`\n6. Duración objetivo en segundos [${chosenType.defaultSec}]: `)
    ).trim();
    const durationSec = Math.max(12, Math.min(180, Number(durRaw) || chosenType.defaultSec));

    const fpsRaw = (await rl.question("7. FPS (30 o 60) [30]: ")).trim();
    const fps: 30 | 60 = fpsRaw === "60" ? 60 : 30;

    const subRaw = (await rl.question("8. ¿Activar subtítulos por defecto? (S/n) [S]: "))
      .trim()
      .toLowerCase();
    const subtitlesByDefault = subRaw !== "n" && subRaw !== "no";

    const voRaw = (
      await rl.question("9. ¿Preparar arquitectura de narración TTS + ducking? (S/n) [S]: ")
    )
      .trim()
      .toLowerCase();
    const includeVoiceArch = voRaw !== "n" && voRaw !== "no";

    const r3fRaw = (
      await rl.question("10. ¿Incluir soporte para escenas 3D con React Three Fiber? (s/N) [N]: ")
    )
      .trim()
      .toLowerCase();
    const include3D = r3fRaw === "s" || r3fRaw === "si" || r3fRaw === "sí" || r3fRaw === "y";

    const accentRaw = (
      await rl.question("11. Color de acento de marca en HEX [#2563EB]: ")
    ).trim();
    const accentColor = /^#[0-9a-fA-F]{6}$/.test(accentRaw) ? accentRaw : "#2563EB";

    const taglineRaw = (
      await rl.question(`12. Tagline o propuesta principal [Presentamos ${name}.]: `)
    ).trim();
    const tagline = taglineRaw || `Presentamos ${name}.`;

    const pascalName = toPascalCase(slug);
    return {
      name,
      slug,
      pascalName,
      camelName: toCamelCase(pascalName),
      videoType: chosenType.label,
      referenceRepo,
      formats,
      formatSelection,
      durationSec,
      fps,
      subtitlesByDefault,
      includeVoiceArch,
      include3D,
      accentColor,
      tagline,
    };
  } finally {
    rl.close();
  }
}

function parseNonInteractiveArgs(): WizardAnswers | null {
  const jsonArg = process.argv.find((a) => a.startsWith("--config="));
  if (!jsonArg) return null;
  const raw = JSON.parse(jsonArg.slice("--config=".length)) as Partial<WizardAnswers> & {
    name: string;
    formatSelection?: FormatSelection;
  };
  const slug = toSlug(raw.slug || raw.name);
  const pascalName = toPascalCase(slug);
  const formatSelection = raw.formatSelection ?? "both";
  return {
    name: raw.name,
    slug,
    pascalName,
    camelName: toCamelCase(pascalName),
    videoType: raw.videoType ?? "Promo SaaS / Producto completo",
    referenceRepo: raw.referenceRepo ?? "",
    formatSelection,
    formats: expandFormatSelection(formatSelection),
    durationSec: raw.durationSec ?? 30,
    fps: raw.fps === 60 ? 60 : 30,
    subtitlesByDefault: raw.subtitlesByDefault ?? true,
    includeVoiceArch: raw.includeVoiceArch ?? true,
    include3D: raw.include3D ?? false,
    accentColor: raw.accentColor ?? "#2563EB",
    tagline: raw.tagline ?? `Presentamos ${raw.name}.`,
  };
}

function writeFileSafe(filePath: string, content: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, "utf8");
}

function scaffoldProject(ans: WizardAnswers): void {
  const srcDir = path.join(ROOT, "src", "projects", ans.slug);
  const pubDir = path.join(ROOT, "public", "projects", ans.slug);
  const docsDir = path.join(ROOT, "projects-docs", ans.slug);

  if (fs.existsSync(srcDir)) {
    throw new Error(`Ya existe un proyecto en src/projects/${ans.slug}`);
  }

  // Cálculo exacto de 3 escenas base con 2 transiciones de 15 frames
  const transitionFrames = 15;
  const totalNetFrames = ans.durationSec * ans.fps;
  const totalGrossFrames = totalNetFrames + 2 * transitionFrames;
  const introFrames = Math.round(totalGrossFrames * 0.22);
  const outroFrames = Math.round(totalGrossFrames * 0.24);
  const showcaseFrames = totalGrossFrames - introFrames - outroFrames;

  // 1. Public assets folders
  for (const sub of ["brand", "fonts", "captures", "audio", "audio/voice"]) {
    fs.mkdirSync(path.join(pubDir, sub), { recursive: true });
  }
  writeFileSafe(
    path.join(pubDir, "audio", "voice", "README.txt"),
    `Coloca aquí los clips de voz de ${ans.name} (scene01.mp3, scene02.mp3, scene03.mp3).\n`,
  );
  writeFileSafe(
    path.join(pubDir, "README.txt"),
    `Recursos de entrada del proyecto ${ans.name}:\n- brand/: logotipos SVG/PNG\n- captures/: capturas reales de la aplicación\n- fonts/: tipografías locales .woff2\n- audio/: música instrumental licenciada y voice/\n`,
  );

  // 2. styles/theme.ts
  writeFileSafe(
    path.join(srcDir, "styles", "theme.ts"),
    `export const PROJECT_COLORS = {
  dark: {
    bg: "#0A0A0A",
    surface: "#141414",
    border: "#262626",
    textPrimary: "#FAFAFA",
    textMuted: "#A3A3A3",
    accent: "${ans.accentColor}",
  },
  light: {
    bg: "#FAFAFA",
    surface: "#FFFFFF",
    border: "#E5E5E5",
    textPrimary: "#171717",
    textMuted: "#737373",
    accent: "${ans.accentColor}",
  },
} as const;

export const PROJECT_FONT =
  '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
`,
  );

  // 3. styles/timeline.ts
  writeFileSafe(
    path.join(srcDir, "styles", "timeline.ts"),
    `export const PROJECT_FPS = ${ans.fps};
export const TRANSITION_FRAMES = ${transitionFrames};

export const SCENES = {
  intro: { id: "${ans.pascalName}Scene01Intro", durationInFrames: ${introFrames} },
  showcase: { id: "${ans.pascalName}Scene02Showcase", durationInFrames: ${showcaseFrames} },
  outro: { id: "${ans.pascalName}Scene03Outro", durationInFrames: ${outroFrames} },
} as const;

export const SCENE_SEQUENCE = [SCENES.intro, SCENES.showcase, SCENES.outro] as const;
export const TOTAL_DURATION_FRAMES =
  SCENE_SEQUENCE.reduce((acc, s) => acc + s.durationInFrames, 0) -
  (SCENE_SEQUENCE.length - 1) * TRANSITION_FRAMES;
`,
  );

  // 4. audio/voiceover.ts
  const s2Start = introFrames - transitionFrames;
  const s3Start = introFrames + showcaseFrames - 2 * transitionFrames;
  writeFileSafe(
    path.join(srcDir, "audio", "voiceover.ts"),
    `import type { SubtitleCue, VoiceoverSegment } from "../../../core/types";

export const PROJECT_VOICEOVER_SEGMENTS: readonly VoiceoverSegment[] = [
  {
    id: "${ans.slug}-vo-01",
    scene: 1,
    audioFile: "projects/${ans.slug}/audio/voice/scene01.mp3",
    startFrame: 10,
    durationFrames: ${Math.max(45, introFrames - 30)},
    fullText: "${ans.tagline}",
  },
  {
    id: "${ans.slug}-vo-02",
    scene: 2,
    audioFile: "projects/${ans.slug}/audio/voice/scene02.mp3",
    startFrame: ${s2Start + 10},
    durationFrames: ${Math.max(60, showcaseFrames - 30)},
    fullText: "Descubre cómo ${ans.name} transforma tu flujo de trabajo en tiempo real.",
  },
  {
    id: "${ans.slug}-vo-03",
    scene: 3,
    audioFile: "projects/${ans.slug}/audio/voice/scene03.mp3",
    startFrame: ${s3Start + 10},
    durationFrames: ${Math.max(45, outroFrames - 45)},
    fullText: "${ans.name}. ${ans.tagline}",
  },
] as const;

export const PROJECT_SUBTITLE_CUES: readonly SubtitleCue[] = [
  {
    id: "${ans.slug}-sub-01",
    startFrame: 10,
    endFrame: ${Math.max(50, introFrames - 20)},
    text: "${ans.tagline}",
    sceneTheme: "dark",
  },
  {
    id: "${ans.slug}-sub-02",
    startFrame: ${s2Start + 10},
    endFrame: ${s3Start - 10},
    text: "Descubre cómo ${ans.name} transforma tu flujo de trabajo.",
    sceneTheme: "light",
  },
  {
    id: "${ans.slug}-sub-03",
    startFrame: ${s3Start + 10},
    endFrame: ${totalNetFrames - 18},
    text: "${ans.name}. ${ans.tagline}",
    sceneTheme: "dark",
  },
] as const;
`,
  );

  // 5. Responsive Scenes (16:9, 9:16 y 1:1 listos desde el primer minuto)
  writeFileSafe(
    path.join(srcDir, "scenes", "Scene01Intro.tsx"),
    `import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { clampedInterpolate, editorialSpring } from "../../../core/animations/motion";
import { KineticHeadline } from "../../../core/components/KineticTypography";
import { useVideoFormat } from "../../../core/formats";
import { PROJECT_COLORS, PROJECT_FONT } from "../styles/theme";

export const Scene01Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const format = useVideoFormat();
  const isPortrait = format.orientation === "portrait";

  const fadeIn = clampedInterpolate(frame, [0, 14], [0, 1]);
  const lineW = clampedInterpolate(frame, [18, 46], [0, 140]);
  const badgeSpring = editorialSpring(frame, fps, 6);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PROJECT_COLORS.dark.bg,
        opacity: fadeIn,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: \`\${format.safeArea.top}px \${format.safeArea.right}px \${format.safeArea.bottom}px \${format.safeArea.left}px\`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: \`radial-gradient(circle at 50% 48%, \${PROJECT_COLORS.dark.accent}28 0%, rgba(10,10,10,0) 64%)\`,
        }}
      />
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            opacity: badgeSpring,
            marginBottom: 20,
            fontFamily: PROJECT_FONT,
            fontSize: isPortrait ? 22 : 17,
            fontWeight: 700,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: PROJECT_COLORS.dark.accent,
          }}
        >
          ${ans.name}
        </div>
        <KineticHeadline
          title="${ans.tagline}"
          theme="dark"
          accentColor={PROJECT_COLORS.dark.accent}
          fontFamily={PROJECT_FONT}
          align="center"
          titleSize={isPortrait ? 68 : 64}
          maxWidth={isPortrait ? 880 : 1120}
        />
        <div
          style={{
            width: lineW,
            height: 3,
            borderRadius: 999,
            backgroundColor: PROJECT_COLORS.dark.accent,
            marginTop: 28,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
`,
  );

  writeFileSafe(
    path.join(srcDir, "scenes", "Scene02Showcase.tsx"),
    `import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { clampedInterpolate, editorialSpring } from "../../../core/animations/motion";
import { DeviceFrameDesktop } from "../../../core/components/DeviceFrameDesktop";
import { DeviceFramePhone } from "../../../core/components/DeviceFramePhone";
import { KineticHeadline } from "../../../core/components/KineticTypography";
import { useVideoFormat } from "../../../core/formats";
import { PROJECT_COLORS, PROJECT_FONT } from "../styles/theme";

/**
 * Escena demostrativa adaptable automáticamente a 16:9, 9:16 y 1:1.
 * Reemplaza el contenido interior del marco por tus capturas reales en public/projects/${ans.slug}/captures/.
 */
export const Scene02Showcase: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const format = useVideoFormat();
  const isPortrait = format.orientation === "portrait";
  const isSquare = format.orientation === "square";

  const cardSpring = editorialSpring(frame, fps, 8);
  const cardY = clampedInterpolate(cardSpring, [0, 1], [36, 0], (t) => t);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PROJECT_COLORS.light.bg,
        padding: \`\${format.safeArea.top}px \${format.safeArea.right}px \${format.safeArea.bottom}px \${format.safeArea.left}px\`,
        display: "flex",
        flexDirection: isPortrait ? "column" : "row",
        alignItems: "center",
        justifyContent: isPortrait ? "flex-start" : "space-between",
        gap: isPortrait ? 52 : 48,
      }}
    >
      <div style={{ flex: isPortrait ? "0 0 auto" : "0 0 42%" }}>
        <KineticHeadline
          kicker="Producto Real"
          title="Diseñado para tu operación diaria."
          caption="Agrega aquí las capturas reales en public/projects/${ans.slug}/captures/."
          theme="light"
          accentColor={PROJECT_COLORS.light.accent}
          fontFamily={PROJECT_FONT}
          align={isPortrait ? "center" : "left"}
          titleSize={isPortrait ? 54 : isSquare ? 44 : 54}
          maxWidth={isPortrait ? 860 : 620}
        />
      </div>

      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: cardSpring,
          transform: \`translateY(\${cardY}px)\`,
        }}
      >
        {isPortrait ? (
          <DeviceFramePhone width={420} height={880} variant="light">
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: PROJECT_FONT,
                color: PROJECT_COLORS.light.textMuted,
                fontSize: 20,
                padding: 32,
                textAlign: "center",
              }}
            >
              Captura móvil real de ${ans.name} (9:16)
            </div>
          </DeviceFramePhone>
        ) : (
          <DeviceFrameDesktop
            width={isSquare ? 500 : 860}
            height={isSquare ? 312 : 538}
            urlLabel="app.${ans.slug}.com"
            variant="light"
            fontFamily={PROJECT_FONT}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: PROJECT_FONT,
                color: PROJECT_COLORS.light.textMuted,
                fontSize: 22,
              }}
            >
              Captura desktop real de ${ans.name}
            </div>
          </DeviceFrameDesktop>
        )}
      </div>
    </AbsoluteFill>
  );
};
`,
  );

  writeFileSafe(
    path.join(srcDir, "scenes", "Scene03Outro.tsx"),
    `import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { clampedInterpolate, editorialSpring } from "../../../core/animations/motion";
import { useVideoFormat } from "../../../core/formats";
import { PROJECT_COLORS, PROJECT_FONT } from "../styles/theme";

export const Scene03Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const format = useVideoFormat();
  const isPortrait = format.orientation === "portrait";

  const logoSpring = editorialSpring(frame, fps, 8);
  const fadeOut = clampedInterpolate(
    frame,
    [durationInFrames - 18, durationInFrames],
    [1, 0],
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PROJECT_COLORS.dark.bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: \`\${format.safeArea.top}px \${format.safeArea.right}px \${format.safeArea.bottom}px \${format.safeArea.left}px\`,
      }}
    >
      <div
        style={{
          opacity: logoSpring * fadeOut,
          transform: \`scale(\${clampedInterpolate(logoSpring, [0, 1], [0.92, 1], (t) => t)})\`,
          textAlign: "center",
        }}
      >
        <h2
          style={{
            margin: 0,
            fontFamily: PROJECT_FONT,
            fontSize: isPortrait ? 84 : 76,
            fontWeight: 800,
            letterSpacing: "-0.03em",
            color: PROJECT_COLORS.dark.textPrimary,
          }}
        >
          ${ans.name}
        </h2>
        <p
          style={{
            margin: "18px 0 0 0",
            fontFamily: PROJECT_FONT,
            fontSize: isPortrait ? 34 : 32,
            fontWeight: 500,
            color: PROJECT_COLORS.dark.textMuted,
          }}
        >
          ${ans.tagline}
        </p>
      </div>
    </AbsoluteFill>
  );
};
`,
  );

  // 6. Master Composition
  writeFileSafe(
    path.join(srcDir, `${ans.pascalName}Promo.tsx`),
    `import React from "react";
import { AbsoluteFill } from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { SubtitleOverlay } from "../../core/components/SubtitleOverlay";
import { VoiceoverTrack } from "../../core/components/VoiceoverTrack";
import type { PromoBaseProps } from "../../core/types";
import {
  PROJECT_SUBTITLE_CUES,
  PROJECT_VOICEOVER_SEGMENTS,
} from "./audio/voiceover";
import { Scene01Intro } from "./scenes/Scene01Intro";
import { Scene02Showcase } from "./scenes/Scene02Showcase";
import { Scene03Outro } from "./scenes/Scene03Outro";
import { PROJECT_FONT } from "./styles/theme";
import { SCENES, TRANSITION_FRAMES } from "./styles/timeline";

const TIMING = linearTiming({ durationInFrames: TRANSITION_FRAMES });

export const ${ans.pascalName}Promo: React.FC<PromoBaseProps> = ({
  showSubtitles = ${ans.subtitlesByDefault},
  enableVoiceover = false,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0A0A" }}>
      <VoiceoverTrack
        segments={PROJECT_VOICEOVER_SEGMENTS}
        enabled={enableVoiceover}
      />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={SCENES.intro.durationInFrames}>
          <Scene01Intro />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={TIMING} />
        <TransitionSeries.Sequence durationInFrames={SCENES.showcase.durationInFrames}>
          <Scene02Showcase />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={TIMING} />
        <TransitionSeries.Sequence durationInFrames={SCENES.outro.durationInFrames}>
          <Scene03Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <SubtitleOverlay
        cues={PROJECT_SUBTITLE_CUES}
        enabled={showSubtitles}
        fontFamily={PROJECT_FONT}
      />
    </AbsoluteFill>
  );
};
`,
  );

  // 7. project.ts
  const compEntries = ans.formats
    .map(
      (fmt) => `    {
      id: "${ans.pascalName}-${fmt}",
      format: "${fmt}",
      component: ${ans.pascalName}Promo,
      defaultProps: {
        showSubtitles: ${ans.subtitlesByDefault},
        enableVoiceover: false,
      },
    }`,
    )
    .join(",\n");

  writeFileSafe(
    path.join(srcDir, "project.ts"),
    `import type { ProjectDefinition } from "../../core/types";
import { ${ans.pascalName}Promo } from "./${ans.pascalName}Promo";
import { Scene01Intro } from "./scenes/Scene01Intro";
import { Scene02Showcase } from "./scenes/Scene02Showcase";
import { Scene03Outro } from "./scenes/Scene03Outro";
import {
  PROJECT_FPS,
  SCENES,
  TOTAL_DURATION_FRAMES,
} from "./styles/timeline";

export const ${ans.camelName}Project: ProjectDefinition = {
  slug: "${ans.slug}",
  name: "${ans.name}",
  folderName: "${ans.pascalName}",
  fps: PROJECT_FPS,
  durationInFrames: TOTAL_DURATION_FRAMES,
  compositions: [
${compEntries}
  ],
  scenes: [
    { id: SCENES.intro.id, component: Scene01Intro, durationInFrames: SCENES.intro.durationInFrames },
    { id: SCENES.showcase.id, component: Scene02Showcase, durationInFrames: SCENES.showcase.durationInFrames },
    { id: SCENES.outro.id, component: Scene03Outro, durationInFrames: SCENES.outro.durationInFrames },
  ],
};
`,
  );

  // 8. Registrar automáticamente en src/projects/registry.ts
  const registryPath = path.join(ROOT, "src", "projects", "registry.ts");
  let registry = fs.readFileSync(registryPath, "utf8");
  const importLine = `import { ${ans.camelName}Project } from "./${ans.slug}/project";`;
  if (!registry.includes(importLine)) {
    registry = registry
      .replace("// <PROJECT_IMPORTS>", `${importLine}\n// <PROJECT_IMPORTS>`)
      .replace("// <PROJECT_LIST>", `${ans.camelName}Project,\n  // <PROJECT_LIST>`);
    fs.writeFileSync(registryPath, registry, "utf8");
  }

  // 9. Documentación inicial en projects-docs/<slug>/
  const formatLines = ans.formats
    .map((f) => `- **${VIDEO_FORMATS[f].label}** (${VIDEO_FORMATS[f].width}×${VIDEO_FORMATS[f].height}): ${VIDEO_FORMATS[f].platforms}`)
    .join("\n");

  writeFileSafe(
    path.join(docsDir, "creative-brief.md"),
    `# Brief Creativo — ${ans.name}

- **Slug**: \`${ans.slug}\`
- **Tipo de video**: ${ans.videoType}
- **Tagline**: ${ans.tagline}
- **Repositorio de referencia (solo lectura)**: ${ans.referenceRepo || "N/A"}
- **Duración objetivo**: ${ans.durationSec} segundos @ ${ans.fps} FPS (${totalNetFrames} frames)
- **Subtítulos por defecto**: ${ans.subtitlesByDefault ? "Sí" : "No"}
- **Arquitectura de voz TTS**: ${ans.includeVoiceArch ? "Preparada" : "Opcional"}
- **3D (React Three Fiber)**: ${ans.include3D ? "Sí" : "Opcional"}
- **Color de acento**: \`${ans.accentColor}\`

## Formatos configurados

${formatLines}
`,
  );

  writeFileSafe(
    path.join(docsDir, "storyboard.md"),
    `# Storyboard — ${ans.name} (${ans.durationSec} s / ${totalNetFrames} frames @ ${ans.fps} FPS)

| # | Escena | Duración bruta | Objetivo |
| - | --- | --- | --- |
| 1 | Apertura (\`Scene01Intro\`) | ${introFrames} f | Presentación de marca y propuesta de valor |
| 2 | Producto (\`Scene02Showcase\`) | ${showcaseFrames} f | Flujos y pantallas reales |
| 3 | Cierre (\`Scene03Outro\`) | ${outroFrames} f | Cierre de marca y recordación |
`,
  );

  writeFileSafe(
    path.join(docsDir, "asset-inventory.md"),
    `# Inventario de Recursos — ${ans.name}

Carpeta de entradas: \`public/projects/${ans.slug}/\`
- \`brand/\`: Logotipos oficiales en SVG/PNG
- \`captures/\`: Capturas reales \`@2x\` obtenidas con Playwright
- \`fonts/\`: Archivos \`.woff2\` locales con licencia
- \`audio/\`: Pista instrumental licenciada y carpeta \`voice/\` para narración
`,
  );

  console.log("\n========================================================");
  console.log(`  Proyecto "${ans.name}" creado correctamente.`);
  console.log("========================================================");
  console.log(`  Código:       src/projects/${ans.slug}/`);
  console.log(`  Entradas:     public/projects/${ans.slug}/`);
  console.log(`  Docs:         projects-docs/${ans.slug}/`);
  console.log(`  Formatos:     ${ans.formats.join(", ")}`);
  console.log("\nPróximos comandos útiles:");
  console.log("  pnpm run studio");
  console.log(
    `  pnpm run render -- --project=${ans.slug} --format=${ans.formatSelection} --quality=preview`,
  );
  console.log(
    `  pnpm run render -- --project=${ans.slug} --format=${ans.formatSelection} --quality=final\n`,
  );
}

async function main() {
  const answers = parseNonInteractiveArgs() ?? (await askWizard());
  scaffoldProject(answers);
}

main().catch((err) => {
  console.error("[new-project] Error:", err instanceof Error ? err.message : err);
  process.exit(1);
});
