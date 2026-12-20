import { apiClient } from "@/shared/api/client";
import type { operations } from "@/shared/api/generated/schema";

export const groupsService = {

  async groupsList(
    params?: operations["groups_list"]["parameters"]["query"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["groups_list"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `groups/`,
      signal,
      params,
    });

    return response.data;
  },

  async groupsCreate(
    body: NonNullable<operations["groups_create"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["groups_create"]["responses"][201]["content"]["application/json"]
    >({
      method: "POST",
      url: `groups/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async groupsRetrieve(
    id: string,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["groups_retrieve"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `groups/${encodeURIComponent(id)}/`,
      signal,
    });

    return response.data;
  },

  async groupsUpdate(
    id: string,
    body: NonNullable<operations["groups_update"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["groups_update"]["responses"][200]["content"]["application/json"]
    >({
      method: "PUT",
      url: `groups/${encodeURIComponent(id)}/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async groupsPartialUpdate(
    id: string,
    body?: NonNullable<operations["groups_partial_update"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["groups_partial_update"]["responses"][200]["content"]["application/json"]
    >({
      method: "PATCH",
      url: `groups/${encodeURIComponent(id)}/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async groupsDestroy(
    id: string,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      void
    >({
      method: "DELETE",
      url: `groups/${encodeURIComponent(id)}/`,
      signal,
    });

    return response.data;
  },
};
