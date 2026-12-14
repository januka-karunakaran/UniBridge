import { Controller, Get } from "@nestjs/common";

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
