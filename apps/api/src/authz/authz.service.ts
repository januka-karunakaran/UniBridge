import { ForbiddenException, Injectable } from "@nestjs/common";

import {
  canAccessOwnedRecord,
  canAccessParticipantRecord,
  canAccessScopedResource,
  hasAnyRole,
} from "./authz.policy";
import type {
  ActorIdentity,
  ResourceAccessSubject,
  Role,
} from "./authz.types";

/**
 * Reusable object-level authorization service throwing consistent Forbidden
 * exceptions whenever access cannot be proven.
 */
@Injectable()
export class AuthzService {
  assertRoleOrThrow(
    actor: ActorIdentity | null | undefined,
    allowedRoles: readonly Role[],
  ): void {
    if (!hasAnyRole(actor, allowedRoles)) {
      throw new ForbiddenException({
        code: "FORBIDDEN",
        message: "Insufficient role permissions",
      });
    }
  }

  assertOwnerOrThrow(
    actor: ActorIdentity | null | undefined,
    ownerId: string | null | undefined,
    options?: { allowAdmin?: boolean },
  ): void {
    const decision = canAccessOwnedRecord(actor, ownerId, options);
    if (!decision.allowed) {
      throw new ForbiddenException({
        code: "FORBIDDEN",
        message: "You do not have access to this record",
      });
    }
  }

  assertParticipantOrThrow(
    actor: ActorIdentity | null | undefined,
    participantIds: readonly string[] | null | undefined,
  ): void {
    const decision = canAccessParticipantRecord(actor, participantIds);
    if (!decision.allowed) {
      throw new ForbiddenException({
        code: "FORBIDDEN",
        message: "Participant access is required",
      });
    }
  }

  assertResourceAccessOrThrow(
    actor: ActorIdentity | null | undefined,
    subject: ResourceAccessSubject | null | undefined,
  ): void {
    const decision = canAccessScopedResource(actor, subject);
    if (!decision.allowed) {
      throw new ForbiddenException({
        code: "FORBIDDEN",
        message: "You do not have permission to access this resource",
      });
    }
  }
}
