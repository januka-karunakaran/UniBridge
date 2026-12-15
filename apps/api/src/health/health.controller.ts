import { Controller, Get } from "@nestjs/common";

import { PublicRoute } from "../authz/authz.decorators";
import { AppConfigService } from "../config/app-config.service";

export interface LiveHealthResponse {
  status: "ok";
  service: string;
  environment: string;
  timestamp: string;
}

/**
 * Baseline liveness endpoint for process and CI verification.
 */
@PublicRoute()
@Controller("health")
export class HealthController {
  constructor(private readonly config: AppConfigService) {}

  @Get("live")
  getLiveness(): LiveHealthResponse {
    return {
      status: "ok",
      service: this.config.appName,
      environment: this.config.nodeEnv,
      timestamp: new Date().toISOString(),
    };
  }
}
