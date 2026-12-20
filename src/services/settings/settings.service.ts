import { apiClient } from "@/shared/api/client";
import type { operations } from "@/shared/api/generated/schema";

export const settingsService = {

  async rolesRetrieve(
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["roles_retrieve"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `roles/`,
      signal,
    });

    return response.data;
  },

  async settingsRetrieve(
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["settings_retrieve"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `settings/`,
      signal,
    });

    return response.data;
  },

  async settingsUpdate(
    body: NonNullable<operations["settings_update"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["settings_update"]["responses"][200]["content"]["application/json"]
    >({
      method: "PUT",
      url: `settings/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async settingsPartialUpdate(
    body?: NonNullable<operations["settings_partial_update"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["settings_partial_update"]["responses"][200]["content"]["application/json"]
    >({
      method: "PATCH",
      url: `settings/`,
      signal,
      data: body,
    });

    return response.data;
  },
};
