export interface TelegramBackButton {
  isVisible: boolean;
  show(): void;
  hide(): void;
  onClick(callback: () => void): void;
  offClick(callback: () => void): void;
}

export interface TelegramWebApp {
  initData: string;
  version: string;
  platform: string;
  colorScheme: "light" | "dark";
  themeParams: Record<string, string>;
  viewportHeight: number;
  viewportStableHeight: number;
  isExpanded: boolean;

  ready(): void;
  expand(): void;
  close(): void;

  BackButton: TelegramBackButton;

  onEvent(
    event: string,
    callback: () => void,
  ): void;

  offEvent(
    event: string,
    callback: () => void,
  ): void;
}

export function getTelegramWebApp(): TelegramWebApp | null {
  if (typeof window === "undefined") {
    return null;
  }

  const telegramWindow = window as Window & {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  };

  return telegramWindow.Telegram?.WebApp ?? null;
}

export function getTelegramInitData(): string {
  return getTelegramWebApp()?.initData ?? "";
}

export function initializeTelegram(): TelegramWebApp | null {
  const webApp = getTelegramWebApp();

  if (!webApp) return null;

  webApp.ready();
  webApp.expand();

  return webApp;
}
