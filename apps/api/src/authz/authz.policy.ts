import type {
  ActorIdentity,
  PolicyDecision,
  ResourceAccessSubject,
  Role,
} from "./authz.types";

/**
 * Checks whether an actor identity exists and has an ACTIVE account lifecycle status.
 */
export function isActorActive(
  actor: ActorIdentity | null | undefined,
): actor is ActorIdentity {
  return Boolean(actor && actor.userId && actor.status === "ACTIVE");
}

/**
 * Verifies an actor is active and has completed email verification before
 * participating in collaboration features (SRS UB-FR-001).
 */
export function canAccessCollaboration(
  actor: ActorIdentity | null | undefined,
): boolean {
  return isActorActive(actor) && actor.emailVerified === true;
}

/**
 * Fail-closed role membership check. Returns false when actor is inactive or
 * allowedRoles is empty.
 */
export function hasAnyRole(
  actor: ActorIdentity | null | undefined,
  allowedRoles: readonly Role[],
): boolean {
  if (!isActorActive(actor) || allowedRoles.length === 0) {
    return false;
  }
  return allowedRoles.some((role) => actor.roles.includes(role));
}

/**
 * Checks whether an actor owns a record (with optional explicit ADMIN override).
 */
export function canAccessOwnedRecord(
  actor: ActorIdentity | null | undefined,
  ownerId: string | null | undefined,
  options: { allowAdmin?: boolean } = {},
): PolicyDecision {
  if (!isActorActive(actor)) {
    return { allowed: false, reason: "ACTOR_INACTIVE_OR_MISSING" };
  }
  if (!ownerId) {
    return { allowed: false, reason: "OWNER_MISSING" };
  }
  if (actor.userId === ownerId) {
    return { allowed: true, reason: "OWNER" };
  }
  if (options.allowAdmin && hasAnyRole(actor, ["ADMIN"])) {
    return { allowed: true, reason: "ADMIN_OVERRIDE" };
  }
  return { allowed: false, reason: "NOT_OWNER" };
}

/**
 * Checks participant-only membership (e.g., private conversations or session rooms).
 */
export function canAccessParticipantRecord(
  actor: ActorIdentity | null | undefined,
  participantIds: readonly string[] | null | undefined,
): PolicyDecision {
  if (!isActorActive(actor)) {
    return { allowed: false, reason: "ACTOR_INACTIVE_OR_MISSING" };
  }
  if (!actor.emailVerified) {
    return { allowed: false, reason: "EMAIL_UNVERIFIED" };
  }
  if (!participantIds || !participantIds.includes(actor.userId)) {
    return { allowed: false, reason: "NOT_PARTICIPANT" };
  }
  return { allowed: true, reason: "PARTICIPANT" };
}

/**
 * Evaluates resource visibility and university/membership scoping in a strict
 * deny-by-default order.
 */
export function canAccessScopedResource(
  actor: ActorIdentity | null | undefined,
  subject: ResourceAccessSubject | null | undefined,
): PolicyDecision {
  if (!isActorActive(actor)) {
    return { allowed: false, reason: "ACTOR_INACTIVE_OR_MISSING" };
  }
  if (!subject || !subject.ownerId) {
    return { allowed: false, reason: "SUBJECT_MISSING" };
  }

  if (subject.isTakedownOrDeleted) {
    if (
      subject.allowPrivilegedReviewer &&
      hasAnyRole(actor, ["MODERATOR", "ADMIN"])
    ) {
      return { allowed: true, reason: "PRIVILEGED_REVIEW" };
    }
    return { allowed: false, reason: "RESOURCE_TAKEN_DOWN_OR_DELETED" };
  }

  if (actor.userId === subject.ownerId) {
    return { allowed: true, reason: "OWNER" };
  }

  if (!subject.visibility || subject.visibility === "PRIVATE") {
    return { allowed: false, reason: "PRIVATE_OWNER_ONLY" };
  }

  if (subject.visibility === "MODULE_SHARED") {
    if (!actor.emailVerified) {
      return { allowed: false, reason: "EMAIL_UNVERIFIED" };
    }
    if (
      subject.universityId &&
      actor.universityId !== subject.universityId
    ) {
      return { allowed: false, reason: "CROSS_UNIVERSITY_DENIED" };
    }
    if (subject.moduleMember !== true) {
      return { allowed: false, reason: "MODULE_MEMBERSHIP_REQUIRED" };
    }
    return { allowed: true, reason: "MODULE_SHARED_MEMBER" };
  }

  if (subject.visibility === "LINK_RESTRICTED") {
    if (!actor.emailVerified) {
      return { allowed: false, reason: "EMAIL_UNVERIFIED" };
    }
    if (subject.validRestrictedLink !== true) {
      return { allowed: false, reason: "RESTRICTED_LINK_REQUIRED" };
    }
    return { allowed: true, reason: "LINK_RESTRICTED_GRANT" };
  }

  return { allowed: false, reason: "DENY_BY_DEFAULT" };
}
