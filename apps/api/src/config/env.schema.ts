import { z } from "zod";

const ALLOWED_CORS_PROTOCOLS = new Set(["http:", "https:"]);

/**
 * Parses and validates comma-separated CORS origins.
 */
export function parseCorsOrigins(raw: string): string[] {
  const origins = raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  if (origins.length === 0) {
    throw new Error("CORS_ORIGINS must specify at least one valid origin");
  }

  for (const origin of origins) {
    let parsed: URL;
    try {
      parsed = new URL(origin);
    } catch {
      throw new Error(`Invalid URL in CORS_ORIGINS: ${origin}`);
    }
    if (!ALLOWED_CORS_PROTOCOLS.has(parsed.protocol)) {
      throw new Error(`Unsupported protocol in CORS_ORIGINS: ${origin}`);
    }
  }

  return origins;
}

const RawEnvSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    APP_NAME: z.string().trim().min(1).default("unibridge-api"),
    LOG_LEVEL: z.enum(["error", "warn", "info", "debug"]).default("info"),
    CORS_ORIGINS: z.string().trim().default("http://localhost:3000"),
    JWT_ACCESS_SECRET: z.string().optional(),
    JWT_REFRESH_SECRET: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    const minSecretLen = env.NODE_ENV === "production" ? 32 : 16;

    for (const key of ["JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET"] as const) {
      const value = env[key];
      if (env.NODE_ENV === "production" && (!value || value.trim() === "")) {
        ctx.addIssue({
          code: "custom",
          path: [key],
          message: `${key} is required when NODE_ENV=production`,
        });
        continue;
      }
      if (value !== undefined && value.trim().length < minSecretLen) {
        ctx.addIssue({
          code: "custom",
          path: [key],
          message: `${key} must be at least ${minSecretLen} characters`,
        });
      }
    }
  });

export interface AppEnv {
  NODE_ENV: "development" | "test" | "production";
  PORT: number;
  APP_NAME: string;
  LOG_LEVEL: "error" | "warn" | "info" | "debug";
  CORS_ORIGINS: string;
  corsOrigins: string[];
  JWT_ACCESS_SECRET?: string;
  JWT_REFRESH_SECRET?: string;
}

/**
 * Validates environment variables at startup without leaking raw secret values.
 */
export function validateEnv(rawEnv: Record<string, unknown>): AppEnv {
  const parsed = RawEnvSchema.safeParse(rawEnv);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  const corsOrigins = parseCorsOrigins(parsed.data.CORS_ORIGINS);
  return {
    ...parsed.data,
    corsOrigins,
  };
}
