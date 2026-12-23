import {
  createHmac,
  randomBytes,
  scrypt,
  timingSafeEqual,
  createHash,
} from "node:crypto";
import { Injectable } from "@nestjs/common";
import type { UserRole } from "@prisma/client";

export interface AccessTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  emailVerified: boolean;
  iat: number;
  exp: number;
}

const SCRYPT_KEY_LENGTH = 64;
const DEFAULT_ACCESS_TTL_SECONDS = 900;

@Injectable()
export class AuthCryptoService {
  async hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16).toString("hex");
    const derivedKey = await new Promise<Buffer>((resolve, reject) => {
      scrypt(password, salt, SCRYPT_KEY_LENGTH, (err, key) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(key);
      });
    });
    return `scrypt:${salt}:${derivedKey.toString("hex")}`;
  }

  async verifyPassword(password: string, storedHash: string): Promise<boolean> {
    const parts = storedHash.split(":");
    if (parts.length !== 3 || parts[0] !== "scrypt") {
      return false;
    }
    const [, salt, expectedHex] = parts;
    if (!salt || !expectedHex) {
      return false;
    }
    const expectedBuffer = Buffer.from(expectedHex, "hex");
    const derivedKey = await new Promise<Buffer>((resolve, reject) => {
      scrypt(password, salt, expectedBuffer.length, (err, key) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(key);
      });
    });
    if (derivedKey.length !== expectedBuffer.length) {
      return false;
    }
    return timingSafeEqual(derivedKey, expectedBuffer);
  }

  generateOpaqueToken(byteLength = 32): string {
    return randomBytes(byteLength).toString("base64url");
  }

  hashToken(rawToken: string): string {
    return createHash("sha256").update(rawToken).digest("hex");
  }

  signAccessToken(
    claims: Omit<AccessTokenPayload, "iat" | "exp">,
    secret: string,
    ttlSeconds = DEFAULT_ACCESS_TTL_SECONDS,
  ): string {
    const nowSeconds = Math.floor(Date.now() / 1000);
    const payload: AccessTokenPayload = {
      ...claims,
      iat: nowSeconds,
      exp: nowSeconds + ttlSeconds,
    };
    const headerSegment = Buffer.from(
      JSON.stringify({ alg: "HS256", typ: "JWT" }),
    ).toString("base64url");
    const payloadSegment = Buffer.from(JSON.stringify(payload)).toString(
      "base64url",
    );
    const signingInput = `${headerSegment}.${payloadSegment}`;
    const signature = createHmac("sha256", secret)
      .update(signingInput)
      .digest("base64url");
    return `${signingInput}.${signature}`;
  }

  verifyAccessToken(token: string, secret: string): AccessTokenPayload | null {
    const segments = token.split(".");
    if (segments.length !== 3) {
      return null;
    }
    const [headerSegment, payloadSegment, signatureSegment] = segments;
    if (!headerSegment || !payloadSegment || !signatureSegment) {
      return null;
    }

    const signingInput = `${headerSegment}.${payloadSegment}`;
    const expectedSignature = createHmac("sha256", secret)
      .update(signingInput)
      .digest();
    const providedSignature = Buffer.from(signatureSegment, "base64url");
    if (
      expectedSignature.length !== providedSignature.length ||
      !timingSafeEqual(expectedSignature, providedSignature)
    ) {
      return null;
    }

    try {
      const decoded = JSON.parse(
        Buffer.from(payloadSegment, "base64url").toString("utf8"),
      ) as AccessTokenPayload;
      if (
        typeof decoded.sub !== "string" ||
        typeof decoded.exp !== "number" ||
        decoded.exp <= Math.floor(Date.now() / 1000)
      ) {
        return null;
      }
      return decoded;
    } catch {
      return null;
    }
  }
}
