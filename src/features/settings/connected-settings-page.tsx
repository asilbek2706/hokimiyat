import { RolesPanel } from "./components/roles-panel";
import {
  ShieldCheck as RolesIcon,
  SlidersHorizontal as GeneralSettingsIcon,
} from "lucide-react";

import { useState, type FormEvent } from "react";

import {
  CalendarDays,
  Bell,
  FileCog,
  Save,
  Plus,
  X,
  LoaderCircle,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";

import { useSettingsController } from "@/controllers/settings/use-settings-controller";
import { OfficeInput } from "@/shared/components/forms/office-input";
import { OfficeSwitch } from "@/shared/components/forms/office-switch";
import { ApiValidationAlert } from "@/shared/components/feedback/api-validation-alert";
import { PageSkeleton } from "@/shared/components/feedback/page-skeleton";
import { ApiErrorState } from "@/shared/components/feedback/api-error-state";

import type { ApiSchema } from "@/shared/api/types";
import { cn } from "@/shared/lib/utils";

type Settings = ApiSchema<"PlatformSettings">;
type Payload = ApiSchema<"PatchedPlatformSettingsRequest">;

const weekdays = [
  "Dushanba",
  "Seshanba",
  "Chorshanba",
  "Payshanba",
  "Juma",
  "Shanba",
  "Yakshanba",
];

interface FormProps {
  settings: Settings;
  onSave: (payload: Payload) => Promise<unknown>;
  saving: boolean;
  error: unknown;
}

function SettingsForm({ settings, onSave, saving, error }: FormProps) {
  const [draft, setDraft] = useState<Payload>({});
  const [holiday, setHoliday] = useState("");
  const [validation, setValidation] = useState("");
  const [success, setSuccess] = useState(false);

  const values = {
    ...settings,
    ...draft,
  };

  const holidays = values.holidays ?? [];
  const workingDays = values.working_days ?? [];

  const changed = Object.keys(draft).length > 0;

  function change<K extends keyof Payload>(key: K, value: Payload[K]) {
    setDraft((current) => {
      const next = { ...current };

      if (JSON.stringify(settings[key]) === JSON.stringify(value)) {
        delete next[key];
      } else {
        next[key] = value;
      }

      return next;
    });

    setSuccess(false);
    setValidation("");
  }

  function toggleDay(day: number) {
    const next = workingDays.includes(day)
      ? workingDays.filter((item) => item !== day)
      : [...workingDays, day];

    change(
      "working_days",
      next.sort((a, b) => a - b),
    );
  }

  function addHoliday() {
    if (!holiday) return;

    if (holidays.includes(holiday)) {
      setValidation("Ushbu sana oldin qo'shilgan.");
      return;
    }

    change("holidays", [...holidays, holiday].sort());
    setHoliday("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!changed || saving) return;

    if (!workingDays.length) {
      setValidation("Kamida bitta ish kunini tanlang.");
      return;
    }

    if (
      values.file_limit_mb !== undefined &&
      (!Number.isInteger(values.file_limit_mb) ||
        values.file_limit_mb < 1 ||
        values.file_limit_mb > 100)
    ) {
      setValidation("Fayl hajmi 1 dan 100 MB gacha bo'lishi kerak.");
      return;
    }

    try {
      await onSave(draft);

      setDraft({});
      setValidation("");
      setSuccess(true);
    } catch {
      setSuccess(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 lg:space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 lg:gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#173e3b] lg:text-2xl">
            Tizim sozlamalari
          </h1>

          <p className="mt-1 hidden text-sm text-muted-foreground lg:block">Ish kalendari, hujjatlar va bildirishnomalar</p>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 lg:flex lg:w-auto lg:flex-wrap lg:gap-3">
          <button
            type="button"
            disabled={!changed || saving}
            onClick={() => {
              setDraft({});
              setValidation("");
              setSuccess(false);
              setHoliday("");
            }}
            className="inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-xl border bg-card px-2 text-[13px] transition hover:bg-muted disabled:opacity-40 lg:min-h-12 lg:px-4 lg:text-sm"
          >
            <RotateCcw size={17} />
            Bekor qilish
          </button>

          <button
            type="submit"
            disabled={!changed || saving}
            className="inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-xl bg-[#176b5f] px-2 text-[13px] font-semibold text-[#faf9f4] transition hover:bg-[#12564d] disabled:opacity-40 lg:min-h-12 lg:px-5 lg:text-sm"
          >
            {saving ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {saving ? "Saqlanmoqda..." : "Saqlash"}
          </button>
        </div>
      </div>

      {success && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-2xl border border-[#c8dfd3] bg-[#e3f1e8] p-4 text-sm text-[#176b5f]"
        >
          <CheckCircle2 size={19} />
          Sozlamalar muvaffaqiyatli saqlandi.
        </div>
      )}

      {validation && (
        <div
          role="alert"
          className="rounded-2xl bg-[#fae9e7] p-4 text-sm text-[#a44b43]"
        >
          {validation}
        </div>
      )}

      <ApiValidationAlert error={error} />

      <fieldset
        disabled={saving}
        className="grid min-w-0 items-start gap-3 lg:gap-5 xl:grid-cols-[1.3fr_1fr]"
      >
        <section className="min-w-0 overflow-hidden rounded-[18px] border bg-card lg:rounded-[24px]">
          <div className="flex items-center gap-3 border-b p-3.5 lg:gap-4 lg:p-6">
            <div className="rounded-2xl bg-[#173e3b] p-3 text-[#d4b574]">
              <CalendarDays size={24} />
            </div>

            <div>
              <h2 className="text-base font-semibold lg:text-lg">Ish kalendari</h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Haftada {workingDays.length} kun ishlanadi
              </p>
            </div>
          </div>

          <div className="space-y-4 p-3.5 lg:space-y-6 lg:p-6">
            <div>
              <h3 className="mb-3 text-sm font-medium">Ish kunlari</h3>

              <div className="grid grid-cols-4 gap-1.5 min-[400px]:grid-cols-7 lg:gap-2">
                {weekdays.map((name, index) => {
                  const day = index + 1;
                  const active = workingDays.includes(day);

                  return (
                    <button
                      key={day}
                      type="button"
                      aria-label={name}
                      aria-pressed={active}
                      onClick={() => toggleDay(day)}
                      className={cn(
                        "flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border text-xs font-semibold transition-all duration-200 lg:min-h-20 lg:gap-2 lg:rounded-2xl lg:text-sm",
                        active
                          ? "border-[#176b5f] bg-[#176b5f] text-[#faf9f4]"
                          : "border-[#e0dfd8] bg-[#f3f4ef] text-[#75817b] hover:border-[#b9cfc5]",
                      )}
                    >
                      {name.slice(0, 2)}

                      <span
                        className={cn(
                          "size-1.5 rounded-full",
                          active ? "bg-[#e1bf7f]" : "bg-[#ced3cf]",
                        )}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t pt-3 lg:pt-5">
              <div className="mb-3 flex items-center justify-between gap-2 lg:mb-4">
                <h3 className="font-semibold">Bayram va dam olish kunlari</h3>

                <span className="rounded-full bg-[#f4ead4] px-3 py-1 text-xs font-semibold text-[#89682a]">
                  {holidays.length} ta
                </span>
              </div>

              <div className="grid min-w-0 grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-end sm:gap-3">
                <div className="min-w-0 flex-1">
                  <OfficeInput
                    label="Sana"
                    type="date"
                    value={holiday}
                    onChange={(event) => setHoliday(event.target.value)}
                  />
                </div>

                <button
                  type="button"
                  disabled={!holiday}
                  onClick={addHoliday}
                  className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#e3eee9] px-4 text-sm font-semibold text-[#176b5f] transition hover:bg-[#d2e5dc] disabled:opacity-40"
                >
                  <Plus size={18} />
                  Qo'shish
                </button>
              </div>

              <div className="mt-5 space-y-2">
                {holidays.length === 0 && (
                  <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                    Qo'shimcha dam olish kunlari mavjud emas.
                  </div>
                )}

                {holidays.map((date) => (
                  <div
                    key={date}
                    className="flex items-center justify-between rounded-2xl bg-[#f1f3ee] px-4 py-2"
                  >
                    <span className="text-sm font-medium">
                      {date.split("-").reverse().join(".")}
                    </span>

                    <button
                      type="button"
                      aria-label={`${date} sanasini olib tashlash`}
                      onClick={() =>
                        change(
                          "holidays",
                          holidays.filter((item) => item !== date),
                        )
                      }
                      className="flex size-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-[#f7e4e1] hover:text-red-700"
                    >
                      <X size={17} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="min-w-0 space-y-3 lg:space-y-5">
          <section className="min-w-0 rounded-[18px] border bg-card p-3.5 lg:rounded-[24px] lg:p-6">
            <div className="mb-3 flex items-center gap-3 lg:mb-5">
              <div className="rounded-2xl bg-[#f4ead4] p-3 text-[#89682a]">
                <FileCog size={22} />
              </div>

              <h2 className="text-base font-semibold lg:text-lg">Hujjatlar</h2>
            </div>

            <OfficeInput
              label="Maksimal fayl hajmi (MB)"
              type="number"
              min={1}
              max={100}
              step={1}
              required
              value={values.file_limit_mb ?? ""}
              onChange={(event) =>
                change("file_limit_mb", Number(event.target.value))
              }
            />

            <p className="mt-3 text-xs text-muted-foreground">
              Ruxsat etilgan hajm 1–100 MB.
            </p>
          </section>

          <section className="min-w-0 space-y-3 rounded-[18px] border bg-card p-3.5 lg:space-y-5 lg:rounded-[24px] lg:p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-[#e3eee9] p-3 text-[#176b5f]">
                <Bell size={22} />
              </div>

              <h2 className="text-base font-semibold lg:text-lg">Bildirishnomalar</h2>
            </div>

            <OfficeSwitch
              label="Eslatmalar"
              description="Topshiriqlar bo'yicha eslatmalar"
              checked={Boolean(values.reminder_enabled)}
              disabled={saving}
              onChange={(value) => change("reminder_enabled", value)}
            />

            {values.reminder_enabled && (
              <OfficeInput
                label="Eslatma vaqti"
                type="time"
                required
                value={values.reminder_time?.slice(0, 5) ?? ""}
                onChange={(event) =>
                  change("reminder_time", event.target.value)
                }
              />
            )}

            <OfficeSwitch
              label="Ertalabki hisobot"
              description="Kunlik hisobotni yuborish"
              checked={Boolean(values.morning_report)}
              disabled={saving}
              onChange={(value) => change("morning_report", value)}
            />

            {values.morning_report && (
              <OfficeInput
                label="Hisobot vaqti"
                type="time"
                required
                value={values.report_time?.slice(0, 5) ?? ""}
                onChange={(event) => change("report_time", event.target.value)}
              />
            )}
          </section>

          <p className="px-2 text-xs text-muted-foreground">
            Oxirgi yangilanish —{" "}
            {new Date(settings.updated_at).toLocaleString("uz-UZ")}
          </p>
        </div>
      </fieldset>
    </form>
  );
}

function GeneralSettingsPanel() {
  const { settings, updateSettings, replaceSettings } = useSettingsController();

  if (settings.isPending) {
    return <PageSkeleton />;
  }

  if (settings.isError) {
    return (
      <ApiErrorState
        message="Tizim sozlamalarini yuklab bo'lmadi."
        onRetry={() => void settings.refetch()}
      />
    );
  }

  return (
    <SettingsForm
      settings={settings.data}
      onSave={(payload) => {
        const values = { ...settings.data, ...payload };

        if (Object.keys(payload).length === 7) {
          return replaceSettings.mutateAsync({
            working_days: values.working_days,
            holidays: values.holidays,
            file_limit_mb: values.file_limit_mb,
            reminder_enabled: values.reminder_enabled,
            morning_report: values.morning_report,
            reminder_time: values.reminder_time,
            report_time: values.report_time,
          });
        }

        return updateSettings.mutateAsync(payload);
      }}
      saving={updateSettings.isPending || replaceSettings.isPending}
      error={updateSettings.error || replaceSettings.error}
    />
  );
}


export function ConnectedSettingsPage() {
  const [activeTab, setActiveTab] =
    useState<"general" | "roles">("general");

  return (
    <div className="min-w-0 space-y-3 lg:space-y-5">
      <div className="grid w-full min-w-0 grid-cols-2 gap-1 rounded-[18px] border bg-card p-1 lg:inline-flex lg:w-auto lg:max-w-full lg:p-1.5">
        <button
          type="button"
          aria-pressed={activeTab === "general"}
          onClick={() => setActiveTab("general")}
          className={`inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-[13px] px-2 text-xs font-medium transition sm:px-5 sm:text-sm ${
            activeTab === "general"
              ? "bg-[#176b5f] text-white shadow-sm"
              : "text-[#52716a] hover:bg-[#edf3ef]"
          }`}
        >
          <GeneralSettingsIcon size={18} className="shrink-0" />
          Umumiy sozlamalar
        </button>

        <button
          type="button"
          aria-pressed={activeTab === "roles"}
          onClick={() => setActiveTab("roles")}
          className={`inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-[13px] px-2 text-xs font-medium transition sm:px-5 sm:text-sm ${
            activeTab === "roles"
              ? "bg-[#176b5f] text-white shadow-sm"
              : "text-[#52716a] hover:bg-[#edf3ef]"
          }`}
        >
          <RolesIcon size={18} className="shrink-0" />
          Rollar va ruxsatlar
        </button>
      </div>

      <div hidden={activeTab !== "general"}>
        <GeneralSettingsPanel />
      </div>

      {activeTab === "roles" && <RolesPanel />}
    </div>
  );
}