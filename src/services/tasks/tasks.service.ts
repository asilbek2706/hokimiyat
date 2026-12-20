import { apiClient } from "@/shared/api/client";
import type { operations } from "@/shared/api/generated/schema";

export const tasksService = {

  async tasksList(
    params?: operations["tasks_list"]["parameters"]["query"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["tasks_list"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `tasks/`,
      signal,
      params,
      paramsSerializer: {
        indexes: null,
      },
    });

    return response.data;
  },

  async tasksCreate(
    body: NonNullable<operations["tasks_create"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["tasks_create"]["responses"][201]["content"]["application/json"]
    >({
      method: "POST",
      url: `tasks/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async tasksRetrieve(
    id: string,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["tasks_retrieve"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `tasks/${encodeURIComponent(id)}/`,
      signal,
    });

    return response.data;
  },

  async tasksAcceptCreate(
    id: string,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["tasks_accept_create"]["responses"][200]["content"]["application/json"]
    >({
      method: "POST",
      url: `tasks/${encodeURIComponent(id)}/accept/`,
      signal,
    });

    return response.data;
  },

  async tasksCancelCreate(
    id: string,
    body: NonNullable<operations["tasks_cancel_create"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["tasks_cancel_create"]["responses"][200]["content"]["application/json"]
    >({
      method: "POST",
      url: `tasks/${encodeURIComponent(id)}/cancel/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async tasksChangeDeadlineCreate(
    id: string,
    body: NonNullable<operations["tasks_change_deadline_create"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["tasks_change_deadline_create"]["responses"][200]["content"]["application/json"]
    >({
      method: "POST",
      url: `tasks/${encodeURIComponent(id)}/change-deadline/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async tasksCommentsList(
    id: string,
    params?: operations["tasks_comments_list"]["parameters"]["query"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["tasks_comments_list"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `tasks/${encodeURIComponent(id)}/comments/`,
      signal,
      params,
    });

    return response.data;
  },

  async tasksCommentsCreate(
    id: string,
    body: NonNullable<operations["tasks_comments_create"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["tasks_comments_create"]["responses"][201]["content"]["application/json"]
    >({
      method: "POST",
      url: `tasks/${encodeURIComponent(id)}/comments/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async tasksSubmitCreate(
    id: string,
    body?: NonNullable<operations["tasks_submit_create"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["tasks_submit_create"]["responses"][200]["content"]["application/json"]
    >({
      method: "POST",
      url: `tasks/${encodeURIComponent(id)}/submit/`,
      signal,
      data: body,
    });

    return response.data;
  },
};
