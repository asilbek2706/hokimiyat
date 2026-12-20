import { apiClient } from "@/shared/api/client";
import type { operations } from "@/shared/api/generated/schema";

export const approvalsService = {

  async tasksReturnCreate(
    id: string,
    body: NonNullable<operations["tasks_return_create"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["tasks_return_create"]["responses"][200]["content"]["application/json"]
    >({
      method: "POST",
      url: `tasks/${encodeURIComponent(id)}/return/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async tasksSignCreate(
    id: string,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["tasks_sign_create"]["responses"][200]["content"]["application/json"]
    >({
      method: "POST",
      url: `tasks/${encodeURIComponent(id)}/sign/`,
      signal,
    });

    return response.data;
  },

  async tasksBulkSignCreate(
    body: NonNullable<operations["tasks_bulk_sign_create"]["requestBody"]>["content"]["application/json"],
    params?: operations["tasks_bulk_sign_create"]["parameters"]["query"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["tasks_bulk_sign_create"]["responses"][200]["content"]["application/json"]
    >({
      method: "POST",
      url: `tasks/bulk-sign/`,
      signal,
      data: body,
      params,
    });

    return response.data;
  },
};
