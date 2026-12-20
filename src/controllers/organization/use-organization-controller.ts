import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { organizationService } from "@/services/organization/organization.service";
import { demoEnabled } from "@/stores/auth/session.store";

import type {
  OrganizationModule,
  OrganizationForm,
  OrganizationFilters,
} from "@/features/organization/types/organization.types";

const mode = demoEnabled ? "demo" : "api";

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
    }) => id && !demoEnabled && !partial
      ? organizationService.update(module, id, form)
      : organizationService.save(module, form, id),

    onSuccess: async () => {
      const keys = demoEnabled
        ? ["directions", "mahallas", "groups"]
        : ["directions", "mahallas", "groups", "users", "audit"];

      await Promise.all(
        keys.map((key) =>
          queryClient.invalidateQueries({
            queryKey: demoEnabled ? [key, mode] : [key],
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
    enabled: Boolean(id) && !demoEnabled,
    staleTime: 0,
    refetchOnMount: "always",
  });
}

export function useOrganizationActions(
  module: OrganizationModule,
) {
  const client = useQueryClient();

  const invalidate = async () => {
    await Promise.all(
      [
        "directions",
        "mahallas",
        "groups",
        "users",
        "tasks",
        "dashboard",
        "audit",
      ].map((key) =>
        client.invalidateQueries({ queryKey: [key] })
      )
    );
  };

  const remove = useMutation({
    mutationFn: (id: string) =>
      organizationService.remove(module, id),
    onSuccess: invalidate,
  });

  const changeStatus = useMutation({
    mutationFn: ({ id, active }: {
      id: string;
      active: boolean;
    }) => organizationService.patch(module, id, active),
    onSuccess: invalidate,
  });

  return { remove, changeStatus };
}