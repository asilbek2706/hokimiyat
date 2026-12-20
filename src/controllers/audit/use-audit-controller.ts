import { useQuery } from "@tanstack/react-query";

import { auditService } from "@/services/audit/audit.service";

export type AuditFilters = NonNullable<
  Parameters<typeof auditService.auditList>[0]
>;

export function useAuditController(
  filters: AuditFilters,
  enabled = true,
) {
  return useQuery({
    queryKey: ["audit", "list", filters],

    queryFn: ({ signal }) =>
      auditService.auditList(
        {
          ordering: "-occurred_at",
          ...filters,
        },
        signal,
      ),

    enabled,
    staleTime: 30_000,
  });
}

export function useAuditDetailController(id?: string) {
  return useQuery({
    queryKey: ["audit", "detail", id],

    enabled: Boolean(id),

    queryFn: ({ signal }) =>
      auditService.auditRetrieve(id!, signal),

    staleTime: 60_000,
  });
}
