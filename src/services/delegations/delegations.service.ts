import { apiClient } from "@/shared/api/client";
import type { operations } from "@/shared/api/generated/schema";

export const delegationsService = {

  async delegationsList(
    params?: operations["delegations_list"]["parameters"]["query"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["delegations_list"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `delegations/`,
      signal,
      params,
    });

    return response.data;
  },

  async delegationsCreate(
    body: NonNullable<operations["delegations_create"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["delegations_create"]["responses"][201]["content"]["application/json"]
    >({
      method: "POST",
      url: `delegations/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async delegationsRetrieve(
    id: string,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["delegations_retrieve"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `delegations/${encodeURIComponent(id)}/`,
      signal,
    });

    return response.data;
  },

  async delegationsRevokeCreate(
    id: string,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["delegations_revoke_create"]["responses"][200]["content"]["application/json"]
    >({
      method: "POST",
      url: `delegations/${encodeURIComponent(id)}/revoke/`,
      signal,
    });

    return response.data;
  },
};
