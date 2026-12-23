export type MobileAppProfile = "development" | "preview" | "production";

export interface MobileEnvironmentConfig {
  profile: MobileAppProfile;
  apiBaseUrl: string;
}

const DEFAULT_API_BASE_URLS: Record<MobileAppProfile, string> = {
  development: "http://127.0.0.1:4000",
  preview: "https://staging-api.unibridge.lk",
  production: "https://api.unibridge.lk",
};

export function resolveMobileEnvironment(
  env: Record<string, string | undefined> = process.env,
): MobileEnvironmentConfig {
  const rawProfile = env.EXPO_PUBLIC_APP_ENV;
  const profile: MobileAppProfile =
    rawProfile === "preview" || rawProfile === "production"
      ? rawProfile
      : "development";

  const candidateUrl =
    env.EXPO_PUBLIC_API_BASE_URL?.trim() || DEFAULT_API_BASE_URLS[profile];
  const parsed = new URL(candidateUrl);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`Unsupported API protocol: ${parsed.protocol}`);
  }

  return {
    profile,
    apiBaseUrl: parsed.origin,
  };
}
