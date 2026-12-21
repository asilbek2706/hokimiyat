export interface AuthTokens {
  access: string;
  refresh: string;
}

const STORAGE_KEY = "hokimlik.auth.session.v1";

let generation = 0;

function removeStoredTokens() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage may be unavailable.
  }
}

function readTokens(): AuthTokens | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);

    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<AuthTokens>;

    if (
      typeof parsed.access !== "string" ||
      !parsed.access ||
      typeof parsed.refresh !== "string" ||
      !parsed.refresh
    ) {
      removeStoredTokens();
      return null;
    }

    return {
      access: parsed.access,
      refresh: parsed.refresh,
    };
  } catch {
    removeStoredTokens();
    return null;
  }
}

let tokens: AuthTokens | null = readTokens();

function persistTokens(value: AuthTokens) {
  tokens = {
    access: value.access,
    refresh: value.refresh,
  };

  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(tokens),
    );
  } catch {
    removeStoredTokens();

    console.warn(
      "Sessiyani brauzer xotirasida saqlab bo'lmadi.",
    );
  }
}

export const tokenManager = {
  getAccessToken() {
    return tokens?.access ?? null;
  },

  getRefreshToken() {
    return tokens?.refresh ?? null;
  },

  getGeneration() {
    return generation;
  },

  setTokens(value: AuthTokens) {
    generation += 1;
    persistTokens(value);
  },

  updateTokens(value: AuthTokens) {
    persistTokens(value);
  },

  clear() {
    generation += 1;
    tokens = null;
    removeStoredTokens();
  },

  hasSession() {
    return Boolean(tokens?.access && tokens?.refresh);
  },
};
