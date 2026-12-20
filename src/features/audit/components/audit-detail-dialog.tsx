import { ArrowRight, LoaderCircle, ShieldCheck } from "lucide-react";

import { OfficeDialog } from "@/shared/components/overlays/office-dialog";
import { ApiValidationAlert } from "@/shared/components/feedback/api-validation-alert";

import { useAuditDetailController } from "@/controllers/audit/use-audit-controller";
import { auditCategories, formatAuditDate } from "../audit.constants";

import { cn } from "@/shared/lib/utils";

interface Props {
  id: string;
  onClose: () => void;
}

export function AuditDetailDialog({ id, onClose }: Props) {
  const query = useAuditDetailController(id);

  const item = query.data;
  const category = item ? auditCategories[item.category] : undefined;

  const Icon = category?.icon ?? ShieldCheck;

  return (
    <OfficeDialog
      title="Harakat tafsilotlari"
      description="Tizimda qayd etilgan amal haqida ma'lumot"
      onClose={onClose}
      footer={
        <button
          type="button"
          onClick={onClose}
          className="min-h-12 rounded-2xl bg-[#176b5f] px-6 text-sm font-semibold text-[#faf9f4] transition hover:bg-[#12564d]"
        >
          Yopish
        </button>
      }
    >
      {query.isPending ? (
        <div className="flex items-center justify-center gap-3 py-14">
          <LoaderCircle size={22} className="animate-spin text-[#176b5f]" />
          Yuklanmoqda...
        </div>
      ) : query.isError ? (
        <ApiValidationAlert error={query.error} />
      ) : item ? (
        <div className="space-y-5">
          <div className="flex items-center gap-4 rounded-[20px] border bg-[#f2f4ef] p-5">
            <div
              className={cn(
                "flex size-14 shrink-0 items-center justify-center rounded-2xl",
                category?.color,
              )}
            >
              <Icon size={25} />
            </div>

            <div>
              <p className="text-xs text-muted-foreground">
                {category?.label ?? item.category}
              </p>

              <h3 className="mt-1 break-words font-semibold text-[#173e3b]">
                {item.action}
              </h3>
            </div>
          </div>

          <dl className="divide-y">
            {[
              ["Foydalanuvchi", item.actor_name || "Tizim"],
              ["Kanal", item.channel],
              ["Vaqt", formatAuditDate(item.occurred_at)],
              ["Topshiriq", item.task_number],
              ["Obyekt raqami", item.reference],
            ].map(([label, value]) =>
              value ? (
                <div
                  key={label}
                  className="flex flex-wrap items-start justify-between gap-3 py-3"
                >
                  <dt className="text-sm text-muted-foreground">{label}</dt>

                  <dd className="max-w-full break-all text-right text-sm font-medium text-[#173e3b]">
                    {value}
                  </dd>
                </div>
              ) : null,
            )}
          </dl>

          {(item.from_status || item.to_status) && (
            <div className="rounded-[18px] bg-[#edf2ed] p-4">
              <p className="mb-3 text-xs text-muted-foreground">
                Holat o'zgarishi
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-xl border bg-card px-3 py-2 text-xs font-medium">
                  {item.from_status || "—"}
                </span>

                <ArrowRight size={17} className="text-[#176b5f]" />

                <span className="rounded-xl bg-[#d8e9df] px-3 py-2 text-xs font-semibold text-[#176b5f]">
                  {item.to_status || "—"}
                </span>
              </div>
            </div>
          )}

          {item.description && (
            <div>
              <p className="mb-2 text-sm font-medium">Izoh</p>

              <p className="whitespace-pre-wrap break-words rounded-2xl bg-[#f2f4ef] p-4 text-sm leading-6">
                {item.description}
              </p>
            </div>
          )}

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck size={16} />
            Ushbu yozuv faqat ko'rish uchun.
          </div>
        </div>
      ) : null}
    </OfficeDialog>
  );
}
