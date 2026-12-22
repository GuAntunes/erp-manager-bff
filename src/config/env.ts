import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (value === undefined || value.trim() === "") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
}

function optionalInt(name: string, defaultValue: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw.trim() === "") {
    return defaultValue;
  }
  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed)) {
    throw new Error(`Environment variable ${name} must be an integer`);
  }
  return parsed;
}

export const env = {
  port: optionalInt("PORT", 3000),
  coreBaseUrl: required("CORE_BASE_URL").replace(/\/$/, ""),
  corsOrigin: process.env.CORS_ORIGIN?.trim() || "http://localhost:5173",
  coreRequestTimeoutMs: optionalInt("CORE_REQUEST_TIMEOUT_MS", 30_000),
} as const;