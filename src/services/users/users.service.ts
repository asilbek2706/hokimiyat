import { apiClient } from "@/shared/api/client";
import type { operations } from "@/shared/api/generated/schema";

export const usersService = {

  async usersList(
    params?: operations["users_list"]["parameters"]["query"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["users_list"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `users/`,
      signal,
      params,
    });

    return response.data;
  },

  async usersCreate(
    body: NonNullable<operations["users_create"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["users_create"]["responses"][201]["content"]["application/json"]
    >({
      method: "POST",
      url: `users/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async usersRetrieve(
    id: string,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["users_retrieve"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `users/${encodeURIComponent(id)}/`,
      signal,
    });

    return response.data;
  },

  async usersUpdate(
    id: string,
    body: NonNullable<operations["users_update"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["users_update"]["responses"][200]["content"]["application/json"]
    >({
      method: "PUT",
      url: `users/${encodeURIComponent(id)}/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async usersPartialUpdate(
    id: string,
    body?: NonNullable<operations["users_partial_update"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["users_partial_update"]["responses"][200]["content"]["application/json"]
    >({
      method: "PATCH",
      url: `users/${encodeURIComponent(id)}/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async usersDestroy(
    id: string,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      void
    >({
      method: "DELETE",
      url: `users/${encodeURIComponent(id)}/`,
      signal,
    });

    return response.data;
  },

  async usersSetPasswordCreate(
    id: string,
    body: NonNullable<operations["users_set_password_create"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      void
    >({
      method: "POST",
      url: `users/${encodeURIComponent(id)}/set-password/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async usersImportCreate(
    body: NonNullable<operations["users_import_create"]["requestBody"]>["content"]["application/json"],
    params?: operations["users_import_create"]["parameters"]["query"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      Array<operations["users_retrieve"]["responses"][200]["content"]["application/json"]>
    >({
      method: "POST",
      url: `users/import/`,
      signal,
      data: body,
      params,
    });

    return response.data;
  },
};

