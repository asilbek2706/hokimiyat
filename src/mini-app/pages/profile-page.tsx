import {
  UserRound,
  BriefcaseBusiness,
  Phone,
  ShieldCheck,
  LogOut,
} from "lucide-react";

import { useSessionStore } from "@/stores/auth/session.store";

export function MiniProfilePage() {
  const user = useSessionStore((state) => state.user);
  const signOut = useSessionStore((state) => state.signOut);
  const signingOut = useSessionStore((state) => state.signingOut);

  if (!user) return null;

  const fields = [
    {
      label: "Lavozim",
      value: user.position || "Ko‘rsatilmagan",
      icon: BriefcaseBusiness,
    },
    {
      label: "Telefon raqami",
      value: user.phone || "Ko‘rsatilmagan",
      icon: Phone,
    },
    {
      label: "Tizimdagi rol",
      value: "Ijrochi",
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Profil</h1>

      <section className="rounded-[26px] bg-[#173e3b] p-7 text-center">
        <div className="mx-auto flex size-20 items-center justify-center rounded-[26px] bg-white/10 text-[#d4b574]">
          <UserRound size={38} strokeWidth={1.5} />
        </div>

        <h2 className="mt-4 text-xl font-semibold text-white">
          {user.fullName}
        </h2>

        <p className="mt-2 text-sm text-[#c4d9d1]">
          {user.position}
        </p>
      </section>

      <section className="divide-y divide-[#e5ebe5] rounded-[22px] border border-[#e1e7e1] bg-[#fdfefa] px-5">
        {fields.map((field) => {
          const Icon = field.icon;

          return (
            <div key={field.label} className="flex items-center gap-4 py-5">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e5eee8] text-[#176b5f]">
                <Icon size={19} />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-[#72847c]">
                  {field.label}
                </p>

                <p className="mt-1 break-words text-sm font-medium">
                  {field.value}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      <button
        type="button"
        disabled={signingOut}
        onClick={() => void signOut()}
        className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border border-red-100 bg-red-50 text-sm font-semibold text-red-700 disabled:opacity-50"
      >
        <LogOut size={19} />
        {signingOut ? "Chiqilmoqda..." : "Tizimdan chiqish"}
      </button>
    </div>
  );
}
