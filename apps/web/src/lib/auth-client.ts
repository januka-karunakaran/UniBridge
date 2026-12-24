export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
  emailVerified: boolean;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  user: AuthUser;
}

const DEFAULT_API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:4000";

async function postAuth<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const response = await fetch(`${DEFAULT_API_BASE}/api/v1/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json()) as T & {
    error?: { message?: string };
    message?: string;
  };
  if (!response.ok) {
    throw new Error(
      data?.error?.message ?? data?.message ?? `Request failed (${response.status})`,
    );
  }
  return data;
}

export function loginWithPassword(email: string, password: string) {
  return postAuth<AuthSession>("login", { email, password });
}

export function registerStudent(
  fullName: string,
  email: string,
  password: string,
) {
  return postAuth<{ user: AuthUser; verificationRequired: boolean }>(
    "register",
    { fullName, email, password },
  );
}

export function requestPasswordReset(email: string) {
  return postAuth<{ accepted: boolean }>("password-reset/request", { email });
}
