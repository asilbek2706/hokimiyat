import { apiClient } from "@/shared/api/client";
import type { ApiSchema } from "@/shared/api/types";

export const profileService = {
  async authMePartialUpdate(
    payload: ApiSchema<"PatchedMeUpdateRequest">,
    signal?: AbortSignal,
  ) {
    const { data } = await apiClient.patch<ApiSchema<"Me">>(
      "auth/me/",
      payload,
      { signal },
    );

    return data;
  },
};