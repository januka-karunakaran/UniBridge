import type { INestApplication } from "@nestjs/common";

import { AppConfigService } from "./config/app-config.service";

/**
 * Applies shared HTTP configuration (versioned prefix, CORS, shutdown hooks)
 * so runtime startup and integration tests exercise identical app setup.
 */
export function configureApp(app: INestApplication): AppConfigService {
  const config = app.get(AppConfigService);
  app.setGlobalPrefix("api/v1");
  app.enableCors({
    origin: config.corsOrigins,
    credentials: true,
  });
  app.enableShutdownHooks();
  return config;
}
