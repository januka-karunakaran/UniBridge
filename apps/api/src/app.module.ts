import { Module } from "@nestjs/common";

import { AppConfigModule } from "./config/app-config.module";
import { PrismaModule } from "./database/prisma.module";
import { HealthModule } from "./health/health.module";

@Module({
  imports: [AppConfigModule, PrismaModule, HealthModule],
})
export class AppModule {}
