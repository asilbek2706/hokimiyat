import { Upload } from "lucide-react";
import { ConnectedEmployeeImport as EmployeeImport } from "./employee-import";
import { ConnectedRegistrationPage as TelegramRequests } from "@/features/registration/connected-registration-page";

import { EmployeeProfile } from "./employee-profile";
import { useState } from "react";
import {
  Pencil,
  Plus,
  ShieldCheck,
  Users,
  Send,
  UserRoundCheck,

} from "lucide-react";

import { useSessionStore } from "@/stores/auth/session.store";
import { useEmployeeDirectory } from "@/controllers/users/use-employee-directory";
import { useQuery } from "@tanstack/react-query";
import { registrationService } from "@/services/registration/registration.service";
import { delegationsService } from "@/services/delegations/delegations.service";
import { PageSkeleton } from "@/shared/components/feedback/page-skeleton";
import { ApiErrorState } from "@/shared/components/feedback/api-error-state";
import { ConnectedDelegationsPage } from "@/features/delegations/connected-delegations-page";

import type { ManagedEmployee } from "../administration/types/administration.types";

import { ConnectedUserDialog } from "./components/connected-user-dialog";
import { SetPasswordDialog } from "./components/set-password-dialog";
import { EmployeeStatusDialog } from "./components/employee-status-dialog";
import { KeyRound, UserRoundX, Power } from "lucide-react";
import { CreateDelegationDialog } from "@/features/delegations/components/create-delegation-dialog";

import { ROLE_LABELS } from "../../shared/constants/permissions";

import { PageHeader } from "../../shared/components/layout/page-header";
import { SearchInput } from "../../shared/components/filters/search-input";
import { OfficeSelect } from "../../shared/components/forms/office-select";
import { OfficeBadge } from "../../shared/components/data-display/office-badge";
import { UserAvatar } from "../../shared/components/data-display/user-avatar";
import { EmptyState } from "../../shared/components/feedback/empty-state";
import { ExportButtons } from "../../shared/components/files/export-buttons";
import { Pagination } from "../../shared/components/navigation/pagination";
import { OfficeTooltip } from "../../shared/components/overlays/office-tooltip";


export function UsersPage() {
  const user = useSessionStore((state) => state.user);

  const directory = useEmployeeDirectory(user?.id);

  const employees = directory.data?.employees ?? [];
  const mahallas = directory.data?.mahallas ?? [];

  const registrationCount = useQuery({
    queryKey: ["registration", "pending-count", user?.id],
    enabled: user?.role === "ADMIN",
    queryFn: ({ signal }) =>
      registrationService.registrationRequestsList(
        { page: 1, page_size: 1, status: "PENDING" },
        signal,
      ),
  });

  const delegationCount = useQuery({
    queryKey: ["delegations", "count", user?.id],
    enabled: Boolean(user),
    queryFn: ({ signal }) =>
      delegationsService.delegationsList(
        { page: 1, page_size: 1 },
        signal,
      ),
  });
  

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [tab, setTab] = useState("all");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(false);

  const [passwordTarget, setPasswordTarget] =
    useState<ManagedEmployee | null>(null);

  const [statusTarget, setStatusTarget] =
    useState<ManagedEmployee | null>(null);

  const [successMessage, setSuccessMessage] = useState("");

  function handleSaved(message: string) {
    setDialog(false);
    setSelected(undefined);
    setPasswordTarget(null);
    setStatusTarget(null);
    setSuccessMessage(message);
  }

  const [profile, setProfile] =
    useState<ManagedEmployee | null>(null);
  const [delegation, setDelegation] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  

  const [selected, setSelected] =
    useState<ManagedEmployee | undefined>();

  if (!user) return null;

  if (directory.isPending) return <PageSkeleton />;

  if (directory.isError) {
    return (
      <ApiErrorState
        message="Xodimlarni yuklashda xatolik yuz berdi."
        onRetry={() => void directory.refetch()}
      />
    );
  }

  const admin = user.role === "ADMIN";
  const mayor = user.role === "MAYOR";
  

  const filtered = employees.filter((employee) => {
    const text = [
      employee.fullName,
      employee.position,
      admin ? employee.phone : "",
    ].join(" ").toLowerCase();

    if (!text.includes(search.trim().toLowerCase())) return false;
    if (role && employee.role !== role) return false;
    if (tab === "active" && !employee.active) return false;
    if (tab === "inactive" && employee.active) return false;
    if (tab === "pending" && employee.telegramId) return false;

    return true;
  });

  const pageSize = 10;

  const current = Math.min(
    page,
    Math.max(1, Math.ceil(filtered.length / pageSize)),
  );

  const rows = filtered.slice(
    (current - 1) * pageSize,
    current * pageSize,
  );

  const tabs = [
    ...(admin
      ? [
          {
            key: "telegram",
            label: "Telegram arizalari",
            count: registrationCount.data?.count ?? "—",
          },
        ]
      : []),
    { key: "all", label: "Barchasi", count: employees.length },

    {
      key: "active",
      label: "Faol",
      count: employees.filter((item) => item.active).length,
    },

    {
      key: "pending",
      label: "Telegram ulanmagan",
      count: employees.filter((item) => !item.telegramId).length,
    },

    {
      key: "inactive",
      label: "Nofaol",
      count: employees.filter((item) => !item.active).length,
    },

    {
      key: "delegations",
      label: "Vaqtinchalik vakolatlar",
      count: delegationCount.data?.count ?? "—",
    },
  ];

  const primary =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-[14px] bg-primary px-5 text-sm font-medium text-white transition-all hover:bg-primary/90 active:scale-[0.98]";

  return (
    <section className="space-y-5">
      {successMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-[#c4dfd1] bg-[#e8f3eb] px-5 py-4 text-sm font-medium text-[#24654d]"
        >
          {successMessage}

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            className="text-xs font-semibold"
          >
            Yopish
          </button>
        </div>
      )}

      <PageHeader
        title={mayor ? "Xodimlar faoliyati" : "Foydalanuvchilar"}
        description={
          mayor
            ? "Xodimlar, yo'nalishlar va ijro ko'rsatkichlari."
            : "Xodimlar, tizim rollari va vaqtinchalik vakolatlar."
        }
        actions={
          admin && (
            <>
              <button
                type="button"
                onClick={() => setImportOpen(true)}
                className="inline-flex min-h-11 items-center gap-2 rounded-[14px] border border-[#c9dfd1] bg-[#e8f3eb] px-4 text-sm font-medium text-[#287454] transition-colors hover:bg-[#dceee2]"
              >
                <Upload size={17} />
                Excel import
              </button>
              <button
                onClick={() => setDelegation(true)}
                className="inline-flex min-h-11 items-center gap-2 rounded-[14px] border bg-card px-4 text-sm font-medium text-primary hover:bg-accent"
              >
                <ShieldCheck size={18} />
                Vakolat berish
              </button>

              <button
                className={primary}
                onClick={() => {
                  setSelected(undefined);
                  setDialog(true);
                }}
              >
                <Plus size={18} />
                Xodim qo'shish
              </button>
            </>
          )
        }
      />

      <div className="flex flex-wrap items-center gap-5 rounded-[22px] bg-[#173e3b] p-5 text-[#f8f7ef] md:px-7">
        <div className="flex size-14 items-center justify-center rounded-[18px] border border-white/15 bg-white/10 text-[#dfbf80]">
          <Users size={27} strokeWidth={1.7} />
        </div>

        <div>
          <p className="text-xs text-[#bcd5cb]">Jami xodimlar</p>
          <p className="mt-1 text-3xl font-semibold">
            {employees.length}
          </p>
        </div>

        <div className="hidden h-12 border-l border-white/15 md:block" />

        <div className="flex flex-wrap gap-6 md:gap-10">
          <div>
            <p className="flex items-center gap-2 text-xs text-[#bcd5cb]">
              <UserRoundCheck size={15} />
              Faol xodimlar
            </p>
            <p className="mt-1 text-xl font-semibold">
              {employees.filter((item) => item.active).length}
            </p>
          </div>

          <div>
            <p className="flex items-center gap-2 text-xs text-[#bcd5cb]">
              <Send size={15} />
              Telegram ulangan
            </p>
            <p className="mt-1 text-xl font-semibold">
              {employees.filter((item) => item.telegramId).length}
            </p>
          </div>
        </div>

        {!admin && (
          <span className="ml-auto rounded-full bg-white/10 px-4 py-2 text-xs text-[#e5ca93]">
            Faqat ko'rish rejimi
          </span>
        )}
      </div>

      <div className="overflow-hidden rounded-[20px] border bg-card">
        <div className="flex gap-1 overflow-x-auto border-b px-4 pt-2">
          {tabs.map((item) => (
            <button
              key={item.key}
              onClick={() => {
                setTab(item.key);
                setPage(1);
              }}
              className={`flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-medium ${
                tab === item.key
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground"
              }`}
            >
              {item.label}

              <span className="rounded-full bg-muted px-2 py-0.5 text-xs">
                {item.count}
              </span>
            </button>
          ))}
        </div>

        {tab === "telegram" && admin ? (
          <TelegramRequests />
        ) : tab === "delegations" ? (
          <div className="p-5">
            <ConnectedDelegationsPage />
          </div>
        ) : (
          <>
<div className="flex flex-wrap items-center gap-3 p-4">
              <SearchInput
                value={search}
                placeholder="F.I.Sh., lavozim yoki telefon..."
                className="w-full sm:min-w-56 sm:flex-1"
                onChange={(value) => {
                  setSearch(value);
                  setPage(1);
                }}
              />

              <OfficeSelect
                aria-label="Rol"
                value={role}
                onChange={(event) => {
                  setRole(event.target.value);
                  setPage(1);
                }}
                className="min-h-11 rounded-lg border bg-card px-3"
              >
                <option value="">Barcha rollar</option>

                {Object.entries(ROLE_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </OfficeSelect>

              <ExportButtons
                filename="Xodimlar"
                report={{
                  title: "Foydalanuvchilar ro'yxati",
                  columns: ["F.I.Sh.", "Lavozim", "Rol", "Holat"],
                  rows: filtered.map((employee) => [
                    employee.fullName,
                    employee.position,
                    ROLE_LABELS[employee.role],
                    employee.active ? "Faol" : "Nofaol",
                  ]),
                }}
              />
            </div>

            {!rows.length ? (
              <EmptyState
                icon={Users}
                title="Xodim topilmadi"
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[970px] text-left text-sm">
                  <thead className="border-y bg-muted/70 text-xs text-muted-foreground">
                    <tr>
                      {[
                        "Xodim",
                        "Tizimdagi rol",
                        "Mahalla",
                        "Telegram",
                        "Holat",
                        ...(admin ? ["Amallar"] : []),
                      ].map((label) => (
                        <th
                          key={label}
                          className="px-5 py-4 font-medium"
                        >
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y">
                    {rows.map((employee) => (
                      <tr
                        key={employee.id}
                        className="transition-colors hover:bg-accent/30"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              aria-label={`${employee.fullName} profilini ko'rish`}
                              onClick={() => setProfile(employee)}
                              className="shrink-0 rounded-full transition-transform duration-200 hover:scale-105"
                            >
                              <UserAvatar
                                name={employee.fullName}
                                active={employee.active}
                              />
                            </button>

                            <div>
                              <button
                                type="button"
                                onClick={() => setProfile(employee)}
                                className="text-left font-semibold transition-colors hover:text-primary hover:underline"
                              >
                                {employee.fullName}
                              </button>

                              <p className="mt-1 text-xs text-muted-foreground">
                                {employee.position}
                              </p>

                              {admin && employee.phone && (
                                <p className="mt-1 text-xs text-muted-foreground">
                                  {employee.phone}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <OfficeBadge
                            variant={
                              employee.role === "MAYOR"
                                ? "gold"
                                : employee.role === "ADMIN"
                                  ? "purple"
                                  : employee.role === "EXECUTOR"
                                    ? "neutral"
                                    : "info"
                            }
                          >
                            {ROLE_LABELS[employee.role]}
                          </OfficeBadge>
                        </td>

                        <td className="px-5 py-4 text-muted-foreground">
                          {mahallas.find(
                            (item) => item.id === employee.mahallaId,
                          )?.name ?? "—"}
                        </td>

                        <td className="px-5 py-4">
                          <OfficeBadge
                            variant={employee.telegramId ? "info" : "warning"}
                          >
                            <Send size={13} />
                            {employee.telegramId
                              ? "Ulangan"
                              : "Kutilmoqda"}
                          </OfficeBadge>
                        </td>

                        <td className="px-5 py-4">
                          <OfficeBadge
                            dot
                            variant={employee.active ? "success" : "neutral"}
                          >
                            {employee.active ? "Faol" : "Nofaol"}
                          </OfficeBadge>
                        </td>

                        {admin && (
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <OfficeTooltip label="Tahrirlash">
                                <button
                                  type="button"
                                  aria-label="Xodimni tahrirlash"
                                  onClick={() => {
                                    setSelected(employee);
                                    setDialog(true);
                                  }}
                                  className="flex size-10 items-center justify-center rounded-xl border text-primary transition hover:bg-accent"
                                >
                                  <Pencil size={17} />
                                </button>
                              </OfficeTooltip>

                              <OfficeTooltip label="Parol o'rnatish">
                                <button
                                  type="button"
                                  aria-label="Parol o'rnatish"
                                  onClick={() => setPasswordTarget(employee)}
                                  className="flex size-10 items-center justify-center rounded-xl border text-[#977338] transition hover:bg-[#f5ecd7]"
                                >
                                  <KeyRound size={17} />
                                </button>
                              </OfficeTooltip>

                              {employee.id !== user.id && (
                                <OfficeTooltip
                                  label={employee.active
                                    ? "Faolsizlantirish"
                                    : "Faollashtirish"}
                                >
                                  <button
                                    type="button"
                                    aria-label={employee.active
                                      ? "Faolsizlantirish"
                                      : "Faollashtirish"}
                                    onClick={() => setStatusTarget(employee)}
                                    className={`flex size-10 items-center justify-center rounded-xl border transition ${
                                      employee.active
                                        ? "text-destructive hover:bg-red-50"
                                        : "text-primary hover:bg-accent"
                                    }`}
                                  >
                                    {employee.active
                                      ? <UserRoundX size={17} />
                                      : <Power size={17} />}
                                  </button>
                                </OfficeTooltip>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <Pagination
              page={current}
              total={filtered.length}
              pageSize={pageSize}
              onChange={setPage}
            />
          </>
        )}
      </div>

      {profile && (
        <EmployeeProfile
          employee={profile}
          onClose={() => setProfile(null)}
        />
      )}
      {importOpen && admin && (
        <EmployeeImport
          onClose={() => { setImportOpen(false); void directory.refetch(); }}
        />
      )}

      {dialog && admin && (
        <ConnectedUserDialog
          userId={selected?.id}
          onClose={() => {
            setDialog(false);
            setSelected(undefined);
          }}
          onSaved={handleSaved}
        />
      )}

      {passwordTarget && admin && (
        <SetPasswordDialog
          userId={passwordTarget.id}
          fullName={passwordTarget.fullName}
          onClose={() => setPasswordTarget(null)}
          onSaved={handleSaved}
        />
      )}

      {statusTarget && admin && (
        <EmployeeStatusDialog
          employee={statusTarget}
          onClose={() => setStatusTarget(null)}
          onSaved={handleSaved}
        />
      )}
{delegation && admin && (
        <CreateDelegationDialog onSaved={() => setDelegation(false)}
          onClose={() => setDelegation(false)}
        />
      )}
    </section>
  );
}


