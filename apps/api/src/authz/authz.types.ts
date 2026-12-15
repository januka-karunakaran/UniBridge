import {
  type ActorStatus,
  type ResourceVisibility,
  type Role,
  ROLES,
} from "@unibridge/contracts";

import type { RequestWithContext } from "../common/request-id.middleware";

export { ROLES };
export type { ActorStatus, ResourceVisibility, Role };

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
