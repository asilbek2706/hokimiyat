import { Send, LoaderCircle } from "lucide-react";

import { authConfig } from "@/shared/config/auth.config";
import {
  useAuthenticationController,
} from "@/controllers/auth/use-authentication-controller";

type TelegramWindow = Window & {
  Telegram?: {
    WebApp?: {
      initData?: string;
    };
  };
};

export function TelegramLoginButton() {
  const controller = useAuthenticationController();

  const initData =
    (window as TelegramWindow).Telegram?.WebApp?.initData;

  const miniAppUrl = authConfig.telegramMiniAppUrl;

  const validUrl =
    /^https:\/\/t\.me\/[a-zA-Z0-9_]+(?:\/[a-zA-Z0-9_]+)?(?:\?startapp=[a-zA-Z0-9_-]*)?$/.test(
      miniAppUrl,
    );

  const available = Boolean(initData || validUrl);

  function login() {
    if (controller.isPending) return;

    if (initData) {
      controller.telegramLogin.mutate(initData);
      return;
    }

    if (validUrl) {
      window.open(
        miniAppUrl,
        "_blank",
        "noopener,noreferrer",
      );
    }
  }

  return (
    <div className="mt-6 space-y-3 border-t pt-5">
      <button
        type="button"
        disabled={!available || controller.isPending}
        onClick={login}
        className="flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#229ED9] font-semibold text-white transition hover:bg-[#1688bd] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {controller.isPending ? (
          <LoaderCircle
            size={20}
            className="animate-spin"
          />
        ) : (
          <Send size={20} />
        )}

        Telegram orqali kirish
      </button>

      {!available && (
        <p className="text-center text-xs text-muted-foreground">
          Telegram orqali kirish tez orada mavjud bo'ladi.
        </p>
      )}

      {controller.error && (
        <p role="alert" className="text-sm text-red-700">
          {controller.error}
        </p>
      )}
    </div>
  );
}
