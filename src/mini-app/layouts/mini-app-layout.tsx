import { useEffect } from "react";
import { Outlet } from "react-router-dom";

import { initializeTelegram } from "../telegram/telegram";
import { useTelegramBackButton } from "../hooks/use-telegram-back-button";
import { AnimatedNavigation } from "../components/animated-navigation";

export function MiniAppLayout() {
  useTelegramBackButton();

  useEffect(() => {
    initializeTelegram();
  }, []);

  return (
    <div className="min-h-dvh bg-[#f3f6f2] text-[#173e3b]">
      <main
        className="mx-auto w-full max-w-xl px-4 pt-6"
        style={{
          paddingBottom:
            "calc(140px + env(safe-area-inset-bottom, 0px))",
        }}
      >
        <Outlet />
      </main>

      <AnimatedNavigation />
    </div>
  );
}
