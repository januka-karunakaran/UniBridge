import { randomUUID } from "node:crypto";
import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { UserRole, VerificationTokenPurpose } from "@prisma/client";

import { PrismaService } from "../database/prisma.service";
import { AuthCryptoService } from "./auth-crypto.service";
import type { LoginDto } from "./dto/login.dto";
import type { RegisterDto } from "./dto/register.dto";

const EMAIL_VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const FALLBACK_DEV_JWT_SECRET = "unibridge-dev-only-jwt-secret-change-me-32ch";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly authCrypto: AuthCryptoService,
  ) {}

  async register(dto: RegisterDto) {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException("An account with this email already exists.");
    }

    const passwordHash = await this.authCrypto.hashPassword(dto.password);
    const rawVerificationToken = this.authCrypto.generateOpaqueToken(32);
    const tokenHash = this.authCrypto.hashToken(rawVerificationToken);
    const expiresAt = new Date(Date.now() + EMAIL_VERIFICATION_TTL_MS);

    const user = await this.prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        fullName: dto.fullName.trim(),
        role: UserRole.STUDENT,
        verificationTokens: {
          create: {
            purpose: VerificationTokenPurpose.EMAIL_VERIFICATION,
            tokenHash,
            expiresAt,
          },
        },
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        emailVerifiedAt: true,
        createdAt: true,
      },
    });

    return {
      user,
      verificationRequired: true,
      // Returned in non-production for local/CI verification without SMTP.
      ...(process.env.NODE_ENV !== "production"
        ? { verificationToken: rawVerificationToken }
        : {}),
    };
  }

  async verifyEmail(rawToken: string) {
    const tokenHash = this.authCrypto.hashToken(rawToken.trim());
    const record = await this.prisma.authVerificationToken.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        userId: true,
        purpose: true,
        expiresAt: true,
        consumedAt: true,
      },
    });

    if (
      !record ||
      record.purpose !== VerificationTokenPurpose.EMAIL_VERIFICATION ||
      record.consumedAt !== null ||
      record.expiresAt <= new Date()
    ) {
      throw new BadRequestException("Invalid or expired verification token.");
    }

    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.authVerificationToken.update({
        where: { id: record.id },
        data: { consumedAt: now },
      }),
      this.prisma.user.update({
        where: { id: record.userId },
        data: { emailVerifiedAt: now },
      }),
    ]);

    return { verified: true, verifiedAt: now.toISOString() };
  }

  private getJwtSecret(): string {
    return process.env.JWT_ACCESS_SECRET || FALLBACK_DEV_JWT_SECRET;
  }

  async login(dto: LoginDto) {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: {
        id: true,
        email: true,
        passwordHash: true,
        fullName: true,
        role: true,
        emailVerifiedAt: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    const passwordValid = await this.authCrypto.verifyPassword(
      dto.password,
      user.passwordHash,
    );
    if (!passwordValid) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    const rawRefreshToken = this.authCrypto.generateOpaqueToken(48);
    const refreshTokenHash = this.authCrypto.hashToken(rawRefreshToken);
    const familyId = randomUUID();
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: refreshTokenHash,
        familyId,
        expiresAt,
      },
    });

    const accessToken = this.authCrypto.signAccessToken(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerifiedAt !== null,
      },
      this.getJwtSecret(),
    );

    return {
      accessToken,
      refreshToken: rawRefreshToken,
      tokenType: "Bearer",
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        emailVerified: user.emailVerifiedAt !== null,
      },
    };
  }

  async refresh(rawRefreshToken: string) {
    const tokenHash = this.authCrypto.hashToken(rawRefreshToken.trim());
    const existing = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            emailVerifiedAt: true,
            isActive: true,
          },
        },
      },
    });

    if (!existing || !existing.user.isActive) {
      throw new UnauthorizedException("Invalid refresh token.");
    }

    if (existing.revokedAt !== null) {
      // Reuse detected: revoke the entire token family immediately.
      await this.prisma.refreshToken.updateMany({
        where: { familyId: existing.familyId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException("Refresh token reuse detected.");
    }

    if (existing.expiresAt <= new Date()) {
      throw new UnauthorizedException("Refresh token expired.");
    }

    const nextRawToken = this.authCrypto.generateOpaqueToken(48);
    const nextTokenHash = this.authCrypto.hashToken(nextRawToken);
    const nextTokenId = randomUUID();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + REFRESH_TOKEN_TTL_MS);

    await this.prisma.$transaction([
      this.prisma.refreshToken.update({
        where: { id: existing.id },
        data: { revokedAt: now, replacedById: nextTokenId },
      }),
      this.prisma.refreshToken.create({
        data: {
          id: nextTokenId,
          userId: existing.userId,
          tokenHash: nextTokenHash,
          familyId: existing.familyId,
          expiresAt,
        },
      }),
    ]);

    const accessToken = this.authCrypto.signAccessToken(
      {
        sub: existing.user.id,
        email: existing.user.email,
        role: existing.user.role,
        emailVerified: existing.user.emailVerifiedAt !== null,
      },
      this.getJwtSecret(),
    );

    return {
      accessToken,
      refreshToken: nextRawToken,
      tokenType: "Bearer",
    };
  }

  async logout(rawRefreshToken: string) {
    const tokenHash = this.authCrypto.hashToken(rawRefreshToken.trim());
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { loggedOut: true };
  }

  async requestPasswordReset(email: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true, isActive: true },
    });

    if (!user || !user.isActive) {
      return { accepted: true };
    }

    const rawResetToken = this.authCrypto.generateOpaqueToken(32);
    const tokenHash = this.authCrypto.hashToken(rawResetToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await this.prisma.authVerificationToken.create({
      data: {
        userId: user.id,
        purpose: VerificationTokenPurpose.PASSWORD_RESET,
        tokenHash,
        expiresAt,
      },
    });

    return {
      accepted: true,
      ...(process.env.NODE_ENV !== "production"
        ? { resetToken: rawResetToken }
        : {}),
    };
  }

  async confirmPasswordReset(rawToken: string, newPassword: string) {
    const tokenHash = this.authCrypto.hashToken(rawToken.trim());
    const record = await this.prisma.authVerificationToken.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        userId: true,
        purpose: true,
        expiresAt: true,
        consumedAt: true,
      },
    });

    if (
      !record ||
      record.purpose !== VerificationTokenPurpose.PASSWORD_RESET ||
      record.consumedAt !== null ||
      record.expiresAt <= new Date()
    ) {
      throw new BadRequestException("Invalid or expired password reset token.");
    }

    const passwordHash = await this.authCrypto.hashPassword(newPassword);
    const now = new Date();

    await this.prisma.$transaction([
      this.prisma.authVerificationToken.update({
        where: { id: record.id },
        data: { consumedAt: now },
      }),
      this.prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      }),
      this.prisma.refreshToken.updateMany({
        where: { userId: record.userId, revokedAt: null },
        data: { revokedAt: now },
      }),
    ]);

    return { reset: true };
  }
}
