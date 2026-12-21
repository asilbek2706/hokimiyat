import { useMutation } from "@tanstack/react-query";

import { authService } from "@/services/auth/auth.service";
import { runAuthentication } from "@/services/auth/authentication-lock";
import { useSessionStore } from "@/stores/auth/session.store";
import { getApiError } from "@/shared/api/error";

export function useAuthenticationController() {
  const authenticate = useSessionStore(
    (state) => state.authenticate,
  );

  const passwordLogin = useMutation({
    mutationFn: (payload: {
      username: string;
      password: string;
    }) => runAuthentication(async () => {
      const response = await authService.login(
        payload.username.trim(),
        payload.password,
      );

      await authenticate(response);
    }),
    retry: false,
    gcTime: 0,
  });

  const telegramLogin = useMutation({
    mutationFn: (initData: string) =>
      runAuthentication(async () => {
        if (!initData.trim()) {
          throw new Error(
            "Telegram ma'lumotlari mavjud emas.",
          );
        }

        const response =
          await authService.telegramLogin(initData);

        await authenticate(response);
      }),
    retry: false,
    gcTime: 0,
  });

  const error =
    passwordLogin.error ?? telegramLogin.error;

  return {
    passwordLogin,
    telegramLogin,
    isPending:
      passwordLogin.isPending ||
      telegramLogin.isPending,
    error: error ? getApiError(error) : "",
  };
}
