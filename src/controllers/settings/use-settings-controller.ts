import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { z } from "zod";

import { settingsService } from "@/services/settings/settings.service";
import { useSessionStore } from "@/stores/auth/session.store";
import type { ApiSchema } from "@/shared/api/types";

const rolesSchema = z.array(
  z.object({
    role: z.enum([
      "MAYOR",
      "FINAL_SIGNER",
      "DEPUTY",
      "EXECUTOR",
      "ADMIN",
    ]),
    label: z.string(),
    permissions: z.array(z.string()),
  }),
);

export function useRolesController(enabled = true) {
  const user = useSessionStore((state) => state.user);

  return useQuery({
    queryKey: ["settings", "roles"],
    queryFn: async ({ signal }) =>
      rolesSchema.parse(
        await settingsService.rolesRetrieve(signal),
      ),
    enabled: Boolean(user) && enabled,
    staleTime: 300_000,
  });
}

export function useSettingsController() {
  const queryClient = useQueryClient();
  const user = useSessionStore((state) => state.user);

  const settings = useQuery({
    queryKey: ["settings", "platform"],
    queryFn: ({ signal }) =>
      settingsService.settingsRetrieve(signal),
    enabled: Boolean(user),
    staleTime: 60_000,
  });

  function ensureAdmin() {
    if (useSessionStore.getState().user?.role !== "ADMIN") {
      throw new Error("Faqat administrator uchun.");
    }
  }

  async function synchronize(
    data: ApiSchema<"PlatformSettings">,
  ) {
    await queryClient.cancelQueries({
      queryKey: ["settings", "platform"],
    });

    queryClient.setQueryData(
      ["settings", "platform"],
      data,
    );

    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["audit"],
      }),
      queryClient.invalidateQueries({
        queryKey: ["dashboard"],
      }),
    ]);
  }

  const updateSettings = useMutation({
    mutationFn: (
      payload: ApiSchema<"PatchedPlatformSettingsRequest">,
    ) => {
      ensureAdmin();
      return settingsService.settingsPartialUpdate(payload);
    },
    onSuccess: synchronize,
    retry: false,
  });

  const replaceSettings = useMutation({
    mutationFn: (
      payload: ApiSchema<"PlatformSettingsRequest">,
    ) => {
      ensureAdmin();
      return settingsService.settingsUpdate(payload);
    },
    onSuccess: synchronize,
    retry: false,
  });

  return {
    settings,
    updateSettings,
    replaceSettings,
  };
}
