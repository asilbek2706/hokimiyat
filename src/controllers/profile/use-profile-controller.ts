import { useMutation, useQueryClient } from "@tanstack/react-query";

import { authService } from "@/services/auth/auth.service";
import { profileService } from "@/services/profile/profile.service";
import { mapAuthUser } from "@/services/auth/auth.mapper";

import { useSessionStore } from "@/stores/auth/session.store";
import { tokenManager } from "@/shared/api/token-manager";

export function useProfileController() {
  const queryClient = useQueryClient();

  const updateProfile = useMutation({
    mutationFn: async (fullName: string) => {
      const generation = tokenManager.getGeneration();

      const profile = await profileService.authMePartialUpdate({
        full_name: fullName.trim(),
      });

      return { profile, generation };
    },

    onSuccess: ({ profile, generation }) => {
      if (generation !== tokenManager.getGeneration()) {
        return;
      }

      useSessionStore.setState({
        user: mapAuthUser(profile),
        profile,
        permissions: profile.permissions ?? [],
      });

      queryClient.setQueryData(["auth", "me"], profile);

      void queryClient.invalidateQueries({
        queryKey: ["users"],
      });

      void queryClient.invalidateQueries({
        queryKey: ["audit"],
      });
    },
  });

  const changePassword = useMutation({
    mutationFn: (payload: {
      old_password: string;
      new_password: string;
    }) => authService.changePassword(payload),

    gcTime: 0,

    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["audit"],
      });
    },
  });

  return {
    updateProfile,
    changePassword,
  };
}
