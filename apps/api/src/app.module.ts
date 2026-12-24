import { type MiddlewareConsumer, Module, type NestModule } from "@nestjs/common";

import { AuthModule } from "./auth/auth.module";
import { AuthzModule } from "./authz/authz.module";
import { RequestIdMiddleware } from "./common/request-id.middleware";
import { AppConfigModule } from "./config/app-config.module";
import { PrismaModule } from "./database/prisma.module";
import { HealthModule } from "./health/health.module";
import { LoggingModule } from "./logging/logging.module";
import { TaxonomyModule } from "./taxonomy/taxonomy.module";
import { UsersModule } from "./users/users.module";

@Module({
  imports: [
    AppConfigModule,
    LoggingModule,
    PrismaModule,
    AuthzModule,
    AuthModule,
    UsersModule,
    TaxonomyModule,
    HealthModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware).forRoutes("*");
  }
}
