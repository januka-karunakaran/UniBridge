import type { RequestWithContext } from "../common/request-id.middleware";

export const ROLES = ["STUDENT", "MENTOR", "MODERATOR", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export type ActorStatus = "PENDING_VERIFICATION" | "ACTIVE" | "SUSPENDED";

export type ResourceVisibility =
  | "PRIVATE"
  | "MODULE_SHARED"
  | "LINK_RESTRICTED";

export interface ActorIdentity {
  userId: string;
  emailVerified: boolean;
  status: ActorStatus;
  roles: readonly Role[];
  universityId?: string | null;
  sessionId?: string;
}

export interface ActorRequest extends RequestWithContext {
  actor?: ActorIdentity | null;
}

export interface PolicyDecision {
  allowed: boolean;
  reason: string;
}

export interface ResourceAccessSubject {
  ownerId: string;
  universityId?: string | null;
  visibility?: ResourceVisibility;
  moduleMember?: boolean;
  validRestrictedLink?: boolean;
  isTakedownOrDeleted?: boolean;
  allowPrivilegedReviewer?: boolean;
}
