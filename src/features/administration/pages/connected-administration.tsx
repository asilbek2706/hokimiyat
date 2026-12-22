import { MobileNavigation } from "@/app/layouts/mobile-navigation";
import "@/shared/styles/layout.css";
import { EmployeeStatusDialog } from "@/features/users/components/employee-status-dialog";
import { UserRoundCheck, UserRoundX } from "lucide-react";
import { ProfileDropdown } from "@/features/profile/components/profile-dropdown";
import { PanelLeftClose, PanelLeftOpen, Menu, X } from "lucide-react";
import { OfficeTooltip } from "@/shared/components/overlays/office-tooltip";
import { History } from "lucide-react";
import { ConnectedAuditPage } from "@/features/audit/connected-audit-page";
import { UserRoundPlus } from "lucide-react";
import { ConnectedRegistrationPage } from "@/features/registration/connected-registration-page";
import { NavLink, useLocation } from "react-router-dom";
import { ArrowLeftRight } from "lucide-react";
import { ConnectedDelegationsPage } from "@/features/delegations/connected-delegations-page";
import { Settings } from "lucide-react";
import { ConnectedSettingsPage } from "@/features/settings/connected-settings-page";
import { Plus } from "lucide-react";
import { OrganizationDialog } from "@/features/organization/components/organization-dialog";
import type { OrganizationRecord } from "@/features/organization/types/organization.types";
import { KeyRound, FileSpreadsheet } from "lucide-react";
import { SetPasswordDialog } from "@/features/users/components/set-password-dialog";
import { ConnectedEmployeeImport } from "@/features/users/employee-import";
import { ConnectedUserDialog } from "@/features/users/components/connected-user-dialog";
import { UserPlus, Pencil, CheckCircle2 } from "lucide-react";

import { useEffect, useState } from "react";

import {
  Users,
  Building2,
  MapPin,
  Send,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Inbox,
  type LucideIcon,
} from "lucide-react";

import {
  useDirectoryController,
  type DirectoryModule,
} from "@/controllers/administration/use-directory-controller";

import { useSessionStore } from "@/stores/auth/session.store";
import { PageSkeleton } from "@/shared/components/feedback/page-skeleton";
import { ApiErrorState } from "@/shared/components/feedback/api-error-state";
import { cn } from "@/shared/lib/utils";

interface Section {
  key: DirectoryModule;
  label: string;
  icon: LucideIcon;
  association: string;
}

const sections: Section[] = [
  {
    key: "users",
    label: "Foydalanuvchilar",
    icon: Users,
    association: "Yo'nalish / Mahalla",
  },
  {
    key: "directions",
    label: "Yo'nalishlar",
    icon: Building2,
    association: "Mas'ul o'rinbosar",
  },
  {
    key: "mahallas",
    label: "Mahallalar",
    icon: MapPin,
    association: "Mas'ul xodim",
  },
  {
    key: "groups",
    label: "Telegram guruhlari",
    icon: Send,
    association: "Biriktirilgan hudud",
  },
];

function DirectoryContent({ section }: { section: Section }) {
  const [input, setInput] = useState("");

  const [editor, setEditor] = useState<{
    userId?: string;
  } | null>(null);

  const [success, setSuccess] = useState("");

  const [importOpen, setImportOpen] = useState(false);

  const [organizationEditor, setOrganizationEditor] =
    useState<{ record?: OrganizationRecord } | null>(null);

  const [statusUser, setStatusUser] = useState<{
    id: string;
    fullName: string;
    active: boolean;
  } | null>(null);

  const [passwordUser, setPasswordUser] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const currentUserId = useSessionStore(
    (state) => state.user?.id,
  );

  useEffect(() => {
    if (!success) return;

    const timer = window.setTimeout(
      () => setSuccess(""),
      4000,
    );

    return () => window.clearTimeout(timer);
  }, [success]);
  const [filters, setFilters] = useState({
    page: 1,
    search: "",
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFilters((current) =>
        current.search === input.trim()
          ? current
          : {
              page: 1,
              search: input.trim(),
            },
      );
    }, 350);

    return () => window.clearTimeout(timer);
  }, [input]);

  const query = useDirectoryController(section.key, filters);

  const Icon = section.icon;

  return (
    <section className="min-w-0 space-y-3 lg:space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 lg:gap-4">
        <div>
          <h2 className="text-xl lg:text-2xl font-semibold tracking-tight text-[#173e3b]">
            {section.label}
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            {query.data
              ? `Jami ${query.data.count} ta yozuv`
              : "Ma'lumotlar reyestri"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void query.refetch()}
          disabled={query.isFetching}
          className="flex min-h-11 items-center gap-2 rounded-2xl border bg-card px-4 text-sm font-medium text-[#176b5f] transition hover:bg-[#e3eee9] disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={cn(query.isFetching && "animate-spin")}
          />
          Yangilash
        </button>
      </div>

      {section.key !== "users" && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {section.key === "directions"
              ? "Faoliyat yo'nalishlari va mas'ul rahbarlar"
              : section.key === "mahallas"
                ? "Mahallalar va ularga biriktirilgan xodimlar"
                : "Telegram ishchi guruhlari va biriktirilgan hududlar"}
          </p>

          <button
            type="button"
            onClick={() => setOrganizationEditor({})}
            className="inline-flex min-h-11 lg:min-h-12 items-center gap-2 rounded-2xl bg-[#176b5f] px-3 lg:px-5 text-sm font-semibold text-[#faf9f4] shadow-sm transition hover:bg-[#12564d]"
          >
            <Plus size={19} />

            {section.key === "directions"
              ? "Yo'nalish qo'shish"
              : section.key === "mahallas"
                ? "Mahalla qo'shish"
                : "Guruh qo'shish"}
          </button>
        </div>
      )}

      {organizationEditor && section.key !== "users" && (
        <OrganizationDialog
          module={section.key}
          record={organizationEditor.record}
          onClose={() => setOrganizationEditor(null)}
          onSaved={(message) => {
            setOrganizationEditor(null);
            setSuccess(message);
          }}
        />
      )}

      {section.key === "users" && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Xodimlar, lavozimlar va tizimdagi vakolatlar
          </p>

          <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex min-h-11 lg:min-h-12 items-center gap-2 rounded-2xl border border-[#cadbd1] bg-[#e6efe8] px-3 lg:px-5 text-sm font-semibold text-[#176b5f] transition hover:bg-[#d8e8dc]"
          >
            <FileSpreadsheet size={19} />
            Excel import
          </button>

          <button
            type="button"
            onClick={() => setEditor({})}
            className="inline-flex min-h-11 lg:min-h-12 items-center gap-2 rounded-2xl bg-[#176b5f] px-3 lg:px-5 text-sm font-semibold text-[#faf9f4] shadow-sm transition hover:bg-[#12564d]"
          >
            <UserPlus size={19} />
            Xodim qo'shish
          </button>
          </div>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-2xl border border-[#c7dfd2] bg-[#e3f2e9] p-4 text-sm font-medium text-[#176b5f]"
        >
          <CheckCircle2 size={20} />
          {success}
        </div>
      )}

      {importOpen && section.key === "users" && (
        <ConnectedEmployeeImport
          onClose={() => setImportOpen(false)}
        />
      )}

      {statusUser && section.key === "users" && (
        <EmployeeStatusDialog
          employee={statusUser}
          onClose={() => setStatusUser(null)}
          onSaved={(message) => {
            setStatusUser(null);
            setSuccess(message);
          }}
        />
      )}

      {passwordUser && section.key === "users" && (
        <SetPasswordDialog
          userId={passwordUser.id}
          fullName={passwordUser.name}
          onClose={() => setPasswordUser(null)}
          onSaved={(message) => {
            setPasswordUser(null);
            setSuccess(message);
          }}
        />
      )}

      {editor && section.key === "users" && (
        <ConnectedUserDialog
          userId={editor.userId}
          onClose={() => setEditor(null)}
          onSaved={(message) => {
            setEditor(null);
            setSuccess(message);
          }}
        />
      )}

      <div className="overflow-hidden rounded-[18px] lg:rounded-[24px] border bg-card">
        <div className="border-b p-3 lg:p-4">
          <label className="flex min-h-12 items-center gap-3 rounded-2xl border bg-background/60 px-4 transition focus-within:border-[#176b5f] focus-within:ring-2 focus-within:ring-[#176b5f]/10">
            <Search size={19} className="shrink-0 text-muted-foreground" />

            <input
              type="search"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Qidirish..."
              aria-label={`${section.label} bo'yicha qidirish`}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
          </label>
        </div>

        {query.isPending ? (
          <div className="p-5">
            <PageSkeleton />
          </div>
        ) : query.isError ? (
          <div className="p-5">
            <ApiErrorState
              message="Ma'lumotlarni olishda xatolik yuz berdi."
              onRetry={() => void query.refetch()}
            />
          </div>
        ) : query.data.rows.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
            <div className="rounded-2xl bg-[#e3eee9] p-4 text-[#176b5f]">
              <Inbox size={30} />
            </div>
            <p className="font-semibold">Ma'lumot topilmadi</p>
            <p className="text-sm text-muted-foreground">
              {filters.search
                ? "Boshqa so'z bilan qidirib ko'ring."
                : "Hozircha ushbu bo'limda yozuvlar mavjud emas."}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_130px_156px] gap-5 border-b bg-[#eef1ed] px-6 py-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground lg:grid">
              <span>Nomi</span>
              <span>{section.association}</span>
              <span>Holati</span>
              <span className="text-right">Amallar</span>
            </div>

            <div className="divide-y">
              {query.data.rows.map((row) => (
                <div
                  key={row.id}
                  className="grid min-w-0 items-center gap-2 px-3 py-3 lg:gap-3 lg:px-5 lg:py-4 transition-colors hover:bg-[#edf4f0] lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_130px_156px] lg:gap-5 lg:px-6"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#e3eee9] text-[#176b5f]">
                      <Icon size={21} />
                    </div>

                    <div className="min-w-0">
                      <p className="break-words font-semibold text-[#173e3b]">
                        {section.key === "users" ? (
                          <button
                            type="button"
                            onClick={() =>
                              setEditor({ userId: row.id })
                            }
                            className="max-w-full break-words text-left transition-colors hover:text-[#176b5f] hover:underline underline-offset-4"
                          >
                            {row.title}
                            
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!row.record}
                            onClick={() =>
                              setOrganizationEditor({
                                record: row.record,
                              })
                            }
                            className="max-w-full break-words text-left transition-colors hover:text-[#176b5f] hover:underline underline-offset-4"
                          >
                            {row.title}

                            
                          </button>
                        )}
                      </p>
                      <p className="mt-1 break-words text-xs text-muted-foreground">
                        {row.subtitle}
                      </p>
                    </div>
                  </div>

                  <p className="break-words text-sm text-muted-foreground">
                    {row.association}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 lg:contents">
                  <span
                    className={cn(
                      "inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold",
                      row.status === "Faol" ||
                        row.status === "Biriktirilgan"
                        ? "bg-[#e3eee9] text-[#176b5f]"
                        : row.status === "Kutilmoqda"
                          ? "bg-[#f5ecd7] text-[#926b27]"
                          : "bg-[#f7e7e5] text-[#a55252]",
                    )}
                  >
                    <span className="size-1.5 rounded-full bg-current" />
                    {row.status}
                  </span>
                    <div className="ml-auto flex items-center justify-end gap-2">

                  {section.key === "users" &&
                    currentUserId &&
                    currentUserId !== row.id &&
                    typeof row.active === "boolean" && (
                      <button
                        type="button"
                        title={
                          row.active
                            ? "Faolsizlantirish"
                            : "Faollashtirish"
                        }
                        aria-label={
                          row.title +
                          (row.active
                            ? " — faolsizlantirish"
                            : " — faollashtirish")
                        }
                        onClick={() => {
                          if (typeof row.active !== "boolean") return;

                          setStatusUser({
                            id: row.id,
                            fullName: row.title,
                            active: row.active,
                          });
                        }}
                        className={cn(
                          "flex size-11 shrink-0 items-center justify-center rounded-2xl border transition-colors",
                          row.active
                            ? "border-[#ecd5d2] bg-[#faeeec] text-[#b44e48] hover:bg-[#f3dcd8]"
                            : "border-[#c9e2d6] bg-[#e5f2eb] text-[#176b5f] hover:bg-[#cfe8dc]",
                        )}
                      >
                        {row.active ? (
                          <UserRoundX size={18} />
                        ) : (
                          <UserRoundCheck size={18} />
                        )}
                      </button>
                    )}


                  {section.key === "users" &&
                    currentUserId !== row.id && (
                      <button
                        type="button"
                        title="Parol o'rnatish" aria-label={row.title + " uchun parol belgilash"}
                        onClick={() =>
                          setPasswordUser({
                            id: row.id,
                            name: row.title,
                          })
                        }
                        className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-[#e6d8b8] bg-[#f6edda] text-[#89682a] transition hover:bg-[#ead9b4]"
                      >
                        <KeyRound size={18} />
                      </button>
                    )}
                    <button
                        type="button"
                        title="Tahrirlash"
                        aria-label={row.title + " — tahrirlash"}
                        disabled={section.key !== "users" && !row.record}
                        onClick={() => {
                          if (section.key === "users") {
                            setEditor({ userId: row.id });
                          } else if (row.record) {
                            setOrganizationEditor({
                              record: row.record,
                            });
                          }
                        }}
                        className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl border border-[#cee2d9] bg-[#e5f0eb] text-[#176b5f] transition-all duration-200 hover:border-[#a8cdbd] hover:bg-[#cee6dc] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176b5f] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Pencil size={18} strokeWidth={1.8} />
                      </button>
                    </div>
                    
</div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t px-3 py-3 lg:px-5 lg:py-4">
              <span className="text-sm text-muted-foreground">
                {filters.page}-sahifa
              </span>

              <div className="flex gap-2">
                {([-1, 1] as const).map((step) => {
                  const available = step === -1
                    ? query.data.hasPrevious
                    : query.data.hasNext;

                  const Arrow = step === -1
                    ? ChevronLeft
                    : ChevronRight;

                  return (
                    <button
                      key={step}
                      type="button"
                      aria-label={step === -1 ? "Oldingi sahifa" : "Keyingi sahifa"}
                      disabled={!available || query.isFetching}
                      onClick={() =>
                        setFilters((current) => ({
                          ...current,
                          page: current.page + step,
                        }))
                      }
                      className="flex size-11 items-center justify-center rounded-xl border transition hover:bg-[#e3eee9] disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Arrow size={19} />
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export function ConnectedMahallaAdministration() {
  const section = sections.find((item) => item.key === "mahallas");

  if (!section) {
    throw new Error("Mahalla boshqaruvi bo'limi sozlanmagan.");
  }

  return <DirectoryContent section={section} />;
}

export function ConnectedAdministration() {
  const [adminMobileOpen, setAdminMobileOpen] = useState(false);

  useEffect(() => {
    if (!adminMobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    const media = window.matchMedia("(min-width: 1280px)");

    document.body.style.overflow = "hidden";

    function closeMenu() {
      setAdminMobileOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeMenu();
    }

    function handleResize() {
      if (media.matches) closeMenu();
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("popstate", closeMenu);
    media.addEventListener("change", handleResize);

    document.getElementById("admin-sidebar-close")?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("popstate", closeMenu);
      media.removeEventListener("change", handleResize);

      if (!media.matches) {
        document.getElementById("admin-sidebar-toggle")?.focus();
      }
    };
  }, [adminMobileOpen]);

  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(
        "admin-sidebar-collapsed",
      ) === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        "admin-sidebar-collapsed",
        String(collapsed),
      );
    } catch {
      // Sidebar preference is optional.
    }
  }, [collapsed]);

  const user = useSessionStore((state) => state.user);

  const { pathname } = useLocation();

  const currentPath = pathname.replace(/\/+$/, "") || "/";

  const section = sections.find(
    (item) => "/" + item.key === currentPath,
  );

  const settingsOpen = currentPath === "/settings";
  const auditOpen = currentPath === "/audit";
  const delegationsOpen = currentPath === "/delegations";
  const registrationOpen = currentPath === "/registration-requests";

  const navigation = [
    ...sections.map((item) => ({
      to: "/" + item.key,
      label: item.label,
      icon: item.icon,
    })),
    {
      to: "/registration-requests",
      label: "Telegram arizalari",
      icon: UserRoundPlus,
    },
    {
      to: "/delegations",
      label: "Vakolatlar",
      icon: ArrowLeftRight,
    },
    {
      to: "/audit",
      label: "Harakatlar jurnali",
      icon: History,
    },
    {
      to: "/settings",
      label: "Sozlamalar",
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-dvh bg-[#eef1ed] p-3 pb-[125px] lg:pb-3 xl:p-4">
      <div
        className={cn(
          "mx-auto grid max-w-[1920px] items-start gap-3 xl:gap-5 transition-[grid-template-columns] duration-300",
          collapsed
            ? "xl:grid-cols-[84px_minmax(0,1fr)]"
            : "xl:grid-cols-[264px_minmax(0,1fr)]",
        )}
      >
        {adminMobileOpen && (
          <button
            type="button"
            tabIndex={-1}
            aria-label="Menyuni yopish"
            onClick={() => setAdminMobileOpen(false)}
            className="fixed inset-0 z-[60] bg-[#102d29]/55 backdrop-blur-[3px] xl:hidden"
          />
        )}

        <aside
          id="admin-sidebar"
          aria-label="Administrator navigatsiyasi"
          className={cn(
            "hidden lg:flex min-w-0 flex-col overflow-hidden rounded-[26px] border border-white/10 bg-[#173e3b] text-[#f5f3eb]",
            "shadow-[0_10px_35px_rgba(23,62,59,0.13)]",
            "fixed inset-y-3 left-3 z-[70] w-[min(290px,calc(100vw-32px))]",
            "transition-[translate,visibility] duration-300 ease-out",
            "xl:sticky xl:inset-auto xl:top-4 xl:z-auto xl:h-[calc(100dvh-32px)] xl:w-auto xl:visible xl:translate-x-0",
            adminMobileOpen
              ? "visible translate-x-0"
              : "invisible -translate-x-[115%]",
          )}
        >
          <div
            className={cn(
              "flex shrink-0 items-center gap-3 border-b border-white/10 p-4",
              collapsed && "xl:justify-center xl:px-2",
            )}
          >
            <div className="flex size-12 shrink-0 items-center justify-center rounded-[17px] border border-white/10 bg-white/10 text-[#d4b574]">
              <ShieldCheck size={25} strokeWidth={1.8} />
            </div>

            <div className={cn(collapsed && "xl:hidden")}>
              <h1 className="text-lg font-semibold tracking-tight">
                Hokimlik
              </h1>

              <p className="mt-0.5 text-xs text-[#b2cdc4]">
                Tizim boshqaruvi
              </p>
            </div>
            <button
              id="admin-sidebar-close"
              type="button"
              aria-label="Menyuni yopish"
              onClick={() => setAdminMobileOpen(false)}
              className="ml-auto flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white transition hover:bg-white/15 xl:hidden"
            >
              <X size={20} />
            </button>
          </div>

          <nav
            aria-label="Administrator menyusi"
            className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-x-hidden overflow-y-auto overscroll-contain p-3 [scrollbar-color:#46716b_transparent] [scrollbar-width:thin]"
          >
            {navigation.map((item) => {
              const Icon = item.icon;

              const active =
                currentPath === item.to ||
                (currentPath === "/" && item.to === "/users");

              return (
                <OfficeTooltip
                  key={item.to}
                  label={item.label}
                  enabled={collapsed && !adminMobileOpen}
                  side="right"
                  icon={<Icon size={16} />}
                >
                  <NavLink
                    to={item.to}
                    onClick={() => setAdminMobileOpen(false)}
                    end
                    aria-label={item.label}
                    className={cn(
                      "group flex min-h-12 shrink-0 items-center gap-3 rounded-[16px] px-4 text-sm font-medium transition-all duration-200",
                      collapsed && "xl:justify-center xl:px-0",
                      active
                        ? "bg-[#d4b574] text-[#173e3b] shadow-sm"
                        : "text-[#d3e4de] hover:bg-white/10 hover:text-[#faf9f4]",
                    )}
                  >
                    <Icon
                      size={20}
                      strokeWidth={1.8}
                      className={cn(
                        "shrink-0 transition-transform duration-200 group-hover:scale-105",
                        active
                          ? "text-[#173e3b]"
                          : "text-[#c5ded5]",
                      )}
                    />

                    <span
                      className={cn(
                        "whitespace-nowrap",
                        collapsed && "xl:hidden",
                      )}
                    >
                      {item.label}
                    </span>
                  </NavLink>
                </OfficeTooltip>
              );
            })}
          </nav>

          <div
            className={cn(
              "flex shrink-0 items-center gap-3 border-t border-white/10 p-4",
              collapsed && "xl:justify-center xl:px-2",
            )}
          >
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 font-semibold text-[#e3c787]">
              {user?.fullName?.charAt(0).toUpperCase()}
            </div>

            {(!collapsed || adminMobileOpen) && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {user?.fullName}
                </p>

                <p className="mt-1 text-xs text-[#aac8bf]">
                  Administrator
                </p>
              </div>
            )}
          </div>
        </aside>

        <main inert={adminMobileOpen} className="min-w-0 space-y-3 lg:space-y-5">
          <header className="hidden lg:flex sticky top-3 xl:top-4 z-30 min-h-[76px] items-center justify-between gap-3 rounded-[24px] border bg-[#faf9f5]/95 px-4 shadow-[0_4px_18px_rgba(23,62,59,0.035)] backdrop-blur-xl sm:px-5">
            <div className="flex min-w-0 items-center gap-4">
              <button
                id="admin-sidebar-toggle"
                type="button"
                aria-label="Menyuni ochish"
                aria-controls="admin-sidebar"
                aria-expanded={adminMobileOpen}
                onClick={() => setAdminMobileOpen(true)}
                className="flex size-11 shrink-0 items-center justify-center rounded-[15px] border border-[#d6e4dc] bg-[#e6efe9] text-[#176b5f] transition hover:bg-[#d4e6dc] active:scale-95 xl:hidden"
              >
                <Menu size={23} strokeWidth={1.8} />
              </button>

              <OfficeTooltip
                label={collapsed ? "Menyuni ochish" : "Menyuni yig'ish"}
                side="bottom"
              >
                <button
                  type="button"
                  aria-label={collapsed ? "Menyuni ochish" : "Menyuni yig'ish"}
                  aria-expanded={!collapsed}
                  onClick={() => setCollapsed((current) => !current)}
                  className="hidden size-11 shrink-0 items-center justify-center rounded-[15px] border border-[#d6e4dc] bg-[#e6efe9] text-[#176b5f] transition hover:bg-[#d4e6dc] xl:flex"
                >
                  {collapsed ? (
                    <PanelLeftOpen size={21} />
                  ) : (
                    <PanelLeftClose size={21} />
                  )}
                </button>
              </OfficeTooltip>

              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">
                  Administrator kabineti
                </p>

                <p className="mt-1 truncate text-sm font-semibold text-[#173e3b] sm:text-base">
                  {navigation.find(
                    (item) => item.to === currentPath,
                  )?.label || "Foydalanuvchilar"}
                </p>
              </div>
            </div>

            <ProfileDropdown />
          </header>

          {auditOpen ? (
            <ConnectedAuditPage />
          ) : registrationOpen ? (
            <ConnectedRegistrationPage />
          ) : settingsOpen ? (
            <ConnectedSettingsPage />
          ) : delegationsOpen ? (
            <ConnectedDelegationsPage />
          ) : section || currentPath === "/" ? (
            <DirectoryContent
              key={section?.key ?? "users"}
              section={section ?? sections[0]}
            />
          ) : (
            <div className="rounded-[24px] border bg-card p-8">
              <h2 className="text-xl font-semibold">
                Sahifa topilmadi
              </h2>

              <NavLink
                to="/users"
                className="mt-4 inline-block text-[#176b5f]"
              >
                Foydalanuvchilarga qaytish
              </NavLink>
            </div>
          )}
        </main>
      </div>
      {user && (
        <MobileNavigation
          role={user.role}
          groups={[
            {
              title: "Tizim boshqaruvi",
              items: navigation.map((item) => ({
                ...item,
                roles: [user.role],
              })),
            },
          ]}
          taskCount={0}
          approvalCount={0}
        />
      )}
    </div>
  );
}


