import { ConnectedTaskList } from "./connected-task-list";
import { ShieldCheck, LogOut } from "lucide-react";

import { useSessionStore } from "@/stores/auth/session.store";
import { ROLE_LABELS } from "@/shared/constants/permissions";

export function ConnectedProfile() {
  const user = useSessionStore((state) => state.user);
  const profile = useSessionStore((state) => state.profile);
  const signOut = useSessionStore((state) => state.signOut);
  const signingOut = useSessionStore((state) => state.signingOut);

  if (!user || !profile) return null;

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-5">
      <section className="w-full max-w-2xl rounded-[28px] border bg-card p-7 shadow-sm sm:p-9">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-[#e1eee6] text-primary">
          <ShieldCheck size={30} />
        </div>

        <p className="mt-6 text-sm font-semibold text-primary">
          Tizimga muvaffaqiyatli kirildi
        </p>

        <h1 className="mt-2 text-2xl font-semibold">{user.fullName}</h1>

        <div className="mt-6 divide-y rounded-2xl border px-5">
          {[
            ["Rol", ROLE_LABELS[user.role]],
            ["Lavozim", user.position],
            ["Yo'nalish", profile.direction_name],
            ["Mahalla", profile.mahalla_name],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex items-center justify-between gap-4 py-4 text-sm"
            >
              <span className="text-muted-foreground">{label}</span>

              <span className="text-right font-medium">{value || "—"}</span>
            </div>
          ))}
        </div>

        <button
          type="button"
          disabled={signingOut}
          onClick={() => void signOut()}
          className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border text-sm font-semibold text-primary hover:bg-muted"
        >
          <LogOut size={18} />
          {signingOut ? "Chiqilmoqda..." : "Tizimdan chiqish"}
        </button>
        <ConnectedTaskList />
      </section>
    </main>
  );
}

