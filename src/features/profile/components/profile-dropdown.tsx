import { useEffect, useRef, useState } from "react";

import {
  ChevronDown,
  ChevronRight,
  UserRound,
  LockKeyhole,
  ShieldCheck,
  LogOut,
  LoaderCircle,
  ArrowLeftRight,
} from "lucide-react";

import { useSessionStore } from "@/stores/auth/session.store";

import { ROLE_LABELS } from "@/shared/constants/permissions";
import { cn } from "@/shared/lib/utils";

import { ProfileDialog } from "./profile-dialog";

type ProfileSection = "profile" | "password" | "permissions" | "delegations";

export function ProfileDropdown() {
  const user = useSessionStore((state) => state.user);
  const profile = useSessionStore((state) => state.profile);
  const signOut = useSessionStore((state) => state.signOut);
  const signingOut = useSessionStore((state) => state.signingOut);

  const [open, setOpen] = useState(false);

  const [section, setSection] = useState<ProfileSection | null>(null);

  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function pointerDown(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function keyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }

    document.addEventListener("pointerdown", pointerDown);
    document.addEventListener("keydown", keyDown);

    return () => {
      document.removeEventListener("pointerdown", pointerDown);
      document.removeEventListener("keydown", keyDown);
    };
  }, [open]);

  if (!user) return null;

  const initials = user.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const items = [
    {
      id: "profile",
      label: "Mening profilim",
      description: "Shaxsiy ma'lumotlar",
      icon: UserRound,
    },
    {
      id: "permissions",
      label: "Mening vakolatlarim",
      description: "Tizimdagi ruxsatlar",
      icon: ShieldCheck,
    },
    {
      id: "delegations",
      label: "Vaqtinchalik vakolatlar",
      description: "Biriktirilgan vakolatlar",
      icon: ArrowLeftRight,
    },
    {
      id: "password",
      label: "Parolni o'zgartirish",
      description: "Hisob xavfsizligi",
      icon: LockKeyhole,
    },
  ] as const;

  return (
    <div
      ref={container}
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-label="Profil menyusi"
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "flex items-center gap-3 rounded-[19px] border p-2 sm:pr-4",
          "transition-all duration-200",
          open
            ? "border-[#a6c6b7] bg-[#eaf2ed] ring-4 ring-[#176b5f]/5"
            : "border-[#dfe4dc] bg-[#f8f9f5] hover:border-[#b9d1c3] hover:bg-[#edf3ee]",
        )}
      >
        <div className="flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-[#173e3b] text-sm font-semibold text-[#e5c98f]">
          {initials}
        </div>

        <div className="hidden min-w-0 text-left sm:block">
          <p className="max-w-48 truncate text-sm font-semibold text-[#173e3b]">
            {user.fullName}
          </p>

          <p className="mt-0.5 text-xs text-[#718179]">
            {ROLE_LABELS[user.role]}
          </p>
        </div>

        <ChevronDown
          size={17}
          className={cn(
            "hidden text-[#687e72] transition-transform duration-300 sm:block",
            open && "rotate-180",
          )}
        />
      </button>

      <div
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "absolute right-0 top-full z-50 mt-3 w-[330px] max-w-[calc(100vw-40px)]",
          "max-h-[calc(100dvh-110px)] overflow-y-auto",
          "origin-top-right rounded-[24px] border border-[#dce3da] bg-[#faf9f5]",
          "shadow-[0_18px_55px_rgba(23,62,59,0.17)]",
          "transition-all duration-200 ease-out",
          open
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible pointer-events-none -translate-y-2 scale-95 opacity-0",
        )}
      >
        <div className="m-2 rounded-[18px] bg-gradient-to-br from-[#173e3b] to-[#28685d] p-5 text-[#faf9f4]">
          <div className="flex items-center gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 font-semibold text-[#e5c98f]">
              {initials}
            </div>

            <div className="min-w-0">
              <p className="truncate font-semibold">{user.fullName}</p>

              <p className="mt-1 text-xs text-[#bdd6cc]">
                {ROLE_LABELS[user.role]}
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3">
            <span className="truncate text-xs text-[#c4dacf]">
              {profile?.position || "Ish kabineti"}
            </span>

            <span className="flex items-center gap-1.5 text-xs text-[#d9e9dd]">
              <span className="size-2 rounded-full bg-[#87d5a9]" />
              Faol
            </span>
          </div>
        </div>

        <div className="space-y-1 p-2">
          {items.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setOpen(false);
                  setSection(item.id);
                }}
                className="group flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors duration-200 hover:bg-[#e9f1eb]"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-[#e7eee8] text-[#176b5f] transition-colors group-hover:bg-[#d4e6db]">
                  <Icon size={19} strokeWidth={1.8} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[#173e3b]">
                    {item.label}
                  </p>

                  <p className="mt-0.5 text-xs text-[#75847c]">
                    {item.description}
                  </p>
                </div>

                {item.id === "delegations" &&
                  Boolean(profile?.acting_for?.length) && (
                    <span className="rounded-full bg-[#f3e8cd] px-2 py-1 text-xs font-semibold text-[#89682a]">
                      {profile?.acting_for.length}
                    </span>
                  )}

                <ChevronRight
                  size={16}
                  className="text-[#9eaea4] transition-transform group-hover:translate-x-0.5"
                />
              </button>
            );
          })}
        </div>

        <div className="border-t border-[#e1e5de] p-2">
          <button
            type="button"
            disabled={signingOut}
            onClick={() => void signOut()}
            className="flex min-h-12 w-full items-center gap-3 rounded-2xl px-4 text-sm font-medium text-[#ad5048] transition-colors hover:bg-[#f7e6e3] disabled:opacity-50"
          >
            {signingOut ? (
              <LoaderCircle size={19} className="animate-spin" />
            ) : (
              <LogOut size={19} />
            )}

            {signingOut ? "Chiqilmoqda..." : "Tizimdan chiqish"}
          </button>
        </div>
      </div>

      {section && (
        <ProfileDialog
          section={section}
          onClose={() => {
            setSection(null);
            trigger.current?.focus();
          }}
        />
      )}
    </div>
  );
}
