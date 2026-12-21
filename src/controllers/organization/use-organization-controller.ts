import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { organizationService } from "@/services/organization/organization.service";


import type {
  OrganizationModule,
  OrganizationForm,
  OrganizationFilters,
} from "@/features/organization/types/organization.types";

const mode = "api";

export function useOrganizationList(
  module: OrganizationModule,
  filters: OrganizationFilters,
) {
  return useQuery({
    queryKey: [module, mode, "organization", filters],
    queryFn: ({ signal }) =>
      organizationService.list(module, filters, signal),
    staleTime: 30_000,
  });
}

export function useOrganizationSave(
  module: OrganizationModule,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      form,
      partial = false,
    }: {
      id?: string;
      form: OrganizationForm;
      partial?: boolean;
    }) => id && !partial
      ? organizationService.update(module, id, form)
      : organizationService.save(module, form, id),

    onSuccess: () => {
      const keys = ["directions", "mahallas", "groups", "users", "audit", "tasks", "dashboard"];

      void Promise.all(
        keys.map((key) =>
          queryClient.invalidateQueries({
            queryKey: [key],
          }),
        ),
      );
    },
  });
}

export function useOrganizationStaff(
  module: OrganizationModule,
  search: string,
) {
  return useQuery({
    queryKey: [
      "users",
      mode,
      "organization-staff",
      module,
      search,
    ],

    enabled: module !== "groups",

    queryFn: ({ signal }) =>
      organizationService.staff(
        module === "directions",
        search,
        signal,
      ),

    staleTime: 60_000,
  });
}

export function useOrganizationDetail(
  module: OrganizationModule,
  id?: string,
) {
  return useQuery({
    queryKey: [module, "detail", id],
    queryFn: ({ signal }) =>
      organizationService.retrieve(module, id!, signal),
    enabled: Boolean(id),
    staleTime: 0,
    refetchOnMount: "always",
  });
}

export function useOrganizationActions(
  module: OrganizationModule,
) {
  const client = useQueryClient();

  function invalidate(deletedId?: string) {
    const keys = [
      "directions",
      "mahallas",
      "groups",
      "users",
      "tasks",
      "dashboard",
      "audit",
    ];

    void Promise.all(
      keys.map((key) =>
        client.invalidateQueries({
          queryKey: [key],
          predicate: (query) => {
            const [resource, type, id] = query.queryKey;

            if (
              deletedId &&
              resource === module &&
              type === "detail" &&
              id === deletedId
            ) {
              return false;
            }

            return true;
          },
        }),
      ),
    );
  }

  const remove = useMutation({
    mutationFn: (id: string) =>
      organizationService.remove(module, id),

    onSuccess: (_, id) => {
      client.removeQueries({
        queryKey: [module, "detail", id],
        exact: true,
      });

      invalidate(id);
    },
  });

  const changeStatus = useMutation({
    mutationFn: ({
      id,
      active,
    }: {
      id: string;
      active: boolean;
    }) =>
      organizationService.patch(module, id, active),

    onSuccess: () => {
      invalidate();
    },
  });

  return { remove, changeStatus };
}