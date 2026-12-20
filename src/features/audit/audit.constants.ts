import {
  ShieldCheck,
  ArrowLeftRight,
  FileText,
  Send,
  MapPin,
  Settings,
  PenLine,
  ClipboardList,
  Users,
  type LucideIcon,
} from "lucide-react";

import type { ApiSchema } from "@/shared/api/types";

interface AuditStyle {
  label: string;
  icon: LucideIcon;
  color: string;
}

export const auditCategories: Record<
  ApiSchema<"CategoryEnum">,
  AuditStyle
> = {
  AUTH: {
    label: "Autentifikatsiya",
    icon: ShieldCheck,
    color: "bg-[#e1eee7] text-[#176b5f]",
  },

  DELEGATION: {
    label: "Vakolatlar",
    icon: ArrowLeftRight,
    color: "bg-[#eee8f6] text-[#77599a]",
  },

  DOCUMENT: {
    label: "Hujjatlar",
    icon: FileText,
    color: "bg-[#e4edf8] text-[#426a9c]",
  },

  GROUP: {
    label: "Telegram guruhlari",
    icon: Send,
    color: "bg-[#e0eff4] text-[#397990]",
  },

  MAHALLA: {
    label: "Mahallalar",
    icon: MapPin,
    color: "bg-[#e7efdf] text-[#587c42]",
  },

  SETTINGS: {
    label: "Sozlamalar",
    icon: Settings,
    color: "bg-[#eceeea] text-[#5a6c63]",
  },

  SIGNATURE: {
    label: "Imzolash",
    icon: PenLine,
    color: "bg-[#f3e8ef] text-[#925b7d]",
  },

  TASK: {
    label: "Topshiriqlar",
    icon: ClipboardList,
    color: "bg-[#f5ecd7] text-[#89682a]",
  },

  USER: {
    label: "Foydalanuvchilar",
    icon: Users,
    color: "bg-[#e2ecec] text-[#386f72]",
  },
};

export function formatAuditDate(value: string) {
  return new Intl.DateTimeFormat("uz-UZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "Asia/Tashkent",
  }).format(new Date(value));
}
