import { apiClient } from "@/shared/api/client";
import type { operations } from "@/shared/api/generated/schema";

export const extensionsService = {

  async extensionRequestsList(
    params?: operations["extension_requests_list"]["parameters"]["query"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["extension_requests_list"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `extension-requests/`,
      signal,
      params,
    });

    return response.data;
  },

  async extensionRequestsCreate(
    body: NonNullable<operations["extension_requests_create"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["extension_requests_create"]["responses"][201]["content"]["application/json"]
    >({
      method: "POST",
      url: `extension-requests/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async extensionRequestsRetrieve(
    id: string,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["extension_requests_retrieve"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `extension-requests/${encodeURIComponent(id)}/`,
      signal,
    });

    return response.data;
  },

  async extensionRequestsDecideCreate(
    id: string,
    body: NonNullable<operations["extension_requests_decide_create"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["extension_requests_decide_create"]["responses"][200]["content"]["application/json"]
    >({
      method: "POST",
      url: `extension-requests/${encodeURIComponent(id)}/decide/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async extensionRequestsOpinionCreate(
    id: string,
    body: NonNullable<operations["extension_requests_opinion_create"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["extension_requests_opinion_create"]["responses"][200]["content"]["application/json"]
    >({
      method: "POST",
      url: `extension-requests/${encodeURIComponent(id)}/opinion/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async tasksExtensionRequestsList(
    id: string,
    params?: operations["tasks_extension_requests_list"]["parameters"]["query"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["tasks_extension_requests_list"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `tasks/${encodeURIComponent(id)}/extension-requests/`,
      signal,
      params,
    });

    return response.data;
  },
};
