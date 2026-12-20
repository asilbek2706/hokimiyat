import { apiClient } from "@/shared/api/client";
import type { operations } from "@/shared/api/generated/schema";

export const mahallasService = {

  async mahallasList(
    params?: operations["mahallas_list"]["parameters"]["query"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["mahallas_list"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `mahallas/`,
      signal,
      params,
    });

    return response.data;
  },

  async mahallasCreate(
    body: NonNullable<operations["mahallas_create"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["mahallas_create"]["responses"][201]["content"]["application/json"]
    >({
      method: "POST",
      url: `mahallas/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async mahallasRetrieve(
    id: string,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["mahallas_retrieve"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `mahallas/${encodeURIComponent(id)}/`,
      signal,
    });

    return response.data;
  },

  async mahallasUpdate(
    id: string,
    body: NonNullable<operations["mahallas_update"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["mahallas_update"]["responses"][200]["content"]["application/json"]
    >({
      method: "PUT",
      url: `mahallas/${encodeURIComponent(id)}/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async mahallasPartialUpdate(
    id: string,
    body?: NonNullable<operations["mahallas_partial_update"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["mahallas_partial_update"]["responses"][200]["content"]["application/json"]
    >({
      method: "PATCH",
      url: `mahallas/${encodeURIComponent(id)}/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async mahallasDestroy(
    id: string,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      void
    >({
      method: "DELETE",
      url: `mahallas/${encodeURIComponent(id)}/`,
      signal,
    });

    return response.data;
  },
};
