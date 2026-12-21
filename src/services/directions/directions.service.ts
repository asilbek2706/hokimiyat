import { apiClient } from "@/shared/api/client";
import type { operations } from "@/shared/api/generated/schema";

export const directionsService = {

  async directionsList(
    params?: operations["directions_list"]["parameters"]["query"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["directions_list"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `directions/`,
      signal,
      params,
    });

    return response.data;
  },

  async directionsCreate(
    body: NonNullable<operations["directions_create"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["directions_create"]["responses"][201]["content"]["application/json"]
    >({
      method: "POST",
      url: `directions/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async directionsRetrieve(
    id: string,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["directions_retrieve"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `directions/${encodeURIComponent(id)}/`,
      signal,
    });

    return response.data;
  },

  async directionsUpdate(
    id: string,
    body: NonNullable<operations["directions_update"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["directions_update"]["responses"][200]["content"]["application/json"]
    >({
      method: "PUT",
      url: `directions/${encodeURIComponent(id)}/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async directionsPartialUpdate(
    id: string,
    body?: NonNullable<operations["directions_partial_update"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["directions_partial_update"]["responses"][200]["content"]["application/json"]
    >({
      method: "PATCH",
      url: `directions/${encodeURIComponent(id)}/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async directionsDestroy(
    id: string,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      void
    >({
      method: "DELETE",
      url: `directions/${encodeURIComponent(id)}/`,
      signal,
    });

    return response.data;
  },
};
