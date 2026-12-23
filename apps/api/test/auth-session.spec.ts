import { UnauthorizedException } from "@nestjs/common";
import { UserRole } from "@prisma/client";

import { AuthCryptoService } from "../src/auth/auth-crypto.service";
import { AuthService } from "../src/auth/auth.service";
import type { PrismaService } from "../src/database/prisma.service";

describe("AuthService (login, refresh rotation, logout)", () => {
  const authCrypto = new AuthCryptoService();

  it("logs in valid user and issues access + refresh tokens", async () => {
    const passwordHash = await authCrypto.hashPassword("ValidPass!234");
    const createMock = jest.fn(() => Promise.resolve({ id: "rt-1" }));
    const prisma = {
      user: {
        findUnique: jest.fn(() =>
          Promise.resolve({
            id: "user-1",
            email: "student@uni.lk",
            passwordHash,
            fullName: "Nimal",
            role: UserRole.STUDENT,
            emailVerifiedAt: new Date(),
            isActive: true,
          }),
        ),
      },
      refreshToken: {
        create: createMock,
      },
    } as unknown as PrismaService;

    const service = new AuthService(prisma, authCrypto);
    const result = await service.login({
      email: "student@uni.lk",
      password: "ValidPass!234",
    });

    expect(result.tokenType).toBe("Bearer");
    expect(result.accessToken).toBeTruthy();
    expect(result.refreshToken).toBeTruthy();
    expect(createMock).toHaveBeenCalledTimes(1);
  });

  it("rotates valid refresh token and revokes family on reuse", async () => {
    const updateManyMock = jest.fn(() => Promise.resolve({ count: 2 }));
    const txMock = jest.fn((ops: unknown[]) => Promise.resolve(ops));
    const prisma = {
      refreshToken: {
        findUnique: jest
          .fn()
          .mockResolvedValueOnce({
            id: "rt-1",
            userId: "user-1",
            familyId: "fam-1",
            revokedAt: null,
            expiresAt: new Date(Date.now() + 60_000),
            user: {
              id: "user-1",
              email: "student@uni.lk",
              role: UserRole.STUDENT,
              emailVerifiedAt: new Date(),
              isActive: true,
            },
          })
          .mockResolvedValueOnce({
            id: "rt-1",
            userId: "user-1",
            familyId: "fam-1",
            revokedAt: new Date(),
            expiresAt: new Date(Date.now() + 60_000),
            user: {
              id: "user-1",
              email: "student@uni.lk",
              role: UserRole.STUDENT,
              emailVerifiedAt: new Date(),
              isActive: true,
            },
          }),
        update: jest.fn(),
        create: jest.fn(),
        updateMany: updateManyMock,
      },
      $transaction: txMock,
    } as unknown as PrismaService;

    const service = new AuthService(prisma, authCrypto);
    const rotated = await service.refresh("raw-refresh-token-123456");
    expect(rotated.accessToken).toBeTruthy();
    expect(rotated.refreshToken).toBeTruthy();
    expect(txMock).toHaveBeenCalledTimes(1);

    await expect(service.refresh("reused-token-123456")).rejects.toThrow(
      UnauthorizedException,
    );
    expect(updateManyMock).toHaveBeenCalledTimes(1);
  });

  it("revokes refresh token on logout", async () => {
    const updateManyMock = jest.fn(() => Promise.resolve({ count: 1 }));
    const prisma = {
      refreshToken: {
        updateMany: updateManyMock,
      },
    } as unknown as PrismaService;

    const service = new AuthService(prisma, authCrypto);
    const res = await service.logout("raw-refresh-token-123456");
    expect(res).toEqual({ loggedOut: true });
    expect(updateManyMock).toHaveBeenCalledTimes(1);
  });
});
