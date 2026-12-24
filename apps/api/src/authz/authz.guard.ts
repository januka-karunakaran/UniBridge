import { createHmac, timingSafeEqual } from "node:crypto";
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

const FALLBACK_DEV_JWT_SECRET = "unibridge-dev-only-jwt-secret-change-me-32ch";

function verifyBearerJwt(authHeader: string | undefined): ActorRequest["actor"] | null {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.slice("Bearer ".length).trim();
  const segments = token.split(".");
  if (segments.length !== 3) {
    return null;
  }
  const [headerSegment, payloadSegment, signatureSegment] = segments;
  if (!headerSegment || !payloadSegment || !signatureSegment) {
    return null;
  }
  const secret = process.env.JWT_ACCESS_SECRET || FALLBACK_DEV_JWT_SECRET;
  const expectedSig = createHmac("sha256", secret)
    .update(`${headerSegment}.${payloadSegment}`)
    .digest();
  const providedSig = Buffer.from(signatureSegment, "base64url");
  if (
    expectedSig.length !== providedSig.length ||
    !timingSafeEqual(expectedSig, providedSig)
  ) {
    return null;
  }
  try {
    const decoded = JSON.parse(
      Buffer.from(payloadSegment, "base64url").toString("utf8"),
    ) as {
      sub?: string;
      role?: Role;
      emailVerified?: boolean;
      exp?: number;
    };
    if (
      typeof decoded.sub !== "string" ||
      typeof decoded.exp !== "number" ||
      decoded.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return {
      userId: decoded.sub,
      status: "ACTIVE",
      roles: [decoded.role ?? "STUDENT"],
      emailVerified: Boolean(decoded.emailVerified),
    };
  } catch {
    return null;
  }
}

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
    if (!request.actor) {
      const parsedActor = verifyBearerJwt(
        typeof request.headers?.authorization === "string"
          ? request.headers.authorization
          : undefined,
      );
      if (parsedActor) {
        request.actor = parsedActor;
      }
    }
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
