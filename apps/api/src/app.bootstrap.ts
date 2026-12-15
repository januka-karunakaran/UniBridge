import type { INestApplication } from "@nestjs/common";

import { AllExceptionsFilter } from "./common/api-error.filter";
import { createApiValidationPipe } from "./common/validation.pipe";
import { AppConfigService } from "./config/app-config.service";

/**
 * Applies shared HTTP configuration (versioned prefix, CORS, validation,
 * exception envelopes, and shutdown hooks) so runtime startup and tests match.
 */
export function configureApp(app: INestApplication): AppConfigService {
  const config = app.get(AppConfigService);
  app.setGlobalPrefix("api/v1");
  app.enableCors({
    origin: config.corsOrigins,
    credentials: true,
  });
  app.useGlobalPipes(createApiValidationPipe());
  app.useGlobalFilters(new AllExceptionsFilter());
  app.enableShutdownHooks();
  return config;
}
