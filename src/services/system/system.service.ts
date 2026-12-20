import { publicApiClient } from "@/shared/api/client";
import type { operations } from "@/shared/api/generated/schema";

export const systemService = {

  async healthRetrieve(
    signal?: AbortSignal,
  ) {
    const response = await publicApiClient.request<
      operations["health_retrieve"]["responses"][200]["content"]["application/json"]
    >({
      method: "GET",
      url: `health/`,
      signal,
    });

    return response.data;
  },
};
