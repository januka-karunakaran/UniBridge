import {
  createParamDecorator,
  type ExecutionContext,
  SetMetadata,
} from "@nestjs/common";

import type { ActorIdentity, ActorRequest, Role } from "./authz.types";

export const IS_PUBLIC_ROUTE_KEY = "authz:isPublicRoute";
export const REQUIRED_ROLES_KEY = "authz:requiredRoles";
export const REQUIRE_VERIFIED_EMAIL_KEY = "authz:requireVerifiedEmail";

/**
 * Marks a controller or handler as intentionally accessible without an actor.
 */
export const PublicRoute = () => SetMetadata(IS_PUBLIC_ROUTE_KEY, true);

/**
 * Requires the active actor to hold at least one of the listed roles.
 */
export const RequireRoles = (...roles: Role[]) =>
  SetMetadata(REQUIRED_ROLES_KEY, roles);

/**
 * Requires the active actor to have completed email verification.
 */
export const RequireVerifiedEmail = () =>
  SetMetadata(REQUIRE_VERIFIED_EMAIL_KEY, true);

/**
 * Injects the authenticated ActorIdentity attached to the current request.
 */
export const CurrentActor = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): ActorIdentity | undefined => {
    const request = ctx.switchToHttp().getRequest<ActorRequest>();
    return request.actor ?? undefined;
  },
);
