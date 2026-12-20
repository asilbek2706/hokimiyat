import { create } from "zustand";

import {
  authService,
  type AuthUser,
  type AuthResponse,
} from "@/services/auth/auth.service";

import { mapAuthUser } from "@/services/auth/auth.mapper";
import { tokenManager } from "@/shared/api/token-manager";
import { queryClient } from "@/shared/api/query-client";


import type { Role } from "@/shared/constants/permissions";

import type { User } from "@/shared/types/domain";



export const demoEnabled: boolean = false;

const storageKey = "hokimlik-demo-role";


interface SessionState {
  user: User | null;
  profile: AuthUser | null;
  permissions: string[];
  signingOut: boolean;

  authenticate: (response: AuthResponse) => Promise<void>;

  signInDemo: (role: Role) => void;
  switchRole: (role: Role) => void;

  signOut: () => Promise<void>;
  clearSession: () => void;
}

export const useSessionStore = create<SessionState>(
  (set, get) => ({
    user: null,
    profile: null,
    permissions: [],
    signingOut: false,

    authenticate: async (response) => {
      if (demoEnabled) {
        throw new Error("Demo rejimini o'chiring.");
      }

      if (!response.access || !response.refresh) {
        throw new Error("Server tokenlarni qaytarmadi.");
      }

      tokenManager.setTokens({
        access: response.access,
        refresh: response.refresh,
      });

      const generation = tokenManager.getGeneration();

      try {
        const profile = await authService.getMe();

        if (generation !== tokenManager.getGeneration()) {
          throw new Error("Sessiya o'zgargan.");
        }

        const user = mapAuthUser(profile);

        queryClient.clear();

        set({
          user,
          profile,
          permissions: profile.permissions ?? [],
        });
      } catch (error) {
        if (generation === tokenManager.getGeneration()) {
          tokenManager.clear();
        }

        throw error;
      }
    },

    signInDemo: () => {
      throw new Error("Demo login is disabled.");
    },

    switchRole: () => {
      throw new Error("Role switching is disabled.");
    },

    clearSession: () => {
      tokenManager.clear();
      queryClient.clear();

      try {
        sessionStorage.removeItem(storageKey);
      } catch {
        // Storage may be unavailable.
      }

      set({
        user: null,
        profile: null,
        permissions: [],
        signingOut: false,
      });
    },

    signOut: async () => {
      if (get().signingOut) return;

      set({ signingOut: true });

      const refresh = tokenManager.getRefreshToken();

      try {
        if (!demoEnabled && refresh) {
          await authService.logout(refresh);
        }
      } catch {
        console.warn(
          "Serverdagi sessiyani bekor qilish tasdiqlanmadi.",
        );
      } finally {
        get().clearSession();
      }
    },
  }),
);

function handleSessionExpired() {
  useSessionStore.getState().clearSession();
}

window.addEventListener(
  "auth:session-expired",
  handleSessionExpired,
);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    window.removeEventListener(
      "auth:session-expired",
      handleSessionExpired,
    );
  });
}

