export const authConfig = Object.freeze({
  passwordLoginEnabled:
    import.meta.env.VITE_AUTH_PASSWORD_LOGIN_ENABLED === "true",

  telegramMiniAppUrl:
    (import.meta.env.VITE_TELEGRAM_MINI_APP_URL || "").trim(),
});
