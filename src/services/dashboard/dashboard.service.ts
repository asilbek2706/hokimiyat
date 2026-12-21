import { apiClient } from "@/shared/api/client";

import { dashboardSchema } from "./dashboard.schema";
import { mapDashboard } from "./dashboard.mapper";

export const dashboardService = {
  async dashboardRetrieve(signal?: AbortSignal) {
    const { data } = await apiClient.get<unknown>(
      "dashboard/",
      { signal },
    );

    const result = dashboardSchema.safeParse(data);

    if (!result.success) {
      throw new Error(
        "Dashboard ma'lumotlari kutilgan formatga mos kelmadi.",
      );
    }

    return mapDashboard(result.data);
  },
};
