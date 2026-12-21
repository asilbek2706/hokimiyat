import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { getTelegramWebApp } from "../telegram/telegram";

export function useTelegramBackButton() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const app = getTelegramWebApp();

    if (!app?.initData || !app.BackButton) return;

    const button = app.BackButton;

    if (
      pathname === "/mini-app" ||
      pathname === "/mini-app/"
    ) {
      button.hide();
      return;
    }

    function handleBack() {
      const destination =
        pathname.startsWith("/mini-app/tasks/")
          ? "/mini-app/tasks"
          : "/mini-app";

      void navigate(destination, { replace: true });
    }

    button.show();
    button.onClick(handleBack);

    return () => {
      button.offClick(handleBack);
      button.hide();
    };
  }, [pathname, navigate]);
}
