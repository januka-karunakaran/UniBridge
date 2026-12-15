import {
  canAccessCollaboration,
  canAccessOwnedRecord,
  canAccessParticipantRecord,
  canAccessScopedResource,
  hasAnyRole,
  isActorActive,
} from "../src/authz/authz.policy";
import { AuthzService } from "../src/authz/authz.service";
import type { ActorIdentity } from "../src/authz/authz.types";

const activeStudent: ActorIdentity = {
  userId: "user-1",
  emailVerified: true,
  status: "ACTIVE",
  roles: ["STUDENT"],
  universityId: "uni-1",
};

const unverifiedStudent: ActorIdentity = {
  ...activeStudent,
  userId: "user-unverified",
  emailVerified: false,
};

const suspendedStudent: ActorIdentity = {
  ...activeStudent,
  userId: "user-suspended",
  status: "SUSPENDED",
};

const activeAdmin: ActorIdentity = {
  userId: "admin-1",
  emailVerified: true,
  status: "ACTIVE",
  roles: ["ADMIN"],
  universityId: "uni-1",
};

describe("Shared Authorization Policy (fail-closed)", () => {
  it("denies missing, pending, or suspended actors", () => {
    expect(isActorActive(null)).toBe(false);
    expect(isActorActive(undefined)).toBe(false);
    expect(isActorActive(suspendedStudent)).toBe(false);
    expect(
      isActorActive({ ...activeStudent, status: "PENDING_VERIFICATION" }),
    ).toBe(false);
    expect(isActorActive(activeStudent)).toBe(true);
  });

  it("requires verified email for collaboration access", () => {
    expect(canAccessCollaboration(unverifiedStudent)).toBe(false);
    expect(canAccessCollaboration(suspendedStudent)).toBe(false);
    expect(canAccessCollaboration(activeStudent)).toBe(true);
  });

  it("denies empty role requirements and unauthorized roles", () => {
    expect(hasAnyRole(activeStudent, [])).toBe(false);
    expect(hasAnyRole(activeStudent, ["ADMIN", "MODERATOR"])).toBe(false);
    expect(hasAnyRole(suspendedStudent, ["STUDENT"])).toBe(false);
    expect(hasAnyRole(activeStudent, ["STUDENT"])).toBe(true);
  });

  it("enforces ownership and participant boundaries", () => {
    expect(canAccessOwnedRecord(activeStudent, "user-1")).toEqual({
      allowed: true,
      reason: "OWNER",
    });
    expect(canAccessOwnedRecord(activeStudent, "user-2")).toEqual({
      allowed: false,
      reason: "NOT_OWNER",
    });
    expect(
      canAccessOwnedRecord(activeAdmin, "user-2", { allowAdmin: false }).allowed,
    ).toBe(false);
    expect(
      canAccessOwnedRecord(activeAdmin, "user-2", { allowAdmin: true }),
    ).toEqual({
      allowed: true,
      reason: "ADMIN_OVERRIDE",
    });

    expect(
      canAccessParticipantRecord(activeStudent, ["user-1", "mentor-1"]),
    ).toEqual({
      allowed: true,
      reason: "PARTICIPANT",
    });
    expect(
      canAccessParticipantRecord(unverifiedStudent, ["user-unverified"]),
    ).toEqual({
      allowed: false,
      reason: "EMAIL_UNVERIFIED",
    });
    expect(canAccessParticipantRecord(activeStudent, ["user-2"])).toEqual({
      allowed: false,
      reason: "NOT_PARTICIPANT",
    });
  });

  it("enforces private, module-shared, link-restricted, cross-university, and takedown rules", () => {
    expect(
      canAccessScopedResource(activeStudent, {
        ownerId: "user-2",
        visibility: "PRIVATE",
      }),
    ).toEqual({ allowed: false, reason: "PRIVATE_OWNER_ONLY" });

    expect(
      canAccessScopedResource(activeStudent, {
        ownerId: "user-1",
        visibility: "PRIVATE",
      }),
    ).toEqual({ allowed: true, reason: "OWNER" });

    expect(
      canAccessScopedResource(activeStudent, {
        ownerId: "user-2",
        visibility: "MODULE_SHARED",
        universityId: "uni-2",
        moduleMember: true,
      }),
    ).toEqual({ allowed: false, reason: "CROSS_UNIVERSITY_DENIED" });

    expect(
      canAccessScopedResource(activeStudent, {
        ownerId: "user-2",
        visibility: "MODULE_SHARED",
        universityId: "uni-1",
        moduleMember: false,
      }),
    ).toEqual({ allowed: false, reason: "MODULE_MEMBERSHIP_REQUIRED" });

    expect(
      canAccessScopedResource(activeStudent, {
        ownerId: "user-2",
        visibility: "MODULE_SHARED",
        universityId: "uni-1",
        moduleMember: true,
      }),
    ).toEqual({ allowed: true, reason: "MODULE_SHARED_MEMBER" });

    expect(
      canAccessScopedResource(activeStudent, {
        ownerId: "user-2",
        visibility: "LINK_RESTRICTED",
        validRestrictedLink: false,
      }),
    ).toEqual({ allowed: false, reason: "RESTRICTED_LINK_REQUIRED" });

    expect(
      canAccessScopedResource(activeStudent, {
        ownerId: "user-2",
        visibility: "LINK_RESTRICTED",
        validRestrictedLink: true,
      }),
    ).toEqual({ allowed: true, reason: "LINK_RESTRICTED_GRANT" });

    expect(
      canAccessScopedResource(activeStudent, {
        ownerId: "user-1",
        visibility: "PRIVATE",
        isTakedownOrDeleted: true,
      }),
    ).toEqual({ allowed: false, reason: "RESOURCE_TAKEN_DOWN_OR_DELETED" });
  });

  it("throws ForbiddenException from AuthzService helper assertions on denial", () => {
    const service = new AuthzService();
    expect(() => service.assertRoleOrThrow(activeStudent, ["ADMIN"])).toThrow();
    expect(() => service.assertOwnerOrThrow(activeStudent, "other-user")).toThrow();
    expect(() =>
      service.assertParticipantOrThrow(activeStudent, ["other-user"]),
    ).toThrow();
    expect(() =>
      service.assertResourceAccessOrThrow(activeStudent, {
        ownerId: "other-user",
        visibility: "PRIVATE",
      }),
    ).toThrow();
  });
});
