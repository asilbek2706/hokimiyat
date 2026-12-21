import { useQuery } from "@tanstack/react-query";
import { usersService } from "@/services/users/users.service";
import { queryKeys } from "@/shared/api/query-keys";
import type { ManagedEmployee } from "@/features/administration/types/administration.types";

export function useEmployeeDirectory(userId?: string) {
  return useQuery({
    queryKey: [...queryKeys.users.all, "directory", userId],
    enabled: Boolean(userId),
    staleTime: 30_000,

    queryFn: async ({ signal }) => {
      const employees: ManagedEmployee[] = [];
      const mahallas = new Map<string, string>();

      let page = 1;

      while (true) {
        const response = await usersService.usersList(
          {
            page,
            page_size: 100,
            ordering: "full_name",
          },
          signal,
        );

        for (const item of response.results) {
          if (!item.role || typeof item.active !== "boolean") {
            throw new Error("Xodim ma'lumotlari to'liq emas.");
          }

          employees.push({
            id: item.id,
            fullName: item.full_name,
            position: item.position ?? "",
            phone: item.phone ?? "",
            role: item.role,
            telegramId: item.telegram_id ?? "",
            directionId: item.direction ?? "",
            mahallaId: item.mahalla ?? "",
            active: item.active,
          });

          if (item.mahalla && item.mahalla_name) {
            mahallas.set(item.mahalla, item.mahalla_name);
          }
        }

        if (!response.next) break;
        if (!response.results.length) {
          throw new Error("Sahifalash ma'lumotlari noto'g'ri.");
        }

        page++;
      }

      return {
        employees,
        mahallas: Array.from(mahallas, ([id, name]) => ({
          id,
          name,
        })),
      };
    },
  });
}
