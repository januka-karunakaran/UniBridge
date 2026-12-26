import { type MiddlewareConsumer, Module, type NestModule } from "@nestjs/common";

import { AuthModule } from "./auth/auth.module";
import { AuthzModule } from "./authz/authz.module";
import { RequestIdMiddleware } from "./common/request-id.middleware";
import { AppConfigModule } from "./config/app-config.module";
import { PrismaModule } from "./database/prisma.module";
import { GlossaryModule } from "./glossary/glossary.module";
import { HealthModule } from "./health/health.module";
import { IngestionModule } from "./ingestion/ingestion.module";
import { LoggingModule } from "./logging/logging.module";
import { PlanningModule } from "./planning/planning.module";
import { MentorshipModule } from "./mentorship/mentorship.module";
import { TutorModule } from "./tutor/tutor.module";
import { ResourcesModule } from "./resources/resources.module";
import { StorageModule } from "./storage/storage.module";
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
    StorageModule,
    ResourcesModule,
    IngestionModule,
    TutorModule,
    GlossaryModule,
    MentorshipModule,
    PlanningModule,
    HealthModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware).forRoutes("*");
  }
}
