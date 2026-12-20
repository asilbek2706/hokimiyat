import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useSessionStore, demoEnabled } from "@/stores/auth/session.store";

import { ConnectedAdministration } from "@/features/administration/pages/connected-administration";

export function ProtectedRoute() {
  const user = useSessionStore((state) => state.user);
  const location = useLocation();

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (!demoEnabled && user.role === "ADMIN") {
    return <ConnectedAdministration />;
  }

  return <Outlet />;
}
