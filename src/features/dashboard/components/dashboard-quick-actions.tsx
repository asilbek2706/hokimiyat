import { Link } from "react-router-dom";

import {
  Plus,
  ClipboardList,

  PenLine,
  AlarmClock,
  CalendarClock,
  Users,
  Settings,
  type LucideIcon,
} from "lucide-react";

import type { Role } from "@/shared/constants/permissions";

interface Action {
  label: string;
  path: string;
  icon: LucideIcon;
}

const create: Action = {
  label: "Yangi topshiriq",
  path: "/tasks/new",
  icon: Plus,
};

const overdue: Action = {
  label: "Kechikkanlar",
  path: "/tasks?filter=overdue",
  icon: AlarmClock,
};

const approvals: Action = {
  label: "Imzo navbati",
  path: "/approvals",
  icon: PenLine,
};

const extensions: Action = {
  label: "Muddat so‘rovlari",
  path: "/extensions",
  icon: CalendarClock,
};

const execution: Action = {
  label: "Ijrodagi ishlar",
  path: "/tasks?filter=execution",
  icon: ClipboardList,
};

const actions: Record<Role, Action[]> = {
  MAYOR: [create, overdue],
  DEPUTY: [approvals, extensions],
  FINAL_SIGNER: [approvals, extensions],
  EXECUTOR: [execution, overdue],
  ADMIN: [
    { label: "Xodimlar", path: "/users", icon: Users },
    { label: "Sozlamalar", path: "/settings", icon: Settings },
  ],
};

interface Props {
  role: Role;
}

export function DashboardQuickActions({ role }: Props) {
  const items = actions[role];

  if (!items.length) return null;

  return (
    <div className="grid grid-cols-2 gap-2.5 lg:hidden">
      {items.map((item, index) => {
        const Icon = item.icon;

        return (
          <Link
            key={item.path}
            to={item.path}
            className={`flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-[17px] px-3 py-2 text-center text-[13px] font-semibold leading-4 transition-transform active:scale-[0.96] ${
              index === 0
                ? "bg-[#176b5f] text-white shadow-[0_5px_14px_rgba(23,107,95,0.13)]"
                : "border border-[#dce6de] bg-[#fdfefa] text-[#176b5f]"
            }`}
          >
            <Icon size={19} strokeWidth={1.9} className="shrink-0" />

            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
