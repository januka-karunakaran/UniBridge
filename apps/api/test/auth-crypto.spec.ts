import { AuthCryptoService } from "../src/auth/auth-crypto.service";

describe("AuthCryptoService", () => {
  const service = new AuthCryptoService();

  it("hashes and verifies passwords with scrypt and rejects invalid passwords", async () => {
    const hash = await service.hashPassword("CorrectHorseBatteryStaple!9");
    expect(hash.startsWith("scrypt:")).toBe(true);
    await expect(
      service.verifyPassword("CorrectHorseBatteryStaple!9", hash),
    ).resolves.toBe(true);
    await expect(
      service.verifyPassword("wrong-password", hash),
    ).resolves.toBe(false);
    await expect(service.verifyPassword("any", "invalid-format")).resolves.toBe(
      false,
    );
  });

  it("generates opaque tokens and deterministic SHA-256 hashes", () => {
    const tokenA = service.generateOpaqueToken();
    const tokenB = service.generateOpaqueToken();
    expect(tokenA).not.toBe(tokenB);
    expect(service.hashToken(tokenA)).toHaveLength(64);
    expect(service.hashToken(tokenA)).toBe(service.hashToken(tokenA));
  });

  it("signs and verifies HS256 access tokens and rejects tampered or expired tokens", () => {
    const secret = "test-jwt-secret-at-least-32-chars-long";
    const token = service.signAccessToken(
      {
        sub: "user-123",
        email: "student@uni.lk",
        role: "STUDENT",
        emailVerified: true,
      },
      secret,
      60,
    );

    const verified = service.verifyAccessToken(token, secret);
    expect(verified).toMatchObject({
      sub: "user-123",
      email: "student@uni.lk",
      role: "STUDENT",
      emailVerified: true,
    });

    expect(service.verifyAccessToken(`${token}tamper`, secret)).toBeNull();
    expect(service.verifyAccessToken(token, "wrong-secret")).toBeNull();

    const expired = service.signAccessToken(
      {
        sub: "user-123",
        email: "student@uni.lk",
        role: "STUDENT",
        emailVerified: true,
      },
      secret,
      -5,
    );
    expect(service.verifyAccessToken(expired, secret)).toBeNull();
  });
});
