import { apiClient } from "@/shared/api/client";
import type { operations } from "@/shared/api/generated/schema";

export const registrationService = {

  async registrationRequestsList(
    params?: operations["registration_requests_list"]["parameters"]["query"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["registration_requests_list"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `registration-requests/`,
      signal,
      params,
    });

    return response.data;
  },

  async registrationRequestsRetrieve(
    id: string,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["registration_requests_retrieve"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `registration-requests/${encodeURIComponent(id)}/`,
      signal,
    });

    return response.data;
  },

  async registrationRequestsApproveCreate(
    id: string,
    body: NonNullable<operations["registration_requests_approve_create"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["registration_requests_approve_create"]["responses"][200]["content"]["application/json"]
    >({
      method: "POST",
      url: `registration-requests/${encodeURIComponent(id)}/approve/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async registrationRequestsRejectCreate(
    id: string,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["registration_requests_reject_create"]["responses"][200]["content"]["application/json"]
    >({
      method: "POST",
      url: `registration-requests/${encodeURIComponent(id)}/reject/`,
      signal,
    });

    return response.data;
  },
};
