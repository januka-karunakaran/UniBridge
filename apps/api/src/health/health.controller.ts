import { Controller, Get, HttpStatus, Res } from "@nestjs/common";
import {
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiServiceUnavailableResponse,
  ApiTags,
} from "@nestjs/swagger";
import type {
  LiveHealthResponse,
  ReadinessResponse,
} from "@unibridge/contracts";
import type { Response } from "express";

import { PublicRoute } from "../authz/authz.decorators";
import { HealthService } from "./health.service";

export type { LiveHealthResponse };

class LiveHealthSchema {
  @ApiProperty({ example: "ok" })
  status!: "ok";

  @ApiProperty({ example: "unibridge-api" })
  service!: string;

  @ApiProperty({ example: "development" })
  environment!: string;

  @ApiProperty({ example: "2026-12-15T00:00:00.000Z" })
  timestamp!: string;
}

class DependencyStatusSchema {
  @ApiProperty({ enum: ["up", "down", "unconfigured"] })
  status!: "up" | "down" | "unconfigured";

  @ApiProperty({ required: false })
  pgvectorEnabled?: boolean;

  @ApiProperty({ required: false })
  latencyMs?: number;

  @ApiProperty({ required: false })
  error?: string;
}

class ReadinessDependenciesSchema {
  @ApiProperty({ type: DependencyStatusSchema })
  database!: DependencyStatusSchema;

  @ApiProperty({ type: DependencyStatusSchema })
  redis!: DependencyStatusSchema;
}

class ReadinessSchema {
  @ApiProperty({ enum: ["ready", "degraded"] })
  status!: "ready" | "degraded";

  @ApiProperty({ example: "unibridge-api" })
  service!: string;

  @ApiProperty({ example: "development" })
  environment!: string;

  @ApiProperty({ example: "2026-12-15T00:00:00.000Z" })
  timestamp!: string;

  @ApiProperty({ type: ReadinessDependenciesSchema })
  dependencies!: ReadinessDependenciesSchema;
}

/**
 * Public liveness and dependency readiness probes for runtime and CI checks.
 */
@ApiTags("health")
@PublicRoute()
@Controller("health")
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get("live")
  @ApiOperation({ summary: "Liveness probe for process health" })
  @ApiOkResponse({ type: LiveHealthSchema })
  getLiveness(): LiveHealthResponse {
    return this.healthService.getLiveness();
  }

  @Get("ready")
  @ApiOperation({ summary: "Readiness probe checking database and Redis status" })
  @ApiOkResponse({ type: ReadinessSchema })
  @ApiServiceUnavailableResponse({ type: ReadinessSchema })
  async getReadiness(
    @Res({ passthrough: true }) res: Response,
  ): Promise<ReadinessResponse> {
    const { ok, payload } = await this.healthService.getReadiness();
    if (!ok) {
      res.status(HttpStatus.SERVICE_UNAVAILABLE);
    }
    return payload;
  }
}
