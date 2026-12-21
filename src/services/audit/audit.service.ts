import { apiClient } from "@/shared/api/client";
import type { operations } from "@/shared/api/generated/schema";

export const auditService = {

  async auditList(
    params?: operations["audit_list"]["parameters"]["query"],
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["audit_list"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `audit/`,
      signal,
      params,
    });

    return response.data;
  },

  async auditRetrieve(
    id: string,
    signal?: AbortSignal,
  ) {
    const response = await apiClient.request<
      operations["audit_retrieve"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `audit/${encodeURIComponent(id)}/`,
      signal,
    });

    return response.data;
  },
};
