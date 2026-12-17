import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { VoiceoverSegment } from "../src/core/types";

/**
 * Cliente CLI de ElevenLabs para videos-ai (optimizado para plan gratuito y de pago).
 *
 * Características:
 * - Lee credenciales locales desde `.env.local` (nunca commitear).
 * - `--check`: verifica conexión, cuota restante y calcula el costo exacto en caracteres (0 créditos).
 * - `--voices`: lista las voces disponibles en tu cuenta con filtros opcionales (0 créditos).
 * - `--sample`: genera únicamente la escena 1 (o `--scene=N`) para probar voz antes de generar todo.
 * - `--generate`: genera solo las escenas faltantes (usa `--force` para regenerar) y mide la duración real con ffprobe.
 * - Usa `mp3_44100_128` por defecto (compatible con el plan Free de ElevenLabs).
 */

const ROOT = path.resolve(__dirname, "..");
const API_BASE = "https://api.elevenlabs.io/v1";

function loadLocalEnv(): void {
  const candidates = [path.join(ROOT, ".env.local"), path.join(ROOT, ".env")];
  for (const envPath of candidates) {
    if (!fs.existsSync(envPath)) continue;
    const raw = fs.readFileSync(envPath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let value = trimmed.slice(eqIdx + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (key && !(key in process.env)) {
        process.env[key] = value;
      }
    }
  }
}

function getArg(prefix: string): string | undefined {
  const arg = process.argv.find((a) => a.startsWith(prefix));
  return arg ? arg.slice(prefix.length) : undefined;
}

function hasFlag(flag: string): boolean {
  return process.argv.includes(flag);
}

async function loadProjectSegments(projectSlug: string): Promise<{
  segments: readonly VoiceoverSegment[];
  fps: number;
}> {
  const voiceModulePath = path.join(
    ROOT,
    "src",
    "projects",
    projectSlug,
    "audio",
    "voiceover.ts",
  );
  if (!fs.existsSync(voiceModulePath)) {
    throw new Error(
      `No se encontró el archivo de locución para el proyecto "${projectSlug}" en:\n  ${voiceModulePath}`,
    );
  }

  const mod = (await import(pathToFileURL(voiceModulePath).href)) as Record<
    string,
    unknown
  >;
  const segmentsKey = Object.keys(mod).find(
    (k) => k.endsWith("VOICEOVER_SEGMENTS") && Array.isArray(mod[k]),
  );
  if (!segmentsKey) {
    throw new Error(
      `El archivo ${voiceModulePath} no exporta un arreglo *_VOICEOVER_SEGMENTS.`,
    );
  }

  // Intentar detectar FPS desde timeline.ts
  let fps = 30;
  const timelinePath = path.join(
    ROOT,
    "src",
    "projects",
    projectSlug,
    "styles",
    "timeline.ts",
  );
  if (fs.existsSync(timelinePath)) {
    const timelineMod = (await import(
      pathToFileURL(timelinePath).href
    )) as Record<string, unknown>;
    if (typeof timelineMod.VIDEO_FPS === "number") fps = timelineMod.VIDEO_FPS;
    else if (typeof timelineMod.PROJECT_FPS === "number")
      fps = timelineMod.PROJECT_FPS;
  }

  return {
    segments: mod[segmentsKey] as readonly VoiceoverSegment[],
    fps,
  };
}

function findFfprobeBinary(): string | null {
  const exeName = process.platform === "win32" ? "ffprobe.exe" : "ffprobe";
  const directDirs = [
    path.join(ROOT, "node_modules", "@remotion"),
    path.join(ROOT, "node_modules", ".pnpm"),
  ];

  // 1. Directo en node_modules/@remotion/compositor-*
  if (fs.existsSync(directDirs[0])) {
    for (const entry of fs.readdirSync(directDirs[0])) {
      if (!entry.startsWith("compositor-")) continue;
      const bin = path.join(directDirs[0], entry, exeName);
      if (fs.existsSync(bin)) return bin;
    }
  }

  // 2. Estructura pnpm: node_modules/.pnpm/@remotion+compositor-*
  if (fs.existsSync(directDirs[1])) {
    for (const entry of fs.readdirSync(directDirs[1])) {
      if (!entry.startsWith("@remotion+compositor-")) continue;
      const scopedDir = path.join(directDirs[1], entry, "node_modules", "@remotion");
      if (!fs.existsSync(scopedDir)) continue;
      for (const sub of fs.readdirSync(scopedDir)) {
        const bin = path.join(scopedDir, sub, exeName);
        if (fs.existsSync(bin)) return bin;
      }
    }
  }

  return exeName;
}

function measureAudioDurationSec(filePath: string): number | null {
  const ffprobe = findFfprobeBinary();
  if (!ffprobe) return null;
  try {
    const out = execFileSync(
      ffprobe,
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        filePath,
      ],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
    const sec = Number.parseFloat(out);
    return Number.isFinite(sec) ? sec : null;
  } catch {
    return null;
  }
}

function creditMultiplier(modelId: string): number {
  if (modelId.includes("flash") || modelId.includes("turbo")) return 0.5;
  return 1.0;
}

function printScriptCostSummary(
  projectSlug: string,
  segments: readonly VoiceoverSegment[],
  modelId: string,
  fps: number,
): number {
  const mult = creditMultiplier(modelId);
  let totalChars = 0;

  console.log(`\nGuion de locución — proyecto "${projectSlug}" (modelo: ${modelId})`);
  console.log("-----------------------------------------------------------------------");
  for (const seg of segments) {
    const textForTts = seg.ttsText ?? seg.fullText;
    const chars = textForTts.length;
    totalChars += chars;
    const outFile = path.join(ROOT, "public", seg.audioFile);
    const exists = fs.existsSync(outFile);
    const slotSec = (seg.durationFrames / fps).toFixed(2);
    const status = exists ? "[YA EXISTE]" : "[PENDIENTE]";
    console.log(
      `  Escena ${String(seg.scene).padStart(2, "0")} | ${String(chars).padStart(3, " ")} chars | ventana ${slotSec.padStart(5, " ")}s | ${status}`,
    );
  }
  const estCredits = Math.ceil(totalChars * mult);
  console.log("-----------------------------------------------------------------------");
  console.log(
    `  Total: ${totalChars} caracteres → ~${estCredits} créditos estimados (${mult === 0.5 ? "0.5x Flash/Turbo" : "1.0x Multilingual v2"})`,
  );
  return estCredits;
}

async function elevenLabsFetch(
  endpoint: string,
  apiKey: string,
  init?: RequestInit,
): Promise<Response> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...init,
    headers: {
      "xi-api-key": apiKey,
      ...(init?.headers ?? {}),
    },
  });
  return res;
}

async function handleCheck(
  apiKey: string | undefined,
  projectSlug: string,
  segments: readonly VoiceoverSegment[],
  modelId: string,
  fps: number,
): Promise<void> {
  const estCredits = printScriptCostSummary(projectSlug, segments, modelId, fps);

  if (!apiKey) {
    console.log("\n[!] Falta ELEVENLABS_API_KEY en .env.local");
    console.log("    1. Crea el archivo `.env.local` en la raíz de `videos-ai` (copiando `.env.example`).");
    console.log("    2. Pega tu API key de ElevenLabs en `ELEVENLABS_API_KEY=...`.");
    console.log("    3. Ejecuta de nuevo: pnpm run voice:check\n");
    return;
  }

  console.log("\nVerificando conexión y saldo en ElevenLabs (0 créditos)...");
  const res = await elevenLabsFetch("/user/subscription", apiKey);

  if (!res.ok) {
    const body = await res.text();
    if (body.includes("missing_permissions") || body.includes("user_read")) {
      console.log(
        "[✓] Conexión confirmada con ElevenLabs (tu API key no tiene permiso `user_read` para leer saldo, pero sí puede generar audio).",
      );
      console.log(
        `    Guion estimado: ~${estCredits} créditos.\n`,
      );
      return;
    }
    if (res.status === 401) {
      throw new Error(
        `API key rechazada (401). Verifica ELEVENLABS_API_KEY en .env.local.\nDetalle: ${body}`,
      );
    }
    throw new Error(`Error al consultar suscripción (${res.status}): ${body}`);
  }

  const data = (await res.json()) as {
    tier?: string;
    character_count?: number;
    character_limit?: number;
    next_character_count_reset_unix?: number;
  };

  const used = data.character_count ?? 0;
  const limit = data.character_limit ?? 10000;
  const remaining = Math.max(0, limit - used);
  const resetDate = data.next_character_count_reset_unix
    ? new Date(data.next_character_count_reset_unix * 1000).toLocaleDateString("es-ES")
    : "desconocida";

  console.log("=======================================================");
  console.log("  Conexión con ElevenLabs verificada correctamente");
  console.log("=======================================================");
  console.log(`  Plan:                 ${data.tier ?? "free"}`);
  console.log(`  Créditos usados:      ${used.toLocaleString("es-ES")} / ${limit.toLocaleString("es-ES")}`);
  console.log(`  Créditos disponibles: ${remaining.toLocaleString("es-ES")}`);
  console.log(`  Próximo reinicio:     ${resetDate}`);
  console.log(
    `  Guion actual:         ~${estCredits} créditos (${((estCredits / Math.max(1, remaining)) * 100).toFixed(1)}% de tu saldo disponible)`,
  );
  console.log(
    `  Voz configurada:      ${process.env.ELEVENLABS_VOICE_ID || "(aún sin elegir → ejecuta pnpm run voice:voices)"}\n`,
  );
}

interface ElevenVoice {
  voice_id: string;
  name: string;
  category?: string;
  labels?: Record<string, string>;
  preview_url?: string;
}

async function handleVoices(apiKey: string | undefined): Promise<void> {
  if (!apiKey) {
    throw new Error(
      "Falta ELEVENLABS_API_KEY en .env.local. Agrégala primero y ejecuta `pnpm run voice:voices`.",
    );
  }

  const search = (getArg("--search=") ?? "").toLowerCase();
  console.log("Consultando voces disponibles en tu cuenta de ElevenLabs (0 créditos)...");
  const res = await elevenLabsFetch("/voices", apiKey);

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`No se pudieron listar las voces (${res.status}): ${body}`);
  }

  const payload = (await res.json()) as { voices?: ElevenVoice[] };
  let voices = payload.voices ?? [];

  if (search) {
    voices = voices.filter((v) => {
      const haystack = [
        v.name,
        v.category ?? "",
        ...Object.values(v.labels ?? {}),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(search);
    });
  }

  console.log(`\nVoces encontradas (${voices.length}):`);
  console.log("-----------------------------------------------------------------------------------------");
  for (const v of voices.slice(0, 35)) {
    const labels = v.labels ?? {};
    const meta = [labels.gender, labels.accent, labels.age, labels.use_case]
      .filter(Boolean)
      .join(" · ");
    const tierTag =
      v.category === "premade" ? "[FREE API ✓]" : `[${v.category ?? "library"} - plan pago]`;
    console.log(
      `  ${v.voice_id}  |  ${v.name.padEnd(36, " ")} | ${tierTag.padEnd(22, " ")} | ${meta}`,
    );
  }
  console.log("-----------------------------------------------------------------------------------------");
  console.log(
    "Consejo: con `eleven_multilingual_v2`, cualquier voz natural de tu cuenta habla español fluido.",
  );
  console.log(
    "También puedes añadir una voz latina desde elevenlabs.io → Voices → Add to My Voices y volver a correr este comando.",
  );
  console.log(
    "Cuando elijas una, pega su ID en `.env.local` como `ELEVENLABS_VOICE_ID=<id>` y prueba una escena con:\n  pnpm run voice:sample\n",
  );
}

async function synthesizeSegment(
  seg: VoiceoverSegment,
  outFile: string,
  apiKey: string,
  voiceId: string,
  modelId: string,
  speed: number,
  stability: number,
  similarityBoost: number,
  style: number,
): Promise<string> {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });

  // Nota: eleven_multilingual_v2 detecta español automáticamente y NO acepta language_code;
  // eleven_flash_v2_5 y eleven_turbo_v2_5 sí aceptan language_code: "es".
  const supportsLanguageCode =
    modelId.includes("flash") || modelId.includes("turbo");

  const body: Record<string, unknown> = {
    text: seg.ttsText ?? seg.fullText,
    model_id: modelId,
    voice_settings: {
      stability,
      similarity_boost: similarityBoost,
      style,
      use_speaker_boost: true,
      speed,
    },
  };
  if (supportsLanguageCode) {
    body.language_code = "es";
  }

  // mp3_44100_128 es la máxima calidad compatible con el plan Free de ElevenLabs
  const res = await elevenLabsFetch(
    `/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
    apiKey,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify(body),
    },
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(
      `Error generando Escena ${seg.scene} (${res.status}): ${errText}`,
    );
  }

  const audioBuffer = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(outFile, audioBuffer);
  return outFile;
}

async function handleGenerate(
  apiKey: string | undefined,
  voiceId: string | undefined,
  projectSlug: string,
  segments: readonly VoiceoverSegment[],
  modelId: string,
  fps: number,
  sampleOnly: boolean,
): Promise<void> {
  if (!apiKey) {
    throw new Error(
      "Falta ELEVENLABS_API_KEY en .env.local. Agrégala primero y vuelve a intentar.",
    );
  }
  if (!voiceId) {
    throw new Error(
      "Falta ELEVENLABS_VOICE_ID en .env.local (o pásalo con --voice=<id>). Ejecuta `pnpm run voice:voices` para ver tus voces.",
    );
  }

  const force = hasFlag("--force");
  const subdir = getArg("--subdir=")?.trim();
  const scenesListRaw = getArg("--scenes=");
  const sceneFilterRaw = getArg("--scene=");
  const selectedScenes = scenesListRaw
    ? new Set(scenesListRaw.split(",").map((s) => Number(s.trim())).filter(Number.isFinite))
    : sceneFilterRaw
      ? new Set([Number(sceneFilterRaw)])
      : sampleOnly
        ? new Set([1])
        : null;
  const speed = Number(getArg("--speed=") ?? "1.0");
  const stability = Number(getArg("--stability=") ?? "0.48");
  const similarity = Number(getArg("--similarity=") ?? "0.78");
  const style = Number(getArg("--style=") ?? "0.22");

  const resolveAudioRel = (audioFile: string): string => {
    if (!subdir) return audioFile;
    const base = path.posix.basename(audioFile);
    return `projects/${projectSlug}/audio/voice/${subdir}/${base}`;
  };

  const targets =
    selectedScenes !== null
      ? segments.filter((s) => selectedScenes.has(s.scene))
      : [...segments];

  if (targets.length === 0) {
    throw new Error(`No existen escenas coincidentes en el proyecto "${projectSlug}".`);
  }

  const mult = creditMultiplier(modelId);
  let generatedChars = 0;

  console.log(
    `\nGenerando locución para "${projectSlug}"${subdir ? ` [${subdir}]` : ""} (${sampleOnly ? "MUESTRA 1 escena" : `${targets.length} escenas`})`,
  );
  console.log(
    `  Modelo: ${modelId} | Voz: ${voiceId} | Velocidad: ${speed}x | Formato: mp3_44100_128\n`,
  );

  const report: Array<{
    id: string;
    scene: number;
    audioFile: string;
    chars: number;
    targetFrames: number;
    targetSec: number;
    actualSec: number | null;
    actualFrames: number | null;
    fitsSlot: boolean | null;
  }> = [];

  for (const seg of targets) {
    const audioRel = resolveAudioRel(seg.audioFile);
    const outFile = path.join(ROOT, "public", audioRel);
    const alreadyExists = fs.existsSync(outFile);
    const textForTts = seg.ttsText ?? seg.fullText;

    if (alreadyExists && !force) {
      console.log(
        `  [OMITIDA] Escena ${seg.scene} ya existe (${audioRel}). Usa --force para regenerar.`,
      );
    } else {
      process.stdout.write(
        `  [TTS] Generando Escena ${seg.scene} (${textForTts.length} chars)... `,
      );
      await synthesizeSegment(
        seg,
        outFile,
        apiKey,
        voiceId,
        modelId,
        speed,
        stability,
        similarity,
        style,
      );
      generatedChars += textForTts.length;
      console.log("OK");
    }

    const actualSec = measureAudioDurationSec(outFile);
    const actualFrames = actualSec !== null ? Math.ceil(actualSec * fps) : null;
    const targetSec = Number((seg.durationFrames / fps).toFixed(2));
    const fitsSlot =
      actualFrames !== null ? actualFrames <= seg.durationFrames + 12 : null;

    report.push({
      id: seg.id,
      scene: seg.scene,
      audioFile: audioRel,
      chars: textForTts.length,
      targetFrames: seg.durationFrames,
      targetSec,
      actualSec: actualSec !== null ? Number(actualSec.toFixed(2)) : null,
      actualFrames,
      fitsSlot,
    });
  }

  console.log("\nResumen de sincronización:");
  console.log("-----------------------------------------------------------------------");
  for (const r of report) {
    const actualTxt =
      r.actualSec !== null
        ? `${r.actualSec.toFixed(2)}s (${r.actualFrames}f)`
        : "n/d";
    const fitBadge =
      r.fitsSlot === null
        ? ""
        : r.fitsSlot
          ? "✓ encaja"
          : "⚠ más larga que la ventana (ajustar timeline o --speed=1.06)";
    console.log(
      `  Escena ${String(r.scene).padStart(2, "0")} | real: ${actualTxt.padEnd(15, " ")} | ventana: ${r.targetSec.toFixed(2)}s (${r.targetFrames}f) | ${fitBadge}`,
    );
  }
  console.log("-----------------------------------------------------------------------");
  console.log(
    `  Créditos consumidos en esta ejecución: ~${Math.ceil(generatedChars * mult)} (${generatedChars} caracteres).`,
  );

  if (!sampleOnly) {
    const reportPath = path.join(
      ROOT,
      "public",
      "projects",
      projectSlug,
      "audio",
      "voice",
      ...(subdir ? [subdir] : []),
      "timing-report.json",
    );
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), "utf8");
    console.log(`  Reporte guardado en: ${reportPath}`);
    console.log(
      `\nSiguiente paso: previsualiza con voz y ducking en:\n  pnpm run render -- --project=${projectSlug} --format=16x9 --quality=preview --with-voice\n`,
    );
  } else {
    console.log(
      `\nEscucha la muestra generada en:\n  public/${resolveAudioRel(targets[0].audioFile)}`,
    );
    console.log(
      "Si te gusta la voz, genera las 5 escenas restantes sin repetir la 1 con:\n  pnpm run voice:generate\n",
    );
  }
}

async function main(): Promise<void> {
  loadLocalEnv();

  const projectSlug = getArg("--project=") ?? "food360";
  const modelId =
    getArg("--model=") ??
    process.env.ELEVENLABS_MODEL_ID ??
    "eleven_multilingual_v2";
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim() || undefined;
  const voiceId =
    getArg("--voice=")?.trim() ||
    process.env.ELEVENLABS_VOICE_ID?.trim() ||
    undefined;

  const { segments, fps } = await loadProjectSegments(projectSlug);

  if (hasFlag("--voices")) {
    await handleVoices(apiKey);
    return;
  }
  if (hasFlag("--sample")) {
    await handleGenerate(apiKey, voiceId, projectSlug, segments, modelId, fps, true);
    return;
  }
  if (hasFlag("--generate")) {
    await handleGenerate(apiKey, voiceId, projectSlug, segments, modelId, fps, false);
    return;
  }

  // Default: --check (0 créditos)
  await handleCheck(apiKey, projectSlug, segments, modelId, fps);
}

main().catch((err) => {
  console.error("\n[elevenlabs] Error:", err instanceof Error ? err.message : err);
  process.exit(1);
});
