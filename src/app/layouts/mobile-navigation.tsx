import { useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  House,
  LayoutGrid,
  Search,
  X,
  ChevronRight,
  UserRound,
  LogOut,
  Phone,
  Building2,
  BriefcaseBusiness,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import {
  ROLE_LABELS,
  type Role,
} from "@/shared/constants/permissions";

import { useSessionStore } from "@/stores/auth/session.store";

import "./animated-navigation.css";
import "./mobile-navigation.css";

interface NavigationItem {
  to: string;
  label: string;
  icon: LucideIcon;
  roles: Role[];
}

interface Props {
  role: Role;
  groups: {
    title: string;
    items: NavigationItem[];
  }[];
  taskCount: number;
  approvalCount: number;
}

const colors: Record<string, string> = {
  "/approvals": "bg-[#f8edd5] text-[#a77b31]",
  "/extensions": "bg-[#e5edfc] text-[#5278ba]",
  "/analytics": "bg-[#ede7fa] text-[#8662bd]",
  "/unclassified": "bg-[#fcece2] text-[#c57840]",
  "/mahallas": "bg-[#e1f1e8] text-[#348564]",
  "/audit": "bg-[#e7edf3] text-[#59728d]",
  "/directions": "bg-[#e2f1ef] text-[#267d75]",
  "/users": "bg-[#e2ecfb] text-[#4775b8]",
  "/groups": "bg-[#e1f1fc] text-[#338fc5]",
  "/settings": "bg-[#efede7] text-[#887857]",
};

function normalize(value: string) {
  return value.toLowerCase().replace(/['‘’ʻʼ]/g, "").trim();
}

export function MobileNavigation({
  role,
  groups,
  taskCount,
  approvalCount,
}: Props) {
  const { pathname } = useLocation();

  const user = useSessionStore((state) => state.user);
  const profile = useSessionStore((state) => state.profile);
  const signOut = useSessionStore((state) => state.signOut);
  const signingOut = useSessionStore((state) => state.signingOut);

  const menu = useRef<HTMLDialogElement>(null);

  const [search, setSearch] = useState("");
  const [panel, setPanel] = useState<"profile" | "menu" | null>(null);
  const [confirm, setConfirm] = useState(false);

  if (!user) return null;

  const initials = user.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  const available = groups.map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      item.roles.includes(role),
    ),
  }));

  const all = available.flatMap((group) => group.items);

  const shortcuts = role === "ADMIN"
    ? ["/users", "/groups", "/mahallas"]
    : ["/", "/tasks", "/documents"];

  const names: Record<string, string> = {
    "/": "Asosiy",
    "/tasks": "Topshiriqlar",
    "/documents": "Hujjatlar",
    "/users": "Xodimlar",
    "/groups": "Guruhlar",
    "/mahallas": "Mahallalar",
  };

  const items = shortcuts.flatMap((path) =>
    all.filter((item) => item.to === path),
  );

  const remaining = available
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          (search.trim().length > 0 || !shortcuts.includes(item.to)) &&
          normalize(`${group.title} ${item.label}`).includes(
            normalize(search),
          ),
      ),
    }))
    .filter((group) => group.items.length);

  const selected = items.findIndex((item) =>
    item.to === "/"
      ? pathname === "/"
      : (role === "ADMIN" && pathname === "/" && item.to === "/users") || pathname === item.to ||
        pathname.startsWith(`${item.to}/`),
  );

  const total = items.length + 2;

  const index =
    panel === "profile"
      ? 0
      : panel === "menu" || selected < 0
        ? total - 1
        : selected + 1;

  const position = ((index + 0.5) / total) * 100;

  const ActiveIcon =
    index === 0
      ? UserRound
      : index === total - 1
        ? LayoutGrid
        : items[index - 1]?.to === "/"
          ? House
          : items[index - 1]?.icon ?? House;

  function open(next: "profile" | "menu") {
    setPanel(next);
    setSearch("");
    setConfirm(false);
    menu.current?.showModal();
  }

  function close() {
    menu.current?.close();
    setPanel(null);
    setSearch("");
    setConfirm(false);
  }

  return (
    <>
      <div className="mini-nav-container office-mobile-navigation">
        <nav className="mini-nav" aria-label="Mobil navigatsiya">
          <div className="mini-nav-surface" aria-hidden="true">
            <div
              className="mini-nav-curve"
              style={{ left: `${position}%` }}
            >
              <svg
                width="104"
                height="76"
                viewBox="0 0 104 76"
                preserveAspectRatio="none"
                className="mini-nav-curve-svg"
              >
                <path
                  d="M-600 0 H0 C10 0 12 3 16 13 C22 30 33 40 52 40 C71 40 82 30 88 13 C92 3 94 0 104 0 H704 V76 H-600 Z"
                  fill="currentColor"
                />
              </svg>
            </div>
          </div>

          <div
            className="mini-nav-indicator"
            style={{ left: `${position}%` }}
            aria-hidden="true"
          >
            <div key={index} className="mini-nav-active-icon">
              {index === 0 ? (
                <span className="text-sm font-bold">
                  {initials}
                </span>
              ) : (
                <ActiveIcon size={23} strokeWidth={1.9} />
              )}
            </div>
          </div>

          <div
            className="mini-nav-items"
            style={{
              gridTemplateColumns:
                `repeat(${total}, minmax(0,1fr))`,
            }}
          >
            <button
              type="button"
              onClick={() => open("profile")}
              className={`mini-nav-item ${index === 0 ? "is-active" : ""}`}
            >
              <span className="mini-nav-icon mobile-profile-avatar">
                {initials || <UserRound size={17} />}
              </span>

              <span className="mini-nav-label">Profil</span>
            </button>

            {items.map((item, i) => {
              const Icon = item.to === "/" ? House : item.icon;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  className={`mini-nav-item ${
                    index === i + 1 ? "is-active" : ""
                  }`}
                >
                  <Icon
                    size={21}
                    strokeWidth={1.8}
                    className="mini-nav-icon"
                  />

                  {item.to === "/tasks" &&
                    taskCount > 0 &&
                    index !== i + 1 && (
                      <span className="mobile-nav-dot" />
                    )}

                  <span className="mini-nav-label">
                    {names[item.to]}
                  </span>
                </NavLink>
              );
            })}

            <button
              type="button"
              onClick={() => open("menu")}
              className={`mini-nav-item ${
                index === total - 1 ? "is-active" : ""
              }`}
            >
              <LayoutGrid
                size={21}
                strokeWidth={1.8}
                className="mini-nav-icon"
              />

              {approvalCount > 0 && (
                <span className="mobile-nav-dot" />
              )}

              <span className="mini-nav-label">Barchasi</span>
            </button>
          </div>
        </nav>
      </div>

      <dialog
        ref={menu}
        className="office-menu-sheet"
        aria-label={
          panel === "profile" ? "Profil" : "Barcha bo‘limlar"
        }
        onClose={() => setPanel(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="office-menu-inner">
          <div className="mobile-sheet-handle" />

          <header className="mb-5 flex items-center justify-between">
            <h2 className="text-[21px] font-bold tracking-tight text-[#173e3b]">
              {panel === "profile"
                ? "Mening profilim"
                : "Barcha bo‘limlar"}
            </h2>

            <button
              type="button"
              onClick={close}
              aria-label="Yopish"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#e5ebe6] text-[#173e3b] transition active:scale-90"
            >
              <X size={19} />
            </button>
          </header>

          {panel === "profile" ? (
            <div className="office-menu-scroll">
              <section className="mobile-profile-card">
                <div className="mobile-profile-large">
                  {initials}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-lg font-semibold leading-6">
                    {user.fullName}
                  </h3>

                  <p className="mt-1 text-sm text-[#c5ded4]">
                    {ROLE_LABELS[role]}
                  </p>
                </div>
              </section>

              <div className="mt-4 divide-y divide-[#e7ece7] rounded-[22px] border border-[#e0e7e1] bg-[#fdfefa] px-4">
                {[
                  {
                    icon: BriefcaseBusiness,
                    label: "Lavozim",
                    value: user.position || "Ko‘rsatilmagan",
                  },
                  {
                    icon: Building2,
                    label: "Yo‘nalish",
                    value: profile?.direction_name || "Biriktirilmagan",
                  },
                  {
                    icon: Phone,
                    label: "Telefon raqami",
                    value: user.phone || "Ko‘rsatilmagan",
                  },
                  {
                    icon: ShieldCheck,
                    label: "Telegram",
                    value: user.telegramId
                      ? "Biriktirilgan"
                      : "Biriktirilmagan",
                  },
                ].map((field) => {
                  const Icon = field.icon;

                  return (
                    <div
                      key={field.label}
                      className="flex items-center gap-3 py-4"
                    >
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-[#e8f0ea] text-[#176b5f]">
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
              </div>

              {confirm ? (
                <div className="mt-5 rounded-[20px] bg-[#f9eae8] p-4">
                  <p className="mb-4 text-center text-sm font-medium text-[#994646]">
                    Tizimdan chiqishni tasdiqlaysizmi?
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={signingOut}
                      onClick={() => setConfirm(false)}
                      className="min-h-12 rounded-2xl bg-white text-sm font-semibold"
                    >
                      Bekor qilish
                    </button>

                    <button
                      type="button"
                      disabled={signingOut}
                      onClick={() => void signOut()}
                      className="min-h-12 rounded-2xl bg-[#b44e54] text-sm font-semibold text-white"
                    >
                      {signingOut ? "Chiqilmoqda..." : "Chiqish"}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirm(true)}
                  className="mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-[18px] bg-[#f9eae8] text-sm font-semibold text-[#b44e54]"
                >
                  <LogOut size={19} />
                  Tizimdan chiqish
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="relative mb-5">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82978b]"
                />

                <input
                  type="search"
                  value={search}
                  aria-label="Bo‘limlarni qidirish"
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Bo‘limni qidirish..."
                  className="min-h-12 w-full rounded-[17px] border border-[#dce6de] bg-[#fdfefa] pl-11 pr-4 text-base outline-none focus:border-[#176b5f]"
                />
              </div>

              <div className="office-menu-scroll">
                {remaining.map((group) => (
                  <section key={group.title} className="mb-5">
                    <h3 className="mb-2.5 px-2 text-[12px] font-semibold text-[#75897f]">
                      {group.title}
                    </h3>

                    <div className="mobile-menu-group">
                      {group.items.map((item) => {
                        const Icon = item.icon;

                        return (
                          <NavLink
                            key={item.to}
                            to={item.to}
                            onClick={close}
                            className={({ isActive }) =>
                              `mobile-menu-row ${
                                isActive ? "is-selected" : ""
                              }`
                            }
                          >
                            <span
                              className={`mobile-menu-symbol ${
                                colors[item.to] ??
                                "bg-[#e5eee8] text-[#176b5f]"
                              }`}
                            >
                              <Icon size={20} strokeWidth={1.8} />
                            </span>

                            <span className="min-w-0 flex-1 break-words text-[14px] font-medium">
                              {item.label}
                            </span>

                            {item.to === "/approvals" &&
                              approvalCount > 0 && (
                                <span className="rounded-full bg-[#f5e7c9] px-2.5 py-1 text-xs font-semibold text-[#99712e]">
                                  {approvalCount}
                                </span>
                              )}

                            <ChevronRight
                              size={17}
                              className="shrink-0 text-[#91a39a]"
                            />
                          </NavLink>
                        );
                      })}
                    </div>
                  </section>
                ))}

                {!remaining.length && (
                  <div className="py-10 text-center">
                    <Search
                      size={32}
                      className="mx-auto text-[#9eb1a7]"
                    />

                    <p className="mt-3 text-sm text-[#72847c]">
                      Bo‘lim topilmadi
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
