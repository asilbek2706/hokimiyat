const productionURL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://api-hokimyat.agropulse.uz/api/v1/";

const timeout = Number(import.meta.env.VITE_API_TIMEOUT);

export const apiConfig = {
  baseURL: import.meta.env.DEV
    ? "/api/v1/"
    : productionURL.replace(/\/+$/, "") + "/",

  timeout:
    Number.isFinite(timeout) && timeout > 0
      ? timeout
      : 30000,

  demoMode: import.meta.env.VITE_DEMO_MODE === "true",
} as const;
