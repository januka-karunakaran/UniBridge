import { BadRequestException } from "@nestjs/common";
import { VerificationTokenPurpose } from "@prisma/client";

import { AuthCryptoService } from "../src/auth/auth-crypto.service";
import { AuthService } from "../src/auth/auth.service";
import type { PrismaService } from "../src/database/prisma.service";

describe("AuthService (password reset)", () => {
  const authCrypto = new AuthCryptoService();

  it("issues reset token for active user and returns generic accepted for unknown email", async () => {
    const createMock = jest.fn(() => Promise.resolve({ id: "rst-1" }));
    const prisma = {
      user: {
        findUnique: jest
          .fn()
          .mockResolvedValueOnce({ id: "user-1", isActive: true })
          .mockResolvedValueOnce(null),
      },
      authVerificationToken: {
        create: createMock,
      },
    } as unknown as PrismaService;

    const service = new AuthService(prisma, authCrypto);
    const known = await service.requestPasswordReset("student@uni.lk");
    expect(known.accepted).toBe(true);
    expect(known.resetToken).toBeDefined();
    expect(createMock).toHaveBeenCalledTimes(1);

    const unknown = await service.requestPasswordReset("nobody@uni.lk");
    expect(unknown).toEqual({ accepted: true });
  });

  it("confirms password reset, revokes active refresh tokens, and rejects invalid tokens", async () => {
    const txMock = jest.fn((ops: unknown[]) => Promise.resolve(ops));
    const prisma = {
      authVerificationToken: {
        findUnique: jest
          .fn()
          .mockResolvedValueOnce({
            id: "rst-1",
            userId: "user-1",
            purpose: VerificationTokenPurpose.PASSWORD_RESET,
            expiresAt: new Date(Date.now() + 60_000),
            consumedAt: null,
          })
          .mockResolvedValueOnce(null),
        update: jest.fn(),
      },
      user: {
        update: jest.fn(),
      },
      refreshToken: {
        updateMany: jest.fn(),
      },
      $transaction: txMock,
    } as unknown as PrismaService;

    const service = new AuthService(prisma, authCrypto);
    const res = await service.confirmPasswordReset(
      "valid-reset-token-123456",
      "NewStrongPass!999",
    );
    expect(res).toEqual({ reset: true });
    expect(txMock).toHaveBeenCalledTimes(1);

    await expect(
      service.confirmPasswordReset("bad-token-123456", "NewStrongPass!999"),
    ).rejects.toThrow(BadRequestException);
  });
});
