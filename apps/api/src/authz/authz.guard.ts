import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";

import {
  IS_PUBLIC_ROUTE_KEY,
  REQUIRE_VERIFIED_EMAIL_KEY,
  REQUIRED_ROLES_KEY,
} from "./authz.decorators";
import { hasAnyRole, isActorActive } from "./authz.policy";
import type { ActorRequest, Role } from "./authz.types";

/**
 * Global fail-closed guard enforcing actor authentication, active account status,
 * optional email verification, and role checks unless @PublicRoute() is explicit.
 */
@Injectable()
export class DefaultDenyAuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const targets = [context.getHandler(), context.getClass()];
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      IS_PUBLIC_ROUTE_KEY,
      targets,
    );

    if (isPublic === true) {
      return true;
    }

    const request = context.switchToHttp().getRequest<ActorRequest>();
    const actor = request.actor;

    if (!actor || !actor.userId) {
      throw new UnauthorizedException({
        code: "UNAUTHORIZED",
        message: "Authentication is required",
      });
    }

    if (!isActorActive(actor)) {
      throw new ForbiddenException({
        code: "FORBIDDEN",
        message: "Account is not active",
      });
    }

    const requireVerifiedEmail = this.reflector.getAllAndOverride<boolean>(
      REQUIRE_VERIFIED_EMAIL_KEY,
      targets,
    );
    if (requireVerifiedEmail === true && !actor.emailVerified) {
      throw new ForbiddenException({
        code: "FORBIDDEN",
        message: "Email verification is required",
      });
    }

    const requiredRoles = this.reflector.getAllAndOverride<Role[] | undefined>(
      REQUIRED_ROLES_KEY,
      targets,
    );
    if (requiredRoles !== undefined && !hasAnyRole(actor, requiredRoles)) {
      throw new ForbiddenException({
        code: "FORBIDDEN",
        message: "Insufficient role permissions",
      });
    }

    return true;
  }
}
