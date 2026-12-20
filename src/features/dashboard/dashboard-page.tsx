import { ConnectedAdministration } from "@/features/administration/pages/connected-administration";
import { useSessionStore } from "@/stores/auth/session.store";
import { ConnectedDashboard } from "./connected-dashboard";

export function DashboardPage() {
  const user = useSessionStore((state) => state.user);

  if (!user) return null;

  if (user.role === "ADMIN") {
    return <ConnectedAdministration />;
  }

  return <ConnectedDashboard />;
}
