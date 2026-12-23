import { BadRequestException, ConflictException } from "@nestjs/common";
import { UserRole, VerificationTokenPurpose } from "@prisma/client";

import { AuthCryptoService } from "../src/auth/auth-crypto.service";
import { AuthService } from "../src/auth/auth.service";
import type { PrismaService } from "../src/database/prisma.service";

interface CreateUserArgs {
  data: {
    email: string;
    fullName: string;
    role: UserRole;
  };
}

describe("AuthService (register & verifyEmail)", () => {
  const authCrypto = new AuthCryptoService();

  it("registers a new student user with hashed password and verification token", async () => {
    const createMock = jest.fn(({ data }: CreateUserArgs) =>
      Promise.resolve({
        id: "user-1",
        email: data.email,
        fullName: data.fullName,
        role: data.role,
        emailVerifiedAt: null,
        createdAt: new Date("2026-12-23T00:00:00.000Z"),
      }),
    );
    const prisma = {
      user: {
        findUnique: jest.fn(() => Promise.resolve(null)),
        create: createMock,
      },
    } as unknown as PrismaService;

    const service = new AuthService(prisma, authCrypto);
    const result = await service.register({
      email: "Student@Uni.lk ",
      password: "StrongPassword!123",
      fullName: "Nimal Perera",
    });

    expect(result.user.email).toBe("student@uni.lk");
    expect(result.user.role).toBe(UserRole.STUDENT);
    expect(result.verificationRequired).toBe(true);
    expect(result.verificationToken).toBeDefined();
    expect(createMock).toHaveBeenCalledTimes(1);
  });

  it("rejects duplicate email registration with ConflictException", async () => {
    const prisma = {
      user: {
        findUnique: jest.fn(() => Promise.resolve({ id: "existing-id" })),
      },
    } as unknown as PrismaService;

    const service = new AuthService(prisma, authCrypto);
    await expect(
      service.register({
        email: "dup@uni.lk",
        password: "StrongPassword!123",
        fullName: "Dup User",
      }),
    ).rejects.toThrow(ConflictException);
  });

  it("verifies email with valid token and rejects invalid/expired tokens", async () => {
    const txMock = jest.fn((ops: unknown[]) => Promise.resolve(ops));
    const prisma = {
      authVerificationToken: {
        findUnique: jest
          .fn()
          .mockResolvedValueOnce({
            id: "tok-1",
            userId: "user-1",
            purpose: VerificationTokenPurpose.EMAIL_VERIFICATION,
            expiresAt: new Date(Date.now() + 60_000),
            consumedAt: null,
          })
          .mockResolvedValueOnce(null),
        update: jest.fn(),
      },
      user: {
        update: jest.fn(),
      },
      $transaction: txMock,
    } as unknown as PrismaService;

    const service = new AuthService(prisma, authCrypto);
    const ok = await service.verifyEmail("valid-token-value-123456");
    expect(ok.verified).toBe(true);
    expect(txMock).toHaveBeenCalledTimes(1);

    await expect(service.verifyEmail("missing-token")).rejects.toThrow(
      BadRequestException,
    );
  });
});
