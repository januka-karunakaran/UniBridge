import {
  Injectable,
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
} from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

import { AppConfigService } from "../config/app-config.service";

export interface DatabaseHealthStatus {
  status: "up" | "down" | "unconfigured";
  pgvectorEnabled: boolean;
  latencyMs?: number;
  error?: string;
}

/**
 * Redacts connection string credentials from database error strings.
 */
export function sanitizeDatabaseError(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  return raw.replace(/postgres(?:ql)?:\/\/[^\s'"]+/gi, "postgresql://[REDACTED]");
}

/**
 * Managed PrismaClient lifecycle wrapper for NestJS dependency injection.
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);
  private connected = false;

  constructor(private readonly config: AppConfigService) {
    super(
      config.databaseUrl
        ? { datasources: { db: { url: config.databaseUrl } } }
        : undefined,
    );
  }

  async onModuleInit(): Promise<void> {
    if (!this.config.databaseUrl) {
      this.logger.warn(
        "DATABASE_URL is not configured; skipping eager Prisma connection",
      );
      return;
    }
    await this.$connect();
    this.connected = true;
  }

  async onModuleDestroy(): Promise<void> {
    if (!this.connected) {
      return;
    }
    await this.$disconnect();
    this.connected = false;
  }

  /**
   * Verifies database connectivity and confirms the pgvector extension is active.
   */
  async checkDatabaseHealth(): Promise<DatabaseHealthStatus> {
    if (!this.config.databaseUrl) {
      return {
        status: "unconfigured",
        pgvectorEnabled: false,
      };
    }

    const startedAt = Date.now();
    try {
      await this.$queryRaw`SELECT 1`;
      const rows = await this.$queryRaw<Array<{ vectorEnabled: boolean }>>`
        SELECT EXISTS (
          SELECT 1 FROM pg_extension WHERE extname = 'vector'
        ) AS "vectorEnabled"
      `;
      const pgvectorEnabled = Boolean(rows[0]?.vectorEnabled);
      return {
        status: "up",
        pgvectorEnabled,
        latencyMs: Date.now() - startedAt,
      };
    } catch (error) {
      return {
        status: "down",
        pgvectorEnabled: false,
        latencyMs: Date.now() - startedAt,
        error: sanitizeDatabaseError(error),
      };
    }
  }
}
