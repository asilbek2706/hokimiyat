import { useState } from "react";
import { ShieldCheck, Check, Minus, RefreshCw, Users } from "lucide-react";

import { useRolesController } from "@/controllers/settings/use-settings-controller";
import { PageSkeleton } from "@/shared/components/feedback/page-skeleton";
import { ApiErrorState } from "@/shared/components/feedback/api-error-state";
import { cn } from "@/shared/lib/utils";

const permissionLabels: Record<string, string> = {
  CREATE_TASK: "Topshiriq yaratish",
  ACCEPT_TASK: "Topshiriqni qabul qilish",
  SUBMIT_REPORT: "Hisobot topshirish",
  FIRST_SIGN: "Birinchi imzo qo'yish",
  FINAL_SIGN: "Yakuniy imzo qo'yish",
  RETURN_TASK: "Tuzatishga qaytarish",
  CANCEL_TASK: "Topshiriqni bekor qilish",
  CHANGE_DEADLINE: "Ijro muddatini o'zgartirish",
  REQUEST_EXTENSION: "Muddat uzaytirishni so'rash",
  APPROVE_EXTENSION: "Muddat uzaytirishni tasdiqlash",
  COMMENT: "Izoh qoldirish",
  VIEW_AUDIT: "Harakatlar jurnalini ko'rish",
  VIEW_USERS: "Xodimlarni ko'rish",
  MANAGE_USERS: "Xodimlarni boshqarish",
  MANAGE_GROUPS: "Telegram guruhlarini boshqarish",
  MANAGE_SETTINGS: "Tizim sozlamalarini boshqarish",
  CLASSIFY_DOCUMENTS: "Hujjatlarni tasniflash",
  EXPORT_DATA: "Ma'lumotlarni eksport qilish",
};

export function RolesPanel() {
  const query = useRolesController();
  const [selectedRole, setSelectedRole] = useState("");

  if (query.isPending) return <PageSkeleton />;

  if (query.isError) {
    return (
      <ApiErrorState
        message="Rollar va ruxsatlarni yuklab bo'lmadi."
        onRetry={() => void query.refetch()}
      />
    );
  }

  const roles = query.data;

  const permissions = Array.from(
    new Set([
      ...Object.keys(permissionLabels),
      ...roles.flatMap((role) => role.permissions),
    ]),
  );

  const selected = roles.find((role) => role.role === selectedRole) ?? roles[0];

  if (!roles.length) {
    return (
      <div className="rounded-[22px] border bg-card p-8 text-center text-sm text-muted-foreground">
        Rollar topilmadi.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#173e3b]">
            Rollar va ruxsatlar
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Har bir lavozim uchun belgilangan tizim vakolatlari
          </p>
        </div>

        <button
          type="button"
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
          className="inline-flex min-h-11 items-center gap-2 rounded-2xl border bg-card px-4 text-sm font-medium text-[#176b5f] transition hover:bg-[#e5f0eb]"
        >
          <RefreshCw
            size={17}
            className={cn(query.isFetching && "animate-spin")}
          />
          Yangilash
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-6 rounded-[22px] bg-[#173e3b] p-5 text-[#faf9f4]">
        <div className="flex items-center gap-4">
          <div className="flex size-14 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-[#d4b574]">
            <ShieldCheck size={28} strokeWidth={1.7} />
          </div>

          <div>
            <p className="text-xs text-[#c4dad2]">Tizim rollari</p>
            <p className="mt-1 text-2xl font-semibold">{roles.length}</p>
          </div>
        </div>

        <div className="border-l border-white/15 pl-6">
          <p className="text-xs text-[#c4dad2]">Ruxsat turlari</p>
          <p className="mt-1 text-2xl font-semibold">{permissions.length}</p>
        </div>
      </div>

      <div className="hidden overflow-hidden rounded-[22px] border bg-card lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-sm">
            <thead className="bg-[#edf2ee]">
              <tr>
                <th className="px-5 py-5 text-left font-semibold text-[#304943]">
                  Ruxsatlar
                </th>

                {roles.map((role) => (
                  <th
                    key={role.role}
                    className="px-3 py-5 text-center font-semibold text-[#173e3b]"
                  >
                    {role.label}

                    <p className="mt-1 text-xs font-normal text-muted-foreground">
                      {role.permissions.length} ta ruxsat
                    </p>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y">
              {permissions.map((permission) => (
                <tr key={permission} className="transition hover:bg-[#f0f5f1]">
                  <td className="px-5 py-3.5 font-medium text-[#304943]">
                    {permissionLabels[permission] ?? permission}
                  </td>

                  {roles.map((role) => {
                    const allowed = role.permissions.includes(permission);

                    return (
                      <td key={role.role} className="px-3 py-3 text-center">
                        <span
                          title={allowed ? "Ruxsat bor" : "Ruxsat yo'q"}
                          className={cn(
                            "inline-flex size-8 items-center justify-center rounded-xl",
                            allowed
                              ? "bg-[#dff0e7] text-[#176b5f]"
                              : "bg-[#f1f2ef] text-[#9aa8a2]",
                          )}
                        >
                          {allowed ? (
                            <Check size={17} strokeWidth={2.5} />
                          ) : (
                            <Minus size={16} />
                          )}

                          <span className="sr-only">
                            {allowed ? "Ruxsat bor" : "Ruxsat yo'q"}
                          </span>
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-4 lg:hidden">
        <div className="flex flex-wrap gap-2">
          {roles.map((role) => (
            <button
              key={role.role}
              type="button"
              aria-pressed={selected?.role === role.role}
              onClick={() => setSelectedRole(role.role)}
              className={cn(
                "min-h-11 rounded-2xl border px-4 text-sm font-medium transition",
                selected?.role === role.role
                  ? "border-[#176b5f] bg-[#176b5f] text-white"
                  : "bg-card text-[#304943]",
              )}
            >
              {role.label}
            </button>
          ))}
        </div>

        {selected && (
          <div className="overflow-hidden rounded-[22px] border bg-card">
            <div className="flex items-center gap-3 border-b bg-[#edf2ee] p-4">
              <Users size={20} className="text-[#176b5f]" />

              <div>
                <p className="font-semibold text-[#173e3b]">{selected.label}</p>

                <p className="text-xs text-muted-foreground">
                  {selected.permissions.length} ta ruxsat
                </p>
              </div>
            </div>

            <div className="divide-y">
              {permissions.map((permission) => {
                const allowed = selected.permissions.includes(permission);

                return (
                  <div
                    key={permission}
                    className="flex items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <span className="text-sm text-[#304943]">
                      {permissionLabels[permission] ?? permission}
                    </span>

                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-xl",
                        allowed
                          ? "bg-[#dff0e7] text-[#176b5f]"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {allowed ? <Check size={17} /> : <Minus size={16} />}

                      <span className="sr-only">
                        {allowed ? "Ruxsat bor" : "Ruxsat yo'q"}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-[#e8dcc1] bg-[#f8f2e5] p-4 text-sm leading-6 text-[#80632e]">
        <ShieldCheck size={20} className="mt-0.5 shrink-0" />

        <p>
          Ruxsatlar tizim tomonidan belgilangan. Ushbu bo'limda ularni faqat
          ko'rish mumkin.
        </p>
      </div>
    </div>
  );
}
