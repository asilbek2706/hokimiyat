import type { OrganizationRecord } from "@/features/organization/types/organization.types";
import { useQuery } from "@tanstack/react-query";

import { usersService } from "@/services/users/users.service";
import { groupsService } from "@/services/groups/groups.service";
import { directionsService } from "@/services/directions/directions.service";
import { mahallasService } from "@/services/mahallas/mahallas.service";

import { ROLE_LABELS } from "@/shared/constants/permissions";

export type DirectoryModule =
  | "users"
  | "directions"
  | "mahallas"
  | "groups";

export interface DirectoryRow {
  active?: boolean;
  record?: OrganizationRecord;
  id: string;
  title: string;
  subtitle: string;
  association: string;
  status: string;
}

interface DirectoryResult {
  count: number;
  hasNext: boolean;
  hasPrevious: boolean;
  rows: DirectoryRow[];
}

interface DirectoryFilters {
  page: number;
  search: string;
}

async function loadDirectory(
  module: DirectoryModule,
  filters: DirectoryFilters,
  signal: AbortSignal,
): Promise<DirectoryResult> {
  const params = {
    page: filters.page,
    page_size: 15,
    search: filters.search.trim() || undefined,
  };

  switch (module) {
    case "users": {
      const data = await usersService.usersList(params, signal);

      return {
        count: data.count,
        hasNext: Boolean(data.next),
        hasPrevious: Boolean(data.previous),
        rows: data.results.map((user) => ({
          id: user.id,
          title: user.full_name,
          active: user.active,
          subtitle: user.role
            ? ROLE_LABELS[user.role]
            : user.position || "Lavozim belgilanmagan",
          association:
            user.direction_name ||
            user.mahalla_name ||
            "Biriktirilmagan",
          status: user.active ? "Faol" : "Nofaol",
        })),
      };
    }

    case "directions": {
      const data = await directionsService.directionsList(
        params,
        signal,
      );

      return {
        count: data.count,
        hasNext: Boolean(data.next),
        hasPrevious: Boolean(data.previous),
        rows: data.results.map((item) => ({
          record: item,
          id: item.id,
          title: item.name,
          subtitle: item.code,
          association: item.deputy_name || "Biriktirilmagan",
          status: item.deputy ? "Biriktirilgan" : "Kutilmoqda",
        })),
      };
    }

    case "mahallas": {
      const data = await mahallasService.mahallasList(
        params,
        signal,
      );

      return {
        count: data.count,
        hasNext: Boolean(data.next),
        hasPrevious: Boolean(data.previous),
        rows: data.results.map((item) => ({
          record: item,
          id: item.id,
          title: item.name,
          subtitle: "Mahalla fuqarolar yig'ini",
          association: item.manager_name || "Mas'ul biriktirilmagan",
          status: item.active ? "Faol" : "Nofaol",
        })),
      };
    }

    case "groups": {
      const data = await groupsService.groupsList(params, signal);

      const statuses = {
        ACTIVE: "Faol",
        PENDING: "Kutilmoqda",
        DISABLED: "Nofaol",
      };

      return {
        count: data.count,
        hasNext: Boolean(data.next),
        hasPrevious: Boolean(data.previous),
        rows: data.results.map((item) => ({
          record: item,
          id: item.id,
          title: item.name,
          subtitle: item.telegram_id,
          association:
            item.mahalla_name ||
            item.direction_name ||
            "Biriktirilmagan",
          status: item.status
            ? statuses[item.status]
            : "Noma'lum",
        })),
      };
    }
  }
}

export function useDirectoryController(
  module: DirectoryModule,
  filters: DirectoryFilters,
) {
  return useQuery({
    queryKey: [module, "directory", filters],
    queryFn: ({ signal }) =>
      loadDirectory(module, filters, signal),
    staleTime: 30_000,
  });
}
