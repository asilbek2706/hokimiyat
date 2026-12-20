import { useState } from "react";

import { authConfig } from "@/shared/config/auth.config";
import { SmsLoginForm } from "./sms-login-form";
import { PasswordLoginForm } from "./password-login-form";
import { TelegramLoginButton } from "./telegram-login-button";

type TelegramWindow = Window & {
  Telegram?: {
    WebApp?: {
      initData?: string;
    };
  };
};

export function AuthenticationForm() {
  const [method, setMethod] =
    useState<"sms" | "password">("sms");

  const telegram = Boolean(
    (window as TelegramWindow)
      .Telegram?.WebApp?.initData,
  );

  if (telegram) {
    return (
      <div>
        <h2 className="text-3xl font-semibold tracking-tight text-[#173e3b]">
          Tizimga kirish
        </h2>

        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Telegram akkauntingiz orqali xizmat
          kabinetingizga kiring.
        </p>

        <TelegramLoginButton />
      </div>
    );
  }

  if (!authConfig.passwordLoginEnabled) {
    return (
      <>
        <SmsLoginForm />
        <TelegramLoginButton />
      </>
    );
  }

  return (
    <div>
      <div className="mb-7 grid grid-cols-2 gap-1 rounded-2xl bg-muted p-1">
        {([
          ["sms", "SMS orqali"],
          ["password", "Parol orqali"],
        ] as const).map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={method === value}
            onClick={() => setMethod(value)}
            className={`min-h-11 rounded-xl text-sm font-medium transition ${
              method === value
                ? "bg-card text-primary shadow-sm"
                : "text-muted-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <fieldset>
        {method === "sms"
          ? <SmsLoginForm />
          : <PasswordLoginForm />}
      </fieldset>
      <TelegramLoginButton />
    </div>
  );
}

