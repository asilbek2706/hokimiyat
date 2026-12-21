import { useQuery } from "@tanstack/react-query";

import {
  Clock3,
  CircleCheck,
  CircleX,
  CalendarClock,
  LoaderCircle,
} from "lucide-react";

import { extensionsService } from "@/services/extensions/extensions.service";
import { queryKeys } from "@/shared/api/query-keys";

import { ExtensionSheet } from "./extension-sheet";

interface ExtensionHistoryProps {
  taskId: string;
  dueAt: string;
  canRequest: boolean;
}

const statuses = {
  DEPUTY_REVIEW: {
    label: "O‘rinbosar ko‘rib chiqmoqda",
    icon: Clock3,
    style: "bg-[#faf0da] text-[#946c28]",
  },
  FINAL_REVIEW: {
    label: "Yakuniy qaror kutilmoqda",
    icon: CalendarClock,
    style: "bg-[#e6edf8] text-[#46679b]",
  },
  APPROVED: {
    label: "Tasdiqlangan",
    icon: CircleCheck,
    style: "bg-[#e2f0e7] text-[#287454]",
  },
  REJECTED: {
    label: "Rad etilgan",
    icon: CircleX,
    style: "bg-[#f9e7e6] text-[#b44e54]",
  },
} as const;

function formatDate(value: string) {
  return new Date(value).toLocaleString("uz-UZ", {
    timeZone: "Asia/Tashkent",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ExtensionHistory({
  taskId,
  dueAt,
  canRequest,
}: ExtensionHistoryProps) {
  const query = useQuery({
    queryKey: [
      ...queryKeys.extensions.all,
      "mini-app-history",
      taskId,
    ],

    queryFn: async ({ signal }) => {
      const first =
        await extensionsService.tasksExtensionRequestsList(
          taskId,
          { page: 1, page_size: 100 },
          signal,
        );

      const results = [...first.results];

      let next = first.next;
      let page = 1;

      while (next) {
        const response =
          await extensionsService.tasksExtensionRequestsList(
            taskId,
            { page: ++page, page_size: 100 },
            signal,
          );

        results.push(...response.results);
        next = response.next;
      }

      return results.sort(
        (a, b) =>
          Date.parse(b.created_at) - Date.parse(a.created_at),
      );
    },

    staleTime: 15000,
    retry: 1,
  });

  if (query.isLoading) {
    return (
      <div
        role="status"
        className="flex items-center justify-center gap-2 py-5 text-sm text-[#72847c]"
      >
        <LoaderCircle size={18} className="animate-spin" />
        So‘rovlar tekshirilmoqda...
      </div>
    );
  }

  if (query.isError) {
    return (
      <div className="rounded-2xl border border-[#e5dfcf] bg-[#faf6ed] p-4 text-center">
        <p className="text-sm text-[#88672e]">
          Muddat so‘rovlarini tekshirib bo‘lmadi.
        </p>

        <button
          type="button"
          onClick={() => void query.refetch()}
          className="mt-3 text-sm font-semibold text-[#176b5f]"
        >
          Qayta urinish
        </button>
      </div>
    );
  }

  const requests = query.data ?? [];

  const pending = requests.some(
    (item) =>
      item.status === "DEPUTY_REVIEW" ||
      item.status === "FINAL_REVIEW",
  );

  if (!requests.length && !canRequest) return null;

  return (
    <div className="space-y-4">
      {requests.length > 0 && (
        <section className="rounded-[24px] border border-[#e1e8e2] bg-[#fdfefa] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-[#173e3b]">
              Muddat so‘rovlari
            </h2>

            <span className="rounded-full bg-[#e5eee8] px-3 py-1 text-xs font-medium text-[#176b5f]">
              {requests.length} ta
            </span>
          </div>

          <div className="space-y-3">
            {requests.map((item) => {
              const config = statuses[item.status];
              const Icon = config.icon;

              return (
                <article
                  key={item.id}
                  className="rounded-[18px] border border-[#e0e8e1] bg-[#f7f9f5] p-4"
                >
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${config.style}`}
                  >
                    <Icon size={15} />
                    {config.label}
                  </span>

                  <p className="mt-4 text-xs text-[#72847c]">
                    So‘ralgan muddat
                  </p>

                  <p className="mt-1 text-sm font-semibold">
                    {formatDate(item.requested_due_at)}
                  </p>

                  <p className="mt-3 break-words text-sm leading-6 text-[#526b60]">
                    {item.reason}
                  </p>

                  {item.decision_reason && (
                    <div className="mt-3 rounded-xl bg-[#edf1ec] p-3">
                      <p className="text-xs font-semibold">
                        Qaror sababi
                      </p>

                      <p className="mt-1 break-words text-sm leading-5">
                        {item.decision_reason}
                      </p>
                    </div>
                  )}

                  <p className="mt-3 text-xs text-[#829289]">
                    {formatDate(item.created_at)}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {canRequest && pending && (
        <div className="flex items-center gap-3 rounded-2xl bg-[#faf1df] p-4 text-sm leading-5 text-[#88672e]">
          <Clock3 size={21} className="shrink-0" />

          Avvalgi so‘rovingiz ko‘rib chiqilmoqda.
        </div>
      )}

      {canRequest && !pending && (
        <ExtensionSheet taskId={taskId} dueAt={dueAt} />
      )}
    </div>
  );
}
