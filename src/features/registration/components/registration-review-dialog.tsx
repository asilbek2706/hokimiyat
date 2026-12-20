import { useState } from "react";

import {
  Send,
  Phone,
  CalendarClock,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  Link2,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

import { OfficeDialog } from "@/shared/components/overlays/office-dialog";
import { EmployeePicker } from "@/shared/components/forms/employee-picker";
import { ApiValidationAlert } from "@/shared/components/feedback/api-validation-alert";

import {
  useRegistrationDetail,
  useRegistrationMutations,
} from "@/controllers/registration/use-registration-controller";

import type { ApiSchema } from "@/shared/api/types";

interface Props {
  id: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

type Employee = ApiSchema<"User">;

export function RegistrationReviewDialog({ id, onClose, onSuccess }: Props) {
  const query = useRegistrationDetail(id);

  const { approve, reject } = useRegistrationMutations();

  const [employee, setEmployee] = useState<Employee | null>(null);

  const [decision, setDecision] = useState<"approve" | "reject" | null>(null);

  const [validation, setValidation] = useState("");

  const request = query.data;

  const busy = approve.isPending || reject.isPending;

  async function handleApprove() {
    if (!employee || !request || busy) return;

    if (employee.telegram_id && employee.telegram_id !== request.telegram_id) {
      setValidation("Ushbu xodim boshqa Telegram hisobiga biriktirilgan.");
      return;
    }

    if (decision !== "approve") {
      setDecision("approve");
      setValidation("");
      return;
    }

    try {
      await approve.mutateAsync({
        id,
        employee: employee.id,
      });

      onSuccess("Telegram hisobi xodimga biriktirildi.");
    } catch {
      setDecision(null);
    }
  }

  async function handleReject() {
    if (!request || busy) return;

    if (decision !== "reject") {
      setDecision("reject");
      setValidation("");
      return;
    }

    try {
      await reject.mutateAsync(id);

      onSuccess("Ariza rad etildi.");
    } catch {
      setDecision(null);
    }
  }

  return (
    <OfficeDialog
      wide
      title="Telegram arizasi"
      description="Ariza ma'lumotlarini tekshirish va xodim bilan bog'lash"
      onClose={() => {
        if (!busy) onClose();
      }}
      footer={
        <>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="min-h-12 rounded-2xl border px-5 text-sm font-medium transition hover:bg-muted"
          >
            Yopish
          </button>

          {request?.status === "PENDING" && (
            <>
              <button
                type="button"
                disabled={busy || query.isFetching}
                onClick={() => void handleReject()}
                className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-[#e8c9c5] bg-[#fcf0ed] px-5 text-sm font-semibold text-[#a54c44] transition hover:bg-[#f5deda] disabled:opacity-40"
              >
                {reject.isPending ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <XCircle size={18} />
                )}

                {decision === "reject" ? "Rad etishni tasdiqlash" : "Rad etish"}
              </button>

              <button
                type="button"
                disabled={!employee || busy || query.isFetching}
                onClick={() => void handleApprove()}
                className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#176b5f] px-5 text-sm font-semibold text-[#faf9f4] transition hover:bg-[#12564d] disabled:opacity-40"
              >
                {approve.isPending ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <CheckCircle2 size={18} />
                )}

                {decision === "approve"
                  ? "Biriktirishni tasdiqlash"
                  : "Tasdiqlash"}
              </button>
            </>
          )}
        </>
      }
    >
      {query.isPending ? (
        <div className="flex items-center justify-center gap-3 py-16">
          <LoaderCircle size={23} className="animate-spin text-[#176b5f]" />
          Ariza yuklanmoqda...
        </div>
      ) : query.isError ? (
        <ApiValidationAlert error={query.error} />
      ) : request ? (
        <div className="space-y-5">
          <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#173e3b] to-[#28685d] p-6 text-[#faf9f4]">
            <Send
              size={148}
              strokeWidth={1}
              aria-hidden="true"
              className="pointer-events-none absolute -right-7 -top-8 -rotate-12 text-white/5"
            />

            <div className="relative flex items-center gap-4">
              <div className="flex size-16 shrink-0 items-center justify-center rounded-[20px] border border-white/10 bg-white/10 text-2xl font-semibold text-[#e1c48b]">
                {request.full_name.charAt(0).toUpperCase()}
              </div>

              <div className="min-w-0">
                <h3 className="break-words text-lg font-semibold">
                  {request.full_name}
                </h3>

                <div className="mt-2 flex items-center gap-2 text-sm text-[#c6ddd5]">
                  <Send size={15} />
                  Telegram orqali yuborilgan
                </div>
              </div>
            </div>

            <div className="relative mt-6 grid gap-4 border-t border-white/15 pt-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[#b7d3c9]">Telefon raqami</p>

                <div className="mt-2 flex items-center gap-2 text-sm font-medium">
                  <Phone size={16} className="text-[#d4b574]" />
                  {request.phone}
                </div>
              </div>

              <div>
                <p className="text-xs text-[#b7d3c9]">Telegram ID</p>

                <div className="mt-2 flex items-center gap-2 break-all text-sm font-medium">
                  <Link2 size={16} className="text-[#d4b574]" />
                  {request.telegram_id}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-[#f0f3ee] p-4 text-sm text-[#52665d]">
            <CalendarClock size={19} />
            Ariza yuborilgan vaqt
            <span className="font-semibold text-[#173e3b]">
              {new Date(request.created_at).toLocaleString("uz-UZ", {
                timeZone: "Asia/Tashkent",
              })}
            </span>
          </div>

          {request.status === "PENDING" ? (
            <>
              <EmployeePicker
                label="Tizimdagi xodimni tanlang"
                value={employee}
                disabled={busy}
                onChange={(value) => {
                  setEmployee(value);
                  setDecision(null);
                  setValidation("");
                }}
              />

              {employee?.phone && employee.phone !== request.phone && (
                <div className="flex gap-3 rounded-2xl border border-[#ead8b0] bg-[#f7efdd] p-4 text-sm leading-6 text-[#805f29]">
                  <AlertTriangle size={19} className="shrink-0" />

                  <p>
                    Arizadagi telefon raqami tanlangan xodimning telefon
                    raqamidan farq qiladi. Xodimning shaxsini tekshiring.
                  </p>
                </div>
              )}

              {decision === "approve" && employee && (
                <div className="flex gap-3 rounded-2xl border border-[#c3ddce] bg-[#e5f1e9] p-4 text-sm leading-6 text-[#176b5f]">
                  <ShieldCheck size={20} className="shrink-0" />

                  <p>
                    {request.full_name} nomidan kelgan Telegram hisobini{" "}
                    {employee.full_name} profiliga biriktirishni tasdiqlaysizmi?
                  </p>
                </div>
              )}

              {decision === "reject" && (
                <div className="rounded-2xl bg-[#fae9e6] p-4 text-sm leading-6 text-[#a34f47]">
                  Ariza rad etiladi. Qaroringizni tasdiqlang.
                </div>
              )}
            </>
          ) : (
            <div className="rounded-[20px] border bg-[#f2f4ef] p-5">
              <p className="font-semibold">
                {request.status === "APPROVED"
                  ? "Ariza tasdiqlangan"
                  : "Ariza rad etilgan"}
              </p>

              {request.employee_name && (
                <p className="mt-2 text-sm">
                  Biriktirilgan xodim — {request.employee_name}
                </p>
              )}

              {request.processed_at && (
                <p className="mt-2 text-xs text-muted-foreground">
                  {new Date(request.processed_at).toLocaleString("uz-UZ", {
                    timeZone: "Asia/Tashkent",
                  })}
                </p>
              )}
            </div>
          )}

          {validation && (
            <p
              role="alert"
              className="rounded-2xl bg-[#faeae7] p-4 text-sm text-[#a44b43]"
            >
              {validation}
            </p>
          )}

          <ApiValidationAlert error={approve.error || reject.error} />
        </div>
      ) : null}
    </OfficeDialog>
  );
}
