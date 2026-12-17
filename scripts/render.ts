import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  expandFormatSelection,
  type FormatSelection,
  type VideoFormatKey,
} from "../src/core/formats";

const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "out");
const ENTRY = "src/index.ts";

function toPascalCase(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function runRemotion(args: string[]): void {
  const cliJs = path.join(
    ROOT,
    "node_modules",
    "@remotion",
    "cli",
    "remotion-cli.js",
  );
  console.log(`\n[render] Ejecutando: remotion ${args.join(" ")}`);
  execFileSync(process.execPath, [cliJs, ...args], {
    cwd: ROOT,
    stdio: "inherit",
  });
}

function getFlag(name: string): string | undefined {
  const prefix = `--${name}=`;
  const match = process.argv.find((arg) => arg.startsWith(prefix));
  return match ? match.slice(prefix.length) : undefined;
}

function hasFlag(name: string): boolean {
  return process.argv.includes(`--${name}`);
}

function resolveCompositionId(projectSlug: string, format: VideoFormatKey): string {
  // Compatibilidad exacta con los IDs maestros de Food360 (16:9 y 9:16)
  if (projectSlug === "food360" && format === "16x9") {
    return "Food360Promo";
  }
  if (projectSlug === "food360" && format === "9x16") {
    return "Food360Promo-9x16";
  }
  return `${toPascalCase(projectSlug)}-${format}`;
}

function buildPropsArg(): string | null {
  const props: Record<string, boolean | string> = {};
  if (hasFlag("no-subtitles")) props.showSubtitles = false;
  if (hasFlag("subtitles")) props.showSubtitles = true;
  if (hasFlag("with-voice")) props.enableVoiceover = true;
  const voiceVariant = getFlag("voice-variant");
  if (voiceVariant === "male" || voiceVariant === "female") {
    props.voiceVariant = voiceVariant;
  }
  if (Object.keys(props).length === 0) return null;
  return JSON.stringify(props);
}

function renderFood360LegacyMode(mode: string): boolean {
  if (mode === "--stills-v2" || mode === "--stills") {
    const stillsDir = path.join(OUT_DIR, "stills-v2");
    fs.mkdirSync(stillsDir, { recursive: true });
    const checkpoints: Array<{ name: string; frame: number }> = [
      { name: "01-intro-hook", frame: 45 },
      { name: "02-intro-brand-reveal", frame: 138 },
      { name: "03-client-hub-3d", frame: 224 },
      { name: "04-client-menu-parallax", frame: 300 },
      { name: "05-client-cart-confirm", frame: 422 },
      { name: "06-orders-sync-curve", frame: 522 },
      { name: "07-orders-focus-card", frame: 590 },
      { name: "08-kds-col2-focus", frame: 798 },
      { name: "09-tables-mesa4-focus", frame: 922 },
      { name: "10-tables-qr-scan", frame: 982 },
      { name: "11-dashboard-kpi-parallax", frame: 1082 },
      { name: "12-sales-focus", frame: 1196 },
      { name: "13-notifications-split-3d", frame: 1296 },
      { name: "14-outro-3d-arc", frame: 1412 },
      { name: "15-outro-brand-halo", frame: 1555 },
    ];
    for (const cp of checkpoints) {
      runRemotion([
        "still",
        ENTRY,
        "Food360Promo",
        path.join(stillsDir, `${cp.name}.png`),
        `--frame=${cp.frame}`,
        "--gl=angle",
      ]);
    }
    return true;
  }

  if (mode === "--preview-v2" || mode === "--preview") {
    runRemotion([
      "render",
      ENTRY,
      "Food360Promo",
      path.join(OUT_DIR, "food360-promo-preview-v2-540p.mp4"),
      "--codec=h264",
      "--pixel-format=yuv420p",
      "--scale=0.5",
      "--crf=26",
      "--gl=angle",
    ]);
    return true;
  }

  if (mode === "--final-v2" || mode === "--final") {
    runRemotion([
      "render",
      ENTRY,
      "Food360Promo",
      path.join(OUT_DIR, "food360-promo-1080p-v2.mp4"),
      "--codec=h264",
      "--pixel-format=yuv420p",
      "--crf=18",
      "--audio-codec=aac",
      "--audio-bitrate=192k",
      "--gl=angle",
    ]);
    return true;
  }

  return false;
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  // Compatibilidad directa con los scripts de acceso rápido de Food360
  const firstArg = process.argv[2];
  if (firstArg && !getFlag("project") && renderFood360LegacyMode(firstArg)) {
    return;
  }

  const projectSlug = getFlag("project") || "food360";
  const formatArg = (getFlag("format") || "16x9") as FormatSelection;
  const quality = (getFlag("quality") || "preview") as "stills" | "preview" | "final";
  const formats = expandFormatSelection(formatArg);
  const propsJson = buildPropsArg();

  const voiceVariant = getFlag("voice-variant");
  const voiceSuffix =
    voiceVariant === "male"
      ? "-caballero"
      : voiceVariant === "female"
        ? "-mujer"
        : "";

  for (const fmt of formats) {
    const compId = resolveCompositionId(projectSlug, fmt);
    const projectFormatOutDir = path.join(OUT_DIR, projectSlug, fmt);
    fs.mkdirSync(projectFormatOutDir, { recursive: true });

    const commonPropsArgs = propsJson ? [`--props=${propsJson}`] : [];

    if (quality === "stills") {
      const stillsDir = path.join(projectFormatOutDir, "stills");
      fs.mkdirSync(stillsDir, { recursive: true });
      for (const frame of [30, 180, 360]) {
        runRemotion([
          "still",
          ENTRY,
          compId,
          path.join(stillsDir, `frame-${frame}.png`),
          `--frame=${frame}`,
          "--gl=angle",
          ...commonPropsArgs,
        ]);
      }
      continue;
    }

    if (quality === "preview") {
      const outPath = path.join(
        projectFormatOutDir,
        `${projectSlug}-${fmt}${voiceSuffix}-preview.mp4`,
      );
      runRemotion([
        "render",
        ENTRY,
        compId,
        outPath,
        "--codec=h264",
        "--pixel-format=yuv420p",
        "--scale=0.5",
        "--crf=26",
        "--gl=angle",
        ...commonPropsArgs,
      ]);
      continue;
    }

    if (quality === "final") {
      const outPath = path.join(
        projectFormatOutDir,
        `${projectSlug}-${fmt}${voiceSuffix}-final.mp4`,
      );
      runRemotion([
        "render",
        ENTRY,
        compId,
        outPath,
        "--codec=h264",
        "--pixel-format=yuv420p",
        "--crf=18",
        "--audio-codec=aac",
        "--audio-bitrate=192k",
        "--gl=angle",
        ...commonPropsArgs,
      ]);
    }
  }

  console.log(
    `\n[render] Render completado para proyecto="${projectSlug}" formatos=[${formats.join(", ")}] calidad="${quality}".`,
  );
}

main();
