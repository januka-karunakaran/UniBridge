import "reflect-metadata";
import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

import { configureApp } from "./app.bootstrap";
import { AppModule } from "./app.module";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const config = configureApp(app);
  await app.listen(config.port);
  Logger.log(
    `${config.appName} listening on port ${config.port} (${config.nodeEnv})`,
    "Bootstrap",
  );
}

void bootstrap();
