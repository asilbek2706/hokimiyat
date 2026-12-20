import {
  Navigate,
  Outlet,
} from "react-router-dom";

import { useSessionStore } from "@/stores/auth/session.store";

export function GuestRoute() {
  const user = useSessionStore(
    (state) => state.user,
  );

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
