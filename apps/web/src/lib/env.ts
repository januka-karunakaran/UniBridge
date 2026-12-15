const DEFAULT_API_BASE_URL = "http://localhost:4000/api/v1";

/**
 * Validates and normalizes the public API base URL without trailing slash.
 */
export function normalizeApiBaseUrl(raw?: string): string {
  const candidate = (raw ?? DEFAULT_API_BASE_URL).trim();
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error(`Invalid NEXT_PUBLIC_API_BASE_URL: ${candidate}`);
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(
      `Unsupported protocol in NEXT_PUBLIC_API_BASE_URL: ${parsed.protocol}`,
    );
  }

  return candidate.replace(/\/+$/, "");
}

export function getPublicApiBaseUrl(): string {
  return normalizeApiBaseUrl(process.env.NEXT_PUBLIC_API_BASE_URL);
}
