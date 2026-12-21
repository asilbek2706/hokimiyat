import { authService } from "@/services/auth/auth.service";
import { runAuthentication } from "@/services/auth/authentication-lock";
import { useSessionStore } from "@/stores/auth/session.store";

import { getTelegramInitData } from "./telegram";

export async function authenticateTelegram(): Promise<void> {
  const initData = getTelegramInitData();

  if (!initData) {
    throw new Error(
      "Ilovani Telegram bot orqali oching.",
    );
  }

  await runAuthentication(async () => {
    const response = await authService.telegramLogin(initData);

    await useSessionStore
      .getState()
      .authenticate(response);
  });
}
