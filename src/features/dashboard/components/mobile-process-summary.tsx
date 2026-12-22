import {
  ChevronDown,
  ListChecks,
  CircleCheck,
} from "lucide-react";

import type { DashboardModel } from "@/services/dashboard/dashboard.mapper";

interface Props {
  dashboard: DashboardModel;
}

export function MobileProcessSummary({
  dashboard,
}: Props) {
  const items = [
    {
      label: "O‘rinbosar imzosida",
      value: dashboard.deputyReview,
      color: "#a67a32",
    },
    {
      label: "Yakuniy imzoda",
      value: dashboard.finalReview,
      color: "#8465b1",
    },
    {
      label: "Hokim topshiriqlari",
      value: dashboard.mayorTasks,
      color: "#4775b8",
    },
    {
      label: "Muddati uzaytirilgan",
      value: dashboard.extended,
      color: "#b18533",
    },
    {
      label: "Qaytarilgan",
      value: dashboard.returned,
      color: "#c36f47",
    },
    {
      label: "Bekor qilingan",
      value: dashboard.cancelled,
      color: "#87958e",
    },
    {
      label: "Muddat so‘rovlari",
      value: dashboard.pendingExtensions,
      color: "#b54d54",
    },
    {
      label: "Saralanmagan hujjatlar",
      value: dashboard.unclassifiedDocuments,
      color: "#347e71",
    },
  ].filter((item) => item.value > 0);

  return (
    <details className="group overflow-hidden rounded-[20px] border border-[#e0e7e1] bg-card">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 transition-colors active:bg-[#eaf1eb] [&::-webkit-details-marker]:hidden">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#e6efe8] text-[#176b5f]">
          <ListChecks size={19} />
        </div>

        <span className="flex-1 text-sm font-semibold text-[#173e3b]">
          Jarayonlar holati
        </span>

        <ChevronDown
          size={18}
          className="text-[#81958b] transition-transform duration-300 group-open:rotate-180"
        />
      </summary>

      <div className="px-4 pb-3">
        {!items.length ? (
          <div className="flex items-center gap-2 border-t border-[#e6ece7] py-4 text-sm text-[#72847c]">
            <CircleCheck size={18} />
            Ko‘rsatkichlarning barchasi nolga teng
          </div>
        ) : (
          <div className="divide-y divide-[#e7ece7] border-t border-[#e7ece7]">
            {items.map((item) => (
              <div
                key={item.label}
                className="flex min-h-11 items-center justify-between gap-3 py-2"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />

                  <span className="text-[13px] text-[#526b60]">
                    {item.label}
                  </span>
                </div>

                <span className="min-w-8 rounded-lg bg-[#edf2ed] px-2 py-1 text-center text-[13px] font-semibold tabular-nums text-[#173e3b]">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </details>
  );
}
