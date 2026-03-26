import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3001),
  GEMINI_MODEL: z.string().min(1).default("gemini-2.0-flash"),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | null = null;
let envFilesLoaded = false;

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../");

function loadEnvFiles(): void {
  if (envFilesLoaded) return;
  envFilesLoaded = true;

  const envFilePaths = Array.from(
    new Set([
      path.resolve(projectRoot, ".env.local"),
      path.resolve(projectRoot, ".env"),
      path.resolve(process.cwd(), ".env.local"),
      path.resolve(process.cwd(), ".env"),
    ])
  );

  for (const filePath of envFilePaths) {
    if (!existsSync(filePath)) continue;
    mergeEnvFile(filePath);
  }
}

function mergeEnvFile(filePath: string): void {
  const content = readFileSync(filePath, "utf8");

  for (const rawLine of content.split(/\r?\n/u)) {
    const line = rawLine.trim();

    if (!line || line.startsWith("#")) continue;

    const normalized = line.startsWith("export ") ? line.slice(7).trim() : line;
    const separatorIndex = normalized.indexOf("=");

    if (separatorIndex <= 0) continue;

    const key = normalized.slice(0, separatorIndex).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/u.test(key) || process.env[key] !== undefined) {
      continue;
    }

    const rawValue = normalized.slice(separatorIndex + 1).trim();
    process.env[key] = parseEnvValue(rawValue);
  }
}

function parseEnvValue(rawValue: string): string {
  if (!rawValue) return "";

  const quote = rawValue[0];
  if ((quote === '"' || quote === "'") && rawValue.endsWith(quote)) {
    const unquoted = rawValue.slice(1, -1);
    if (quote === "'") return unquoted;
    return unquoted
      .replace(/\\n/g, "\n")
      .replace(/\\r/g, "\r")
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, "\\");
  }

  const commentIndex = rawValue.indexOf(" #");
  return (commentIndex >= 0 ? rawValue.slice(0, commentIndex) : rawValue).trim();
}

export function loadEnv(): Env {
  if (cached) return cached;
  loadEnvFiles();
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const msg = parsed.error.flatten().fieldErrors;
    throw new Error(`Invalid environment: ${JSON.stringify(msg)}`);
  }
  cached = parsed.data;
  return cached;
}

/** Required when calling Gemini; allows server to boot (e.g. /health) without a key. */
export function getGeminiApiKey(): string {
  loadEnvFiles();
  const key = process.env.GEMINI_API_KEY;
  if (!key || !key.trim()) {
    throw new Error("GEMINI_API_KEY is not set");
  }
  return key.trim();
}
