import { tashkentDate } from "@/features/analytics/analytics.utils";
import { mahallasService } from "@/services/mahallas/mahallas.service";
import { tasksService } from "@/services/tasks/tasks.service";

type Mahalla = Awaited<
  ReturnType<typeof mahallasService.mahallasList>
>["results"][number];

type Task = Awaited<
  ReturnType<typeof tasksService.tasksList>
>["results"][number];

export type MahallaStatus = "good" | "warning" | "danger" | "empty";

export interface MahallaMetrics extends Mahalla {
  total: number;
  completed: number;
  overdue: number;
  completionRate: number;
  tasks: Task[];
  status: MahallaStatus;
  rank: number | null;
}

export type MahallaSort =
  | "ranking"
  | "name"
  | "total"
  | "completion"
  | "overdue";

export interface MahallaDistribution {
  good: number;
  warning: number;
  danger: number;
  empty: number;
}

export function formatMahallaMonth(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(monthNumber) ||
    monthNumber < 1 ||
    monthNumber > 12
  ) {
    return month;
  }

  const date = new Date(Date.UTC(year, monthNumber - 1, 1, 12));
  const label = new Intl.DateTimeFormat("uz-Latn-UZ", {
    month: "long",
    year: "numeric",
    timeZone: "Asia/Tashkent",
  }).format(date);

  return label.charAt(0).toLocaleUpperCase("uz-Latn-UZ") + label.slice(1);
}

export function buildMahallaMetrics(
  mahallas: Mahalla[],
  tasks: Task[],
  month: string,
): MahallaMetrics[] {
  const tasksByMahalla = new Map<string, Task[]>();

  for (const task of tasks) {
    if (
      task.mahalla === null ||
      tashkentDate(task.created_at).slice(0, 7) !== month
    ) {
      continue;
    }

    const assigned = tasksByMahalla.get(task.mahalla) ?? [];
    assigned.push(task);
    tasksByMahalla.set(task.mahalla, assigned);
  }

  const rows = mahallas.map((mahalla) => {
    const assigned = tasksByMahalla.get(mahalla.id) ?? [];
    const executionTasks = assigned.filter(
      (task) => task.status !== "CANCELLED",
    );
    const total = executionTasks.length;
    const completed = executionTasks.filter(
      (task) => task.status === "COMPLETED",
    ).length;
    const overdue = executionTasks.filter(
      (task) => task.is_overdue,
    ).length;
    const completionRate = total
      ? Math.round((completed / total) * 100)
      : 0;

    const status: MahallaStatus = !total
      ? "empty"
      : overdue > 0
        ? "danger"
        : completionRate >= 85
          ? "good"
          : "warning";

    return {
      ...mahalla,
      total,
      completed,
      overdue,
      completionRate,
      tasks: assigned,
      status,
      rank: null,
    };
  });

  return rows
    .sort(
      (a, b) =>
        Number(b.total > 0) - Number(a.total > 0) ||
        b.completionRate - a.completionRate ||
        a.overdue - b.overdue ||
        a.name.localeCompare(b.name),
    )
    .map((item, index) => ({
      ...item,
      rank: item.total ? index + 1 : null,
    }));
}

export function filterMahallaMetrics(
  rows: MahallaMetrics[],
  options: {
    search: string;
    status: string;
    sort: MahallaSort;
  },
) {
  const query = options.search.trim().toLocaleLowerCase("uz-Latn-UZ");
  const filtered = rows.filter(
    (item) =>
      item.name.toLocaleLowerCase("uz-Latn-UZ").includes(query) &&
      (!options.status || item.status === options.status),
  );

  if (options.sort === "ranking") return filtered;

  return filtered.sort((a, b) => {
    switch (options.sort) {
      case "name":
        return a.name.localeCompare(b.name, "uz-Latn");
      case "total":
        return b.total - a.total || a.name.localeCompare(b.name, "uz-Latn");
      case "completion":
        return (
          b.completionRate - a.completionRate ||
          a.name.localeCompare(b.name, "uz-Latn")
        );
      case "overdue":
        return b.overdue - a.overdue || a.name.localeCompare(b.name, "uz-Latn");
    }

    return 0;
  });
}

export function getMahallaDistribution(
  rows: MahallaMetrics[],
): MahallaDistribution {
  return rows.reduce<MahallaDistribution>(
    (counts, item) => {
      counts[item.status] += 1;
      return counts;
    },
    { good: 0, warning: 0, danger: 0, empty: 0 },
  );
}
