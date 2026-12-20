import axios, {
  type InternalAxiosRequestConfig,
} from "axios";

import { apiConfig } from "@/shared/config/api.config";
import { tokenManager } from "./token-manager";

import type { ApiSchema } from "./types";

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  _generation?: number;
}

const configuration = {
  baseURL: apiConfig.baseURL,
  timeout: apiConfig.timeout,

  headers: {
    Accept: "application/json",
  },
};

export const publicApiClient = axios.create(configuration);

export const apiClient = axios.create(configuration);

let refreshing: Promise<string> | null = null;
let refreshGeneration = -1;

async function refreshAccessToken(
  generation: number,
): Promise<string> {
  const refresh = tokenManager.getRefreshToken();

  if (!refresh) {
    throw new Error("Sessiya mavjud emas.");
  }

  const { data } =
    await publicApiClient.post<ApiSchema<"TokenRefresh">>(
      "auth/refresh/",
      { refresh },
    );

  if (generation !== tokenManager.getGeneration()) {
    throw new Error("Sessiya o'zgargan.");
  }

  if (!data.access) {
    throw new Error("Access token olinmadi.");
  }

  tokenManager.updateTokens({
    access: data.access,
    refresh: data.refresh || refresh,
  });

  return data.access;
}

apiClient.interceptors.request.use((config: RetryConfig) => {
  const accessToken = tokenManager.getAccessToken();

  config._generation = tokenManager.getGeneration();

  if (accessToken) {
    config.headers.set(
      "Authorization",
      `Bearer ${accessToken}`,
    );
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,

  async (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      throw error;
    }

    const original = error.config as RetryConfig | undefined;

    if (
      !original ||
      error.response?.status !== 401 ||
      original._retry ||
      original.url === "auth/logout/" ||
      !tokenManager.getRefreshToken()
    ) {
      throw error;
    }

    const generation = tokenManager.getGeneration();

    if (original._generation !== generation) {
      throw error;
    }

    original._retry = true;

    const currentAccess = tokenManager.getAccessToken();

    if (
      currentAccess &&
      original.headers.get("Authorization") !==
        `Bearer ${currentAccess}`
    ) {
      return apiClient(original);
    }

    try {
      if (!refreshing || refreshGeneration !== generation) {
        refreshGeneration = generation;

        refreshing = refreshAccessToken(generation).finally(
          () => {
            if (refreshGeneration === generation) {
              refreshing = null;
            }
          },
        );
      }

      await refreshing;

      if (tokenManager.getGeneration() !== generation) {
        throw error;
      }

      return apiClient(original);
    } catch (refreshError) {
      if (
        generation === tokenManager.getGeneration() &&
        axios.isAxiosError(refreshError) &&
        [400, 401, 403].includes(
          refreshError.response?.status ?? 0,
        )
      ) {
        tokenManager.clear();

        window.dispatchEvent(
          new Event("auth:session-expired"),
        );
      }

      throw refreshError;
    }
  },
);
