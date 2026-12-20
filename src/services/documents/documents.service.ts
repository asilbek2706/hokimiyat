import { publicApiClient, apiClient } from "@/shared/api/client";
import type { operations } from "@/shared/api/generated/schema";

export const documentsService = {

  async filesRetrieve(
    token: string,
    params?: operations["files_retrieve"]["parameters"]["query"],
    signal?: AbortSignal,
  ) {
    const response = await publicApiClient.request<
      Blob
    >({
      method: "GET",
      url: `files/${encodeURIComponent(token)}/`,
      signal,
      params,
      responseType: "blob",
    });

    return response.data;
  },

  async tasksDocumentsList(
    id: string,
    params?: operations["tasks_documents_list"]["parameters"]["query"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["tasks_documents_list"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `tasks/${encodeURIComponent(id)}/documents/`,
      signal,
      params,
    });

    return response.data;
  },

  async tasksDocumentsCreate(
    id: string,
    body: FormData,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["tasks_documents_create"]["responses"][201]["content"]["application/json"]
    >({
      method: "POST",
      url: `tasks/${encodeURIComponent(id)}/documents/`,
      signal,
      data: body,
    });

    return response.data;
  },

  async tasksDocumentsViewCreate(
    documentId: string,
    id: string,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["tasks_documents_view_create"]["responses"][200]["content"]["application/json"]
    >({
      method: "POST",
      url: `tasks/${encodeURIComponent(id)}/documents/${encodeURIComponent(documentId)}/view/`,
      signal,
    });

    return response.data;
  },
};
