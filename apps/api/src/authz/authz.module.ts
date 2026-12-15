import { Global, Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";

import { DefaultDenyAuthGuard } from "./authz.guard";
import { AuthzService } from "./authz.service";

/**
 * Global authorization module enforcing fail-closed DefaultDenyAuthGuard
 * across all routes unless explicitly annotated with @PublicRoute().
 */
@Global()
@Module({
  providers: [
    AuthzService,
    DefaultDenyAuthGuard,
    {
      provide: APP_GUARD,
      useClass: DefaultDenyAuthGuard,
    },
  ],
  exports: [AuthzService, DefaultDenyAuthGuard],
})
export class AuthzModule {}
