import { Controller, Get, HttpStatus, Res } from "@nestjs/common";
import type { Response } from "express";

import { PublicRoute } from "../authz/authz.decorators";
import { HealthService, type ReadinessResponse } from "./health.service";

export interface LiveHealthResponse {
  status: "ok";
  service: string;
  environment: string;
  timestamp: string;
}

/**
 * Public liveness and dependency readiness probes for runtime and CI checks.
 */
@PublicRoute()
@Controller("health")
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get("live")
  getLiveness(): LiveHealthResponse {
    return this.healthService.getLiveness();
  }

  @Get("ready")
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
