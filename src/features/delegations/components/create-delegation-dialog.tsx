import { useState, type FormEvent } from "react";

import {
  ArrowDown,
  ShieldCheck,
  LoaderCircle,
  CalendarClock,
} from "lucide-react";

import { OfficeDialog } from "@/shared/components/overlays/office-dialog";
import { OfficeInput } from "@/shared/components/forms/office-input";
import { EmployeePicker } from "@/shared/components/forms/employee-picker";
import { ApiValidationAlert } from "@/shared/components/feedback/api-validation-alert";

import { useDelegationMutations } from "@/controllers/delegations/use-delegations-controller";

import type { ApiSchema } from "@/shared/api/types";

interface Props {
  onClose: () => void;
  onSaved: () => void;
}

type Employee = ApiSchema<"User">;

export function CreateDelegationDialog({
  onClose,
  onSaved,
}: Props) {
  const { create } = useDelegationMutations();

  const [owner, setOwner] = useState<Employee | null>(null);
  const [substitute, setSubstitute] = useState<Employee | null>(null);

  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const busy = create.isPending;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (busy) return;

    setError("");

    if (!owner || !substitute) {
      setError("Ikkala xodimni ham tanlang.");
      return;
    }

    if (owner.id === substitute.id) {
      setError("Xodim o'ziga vakolat bera olmaydi.");
      return;
    }

    if (!start || !end) {
      setError("Vakolat muddatini kiriting.");
      return;
    }

    const from = new Date(start);
    const until = new Date(end);

    if (
      !Number.isFinite(from.getTime()) ||
      !Number.isFinite(until.getTime())
    ) {
      setError("Sana noto'g'ri kiritilgan.");
      return;
    }

    if (until <= from) {
      setError("Tugash vaqti boshlanishdan keyin bo'lishi kerak.");
      return;
    }

    if (until.getTime() <= Date.now()) {
      setError("Tugash muddati o'tib ketgan.");
      return;
    }

    if (!reason.trim()) {
      setError("Vakolat berish sababini kiriting.");
      return;
    }

    if (!confirmed) {
      setError("Vakolat berishni tasdiqlang.");
      return;
    }

    try {
      await create.mutateAsync({
        owner: owner.id,
        substitute: substitute.id,
        start: from.toISOString(),
        end: until.toISOString(),
        reason: reason.trim(),
      });

      onSaved();
    } catch {
      // Server validation errors are displayed below.
    }
  }

  return (
    <OfficeDialog
      wide
      title="Vaqtincha vakolat berish"
      description="Xodimning vakolatlarini belgilangan muddatga boshqa xodimga o'tkazish."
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
            Bekor qilish
          </button>

          <button
            type="submit"
            form="delegation-create"
            disabled={busy || !confirmed}
            className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#176b5f] px-6 text-sm font-semibold text-[#faf9f4] transition hover:bg-[#12564d] disabled:opacity-45"
          >
            {busy ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <ShieldCheck size={18} />
            )}

            Vakolat berish
          </button>
        </>
      }
    >
      <form
        id="delegation-create"
        onSubmit={submit}
        className="space-y-6"
      >
        <div className="rounded-[22px] border bg-[#f1f4ef] p-5">
          <EmployeePicker
            label="Vakolat beruvchi xodim"
            value={owner}
            excludeId={substitute?.id}
            disabled={busy}
            onChange={(employee) => {
              setOwner(employee);
              setConfirmed(false);
            }}
          />

          <div className="my-3 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#d8e1d9]" />

            <div className="flex size-9 items-center justify-center rounded-full bg-[#173e3b] text-[#d4b574]">
              <ArrowDown size={18} />
            </div>

            <div className="h-px flex-1 bg-[#d8e1d9]" />
          </div>

          <EmployeePicker
            label="Vakolatni qabul qiluvchi xodim"
            value={substitute}
            excludeId={owner?.id}
            disabled={busy}
            onChange={(employee) => {
              setSubstitute(employee);
              setConfirmed(false);
            }}
          />
        </div>

        <div>
          <div className="mb-4 flex items-center gap-2 font-semibold text-[#173e3b]">
            <CalendarClock size={19} />
            Vakolat muddati
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <OfficeInput
              label="Boshlanish vaqti"
              type="datetime-local"
              required
              disabled={busy}
              value={start}
              onChange={(event) => {
                setStart(event.target.value);
                setConfirmed(false);
              }}
            />

            <OfficeInput
              label="Tugash vaqti"
              type="datetime-local"
              required
              disabled={busy}
              min={start || undefined}
              value={end}
              onChange={(event) => {
                setEnd(event.target.value);
                setConfirmed(false);
              }}
            />
          </div>
        </div>

        <label className="block text-sm font-medium">
          Vakolat berish sababi

          <textarea
            required
            rows={3}
            disabled={busy}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              setConfirmed(false);
            }}
            placeholder="Masalan, xizmat safari yoki mehnat ta'tili..."
            className="mt-2 w-full resize-y rounded-2xl border bg-card p-4 text-sm outline-none transition focus:border-[#176b5f] focus:ring-4 focus:ring-[#176b5f]/10"
          />
        </label>

        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#e5d5b3] bg-[#f7efdd] p-4 text-sm leading-6 text-[#805f29]">
          <input
            type="checkbox"
            className="mt-1 size-4 shrink-0 accent-[#176b5f]"
            checked={confirmed}
            disabled={busy}
            onChange={(event) =>
              setConfirmed(event.target.checked)
            }
          />

          Tanlangan xodimga ko'rsatilgan muddat davomida
          vaqtinchalik vakolat berilishini tasdiqlayman.
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-2xl bg-[#faeae7] p-4 text-sm text-[#a44b43]"
          >
            {error}
          </p>
        )}

        <ApiValidationAlert error={create.error} />
      </form>
    </OfficeDialog>
  );
}
