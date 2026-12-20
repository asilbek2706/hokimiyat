import {
  ClipboardList,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  CalendarClock,
  PenLine,
  FileText,
  RotateCcw,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import type { Role } from "@/shared/constants/permissions";
import type { DashboardModel } from "@/services/dashboard/dashboard.mapper";

type MetricKey =
  | "total"
  | "completed"
  | "execution"
  | "overdue"
  | "dueToday"
  | "deputyReview"
  | "finalReview"
  | "returned"
  | "pendingExtensions"
  | "unclassifiedDocuments";

type MetricColor =
  | "green"
  | "gold"
  | "red"
  | "blue"
  | "purple"
  | "teal";

export interface DashboardMetric {
  key: MetricKey;
  label: string;
  icon: LucideIcon;
  color: MetricColor;
}

interface DashboardConfig {
  title: string;
  description: string;
  metrics: MetricKey[];
  showDirections: boolean;
  showExecutors: boolean;
}

export const DASHBOARD_METRICS: Record<MetricKey, DashboardMetric> = {
  total: {
    key: "total",
    label: "Jami topshiriqlar",
    icon: ClipboardList,
    color: "blue",
  },
  completed: {
    key: "completed",
    label: "Bajarilgan",
    icon: CheckCircle2,
    color: "green",
  },
  execution: {
    key: "execution",
    label: "Ijro jarayonida",
    icon: Clock3,
    color: "teal",
  },
  overdue: {
    key: "overdue",
    label: "Muddati o'tgan",
    icon: AlertTriangle,
    color: "red",
  },
  dueToday: {
    key: "dueToday",
    label: "Bugungi muddatlar",
    icon: CalendarClock,
    color: "gold",
  },
  deputyReview: {
    key: "deputyReview",
    label: "Birinchi imzoda",
    icon: PenLine,
    color: "purple",
  },
  finalReview: {
    key: "finalReview",
    label: "Yakuniy imzoda",
    icon: PenLine,
    color: "purple",
  },
  returned: {
    key: "returned",
    label: "Qaytarilgan",
    icon: RotateCcw,
    color: "red",
  },
  pendingExtensions: {
    key: "pendingExtensions",
    label: "Muddatli so'rovlar",
    icon: CalendarClock,
    color: "gold",
  },
  unclassifiedDocuments: {
    key: "unclassifiedDocuments",
    label: "Kiruvchi hujjatlar",
    icon: FileText,
    color: "blue",
  },
};

export const DASHBOARD_CONFIG: Record<
  Exclude<Role, "ADMIN">,
  DashboardConfig
> = {
  MAYOR: {
    title: "Ijro nazorati",
    description: "Hudud bo'yicha topshiriqlar ijrosi va nazorati",
    metrics: [
      "total",
      "execution",
      "completed",
      "overdue",
      "dueToday",
      "returned",
    ],
    showDirections: true,
    showExecutors: true,
  },

  FINAL_SIGNER: {
    title: "Yakuniy nazorat",
    description: "Imzolash va topshiriqlar ijrosini nazorat qilish",
    metrics: [
      "total",
      "finalReview",
      "completed",
      "overdue",
      "pendingExtensions",
      "unclassifiedDocuments",
      "execution",
      "dueToday",
    ],
    showDirections: true,
    showExecutors: true,
  },

  DEPUTY: {
    title: "Yo'nalish nazorati",
    description: "Yo'nalish bo'yicha topshiriqlar va hisobotlar",
    metrics: [
      "total",
      "execution",
      "deputyReview",
      "completed",
      "overdue",
      "pendingExtensions",
      "unclassifiedDocuments",
      "dueToday",
    ],
    showDirections: true,
    showExecutors: true,
  },

  EXECUTOR: {
    title: "Mening ish joyim",
    description: "Shaxsiy topshiriqlar va ijro muddatlari",
    metrics: [
      "total",
      "execution",
      "completed",
      "overdue",
      "dueToday",
      "returned",
      "pendingExtensions",
    ],
    showDirections: false,
    showExecutors: false,
  },
};

export function getDashboardMetrics(
  role: Exclude<Role, "ADMIN">,
  dashboard: DashboardModel,
) {
  return DASHBOARD_CONFIG[role].metrics.map((key) => ({
    ...DASHBOARD_METRICS[key],
    value: dashboard[key],
  }));
}
