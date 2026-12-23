import {
  BadRequestException,
  ConflictException,
  Injectable,
} from "@nestjs/common";
import { UserRole, VerificationTokenPurpose } from "@prisma/client";

import { PrismaService } from "../database/prisma.service";
import { AuthCryptoService } from "./auth-crypto.service";
import type { RegisterDto } from "./dto/register.dto";

const EMAIL_VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;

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
}
