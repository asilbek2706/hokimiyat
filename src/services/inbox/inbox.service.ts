import { apiClient } from "@/shared/api/client";
import type { operations } from "@/shared/api/generated/schema";

export const inboxService = {

  async inboxList(
    params?: operations["inbox_list"]["parameters"]["query"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["inbox_list"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `inbox/`,
      signal,
      params,
    });

    return response.data;
  },

  async inboxRetrieve(
    id: string,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["inbox_retrieve"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `inbox/${encodeURIComponent(id)}/`,
      signal,
    });

    return response.data;
  },

  async inboxAttachCreate(
    id: string,
    body: NonNullable<operations["inbox_attach_create"]["requestBody"]>["content"]["application/json"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["inbox_attach_create"]["responses"][200]["content"]["application/json"]
    >({
      method: "POST",
      url: `inbox/${encodeURIComponent(id)}/attach/`,
      signal,
      data: body,
    });

    return response.data;
  },
};
