import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import type { AppEnv } from "./env.schema";

/**
 * Typed configuration accessor for NestJS modules.
 */
@Injectable()
export class AppConfigService {
  constructor(private readonly configService: ConfigService<AppEnv, true>) {}

  get nodeEnv(): AppEnv["NODE_ENV"] {
    return this.configService.get("NODE_ENV", { infer: true });
  }

  get isProduction(): boolean {
    return this.nodeEnv === "production";
  }

  get port(): number {
    return this.configService.get("PORT", { infer: true });
  }

  get appName(): string {
    return this.configService.get("APP_NAME", { infer: true });
  }

  get logLevel(): AppEnv["LOG_LEVEL"] {
    return this.configService.get("LOG_LEVEL", { infer: true });
  }

  get corsOrigins(): string[] {
    return this.configService.get("corsOrigins", { infer: true });
  }

  get databaseUrl(): string | undefined {
    return this.configService.get("DATABASE_URL", { infer: true });
  }

  get redisUrl(): string | undefined {
    return this.configService.get("REDIS_URL", { infer: true });
  }
}
