export interface StoredAuthSession {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  user: {
    id: string;
    email: string;
    fullName: string;
    role: string;
  };
}

export interface TokenStorage {
  saveSession(session: StoredAuthSession): Promise<void>;
  loadSession(): Promise<StoredAuthSession | null>;
  clearSession(): Promise<void>;
}

/**
 * In-memory token storage fallback for tests and environments without
 * native SecureStore bindings.
 */
export function createMemoryTokenStorage(): TokenStorage {
  let current: StoredAuthSession | null = null;
  return {
    async saveSession(session: StoredAuthSession) {
      current = session;
    },
    async loadSession() {
      return current;
    },
    async clearSession() {
      current = null;
    },
  };
}
