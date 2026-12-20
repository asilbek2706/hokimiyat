import axios from "axios";

import { authService } from "@/services/auth/auth.service";
import { mapAuthUser } from "@/services/auth/auth.mapper";
import { tokenManager } from "@/shared/api/token-manager";

import {
  demoEnabled,
  useSessionStore,
} from "@/stores/auth/session.store";

let pendingRestore: Promise<void> | null = null;

async function restoreSession(): Promise<void> {
  if (demoEnabled) return;

  const session = useSessionStore.getState();

  if (session.user || !tokenManager.hasSession()) {
    return;
  }

  const generation = tokenManager.getGeneration();

  try {
    const profile = await authService.getMe();

    if (generation !== tokenManager.getGeneration()) {
      return;
    }

    if (!profile.active) {
      useSessionStore.getState().clearSession();
      return;
    }

    useSessionStore.setState({
      user: mapAuthUser(profile),
      profile,
      permissions: profile.permissions ?? [],
    });
  } catch (error) {
    if (generation !== tokenManager.getGeneration()) {
      return;
    }

    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401
    ) {
      useSessionStore.getState().clearSession();
      return;
    }

    throw error;
  }
}

export function initializeSession(): Promise<void> {
  if (!pendingRestore) {
    pendingRestore = restoreSession().finally(() => {
      pendingRestore = null;
    });
  }

  return pendingRestore;
}
