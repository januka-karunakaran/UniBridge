import { z } from "zod";

const ALLOWED_CORS_PROTOCOLS = new Set(["http:", "https:"]);
const ALLOWED_DB_PROTOCOLS = new Set(["postgres:", "postgresql:"]);
const ALLOWED_REDIS_PROTOCOLS = new Set(["redis:", "rediss:"]);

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

/**
 * Validates a PostgreSQL connection URI without echoing credentials in errors.
 */
export function validateDatabaseUrl(raw: string): string {
  const trimmed = raw.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error("DATABASE_URL must be a valid PostgreSQL connection URL");
  }
  if (!ALLOWED_DB_PROTOCOLS.has(parsed.protocol) || !parsed.hostname) {
    throw new Error("DATABASE_URL must use postgres:// or postgresql:// with a hostname");
  }
  return trimmed;
}

/**
 * Validates a Redis connection URI without echoing credentials in errors.
 */
export function validateRedisUrl(raw: string): string {
  const trimmed = raw.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error("REDIS_URL must be a valid Redis connection URL");
  }
  if (!ALLOWED_REDIS_PROTOCOLS.has(parsed.protocol) || !parsed.hostname) {
    throw new Error("REDIS_URL must use redis:// or rediss:// with a hostname");
  }
  return trimmed;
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
    DATABASE_URL: z.string().optional(),
    REDIS_URL: z.string().optional(),
    JWT_ACCESS_SECRET: z.string().optional(),
    JWT_REFRESH_SECRET: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    const minSecretLen = env.NODE_ENV === "production" ? 32 : 16;

    if (env.NODE_ENV === "production" && (!env.DATABASE_URL || env.DATABASE_URL.trim() === "")) {
      ctx.addIssue({
        code: "custom",
        path: ["DATABASE_URL"],
        message: "DATABASE_URL is required when NODE_ENV=production",
      });
    } else if (env.DATABASE_URL !== undefined && env.DATABASE_URL.trim() !== "") {
      try {
        validateDatabaseUrl(env.DATABASE_URL);
      } catch (err) {
        ctx.addIssue({
          code: "custom",
          path: ["DATABASE_URL"],
          message: err instanceof Error ? err.message : "Invalid DATABASE_URL",
        });
      }
    }

    if (env.REDIS_URL !== undefined && env.REDIS_URL.trim() !== "") {
      try {
        validateRedisUrl(env.REDIS_URL);
      } catch (err) {
        ctx.addIssue({
          code: "custom",
          path: ["REDIS_URL"],
          message: err instanceof Error ? err.message : "Invalid REDIS_URL",
        });
      }
    }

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
  DATABASE_URL?: string;
  REDIS_URL?: string;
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
  const databaseUrl =
    parsed.data.DATABASE_URL && parsed.data.DATABASE_URL.trim() !== ""
      ? parsed.data.DATABASE_URL.trim()
      : undefined;
  const redisUrl =
    parsed.data.REDIS_URL && parsed.data.REDIS_URL.trim() !== ""
      ? parsed.data.REDIS_URL.trim()
      : undefined;

  return {
    ...parsed.data,
    DATABASE_URL: databaseUrl,
    REDIS_URL: redisUrl,
    corsOrigins,
  };
}
