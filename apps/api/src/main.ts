import "reflect-metadata";
import { NestFactory } from "@nestjs/core";

import { configureApp } from "./app.bootstrap";
import { AppModule } from "./app.module";
import { StructuredLoggerService } from "./logging/redacted-logger";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const logger = app.get(StructuredLoggerService);
  app.useLogger(logger);
  const config = configureApp(app);
  await app.listen(config.port);
  logger.log(
    `${config.appName} listening on port ${config.port} (${config.nodeEnv})`,
    "Bootstrap",
  );
}

void bootstrap();
