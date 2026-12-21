import { OfficeCombobox } from "@/shared/components/forms/office-combobox";
import { createOrganizationSchema } from "../schemas/organization.schema";
import { FieldError } from "@/shared/components/forms/field-error";

import { useEffect, useState, type FormEvent } from "react";

import { Save, LoaderCircle, AlertTriangle, Trash2 } from "lucide-react";

import { OfficeDialog } from "@/shared/components/overlays/office-dialog";
import { OfficeInput } from "@/shared/components/forms/office-input";
import { OfficeSelect } from "@/shared/components/forms/office-select";
import { OfficeSwitch } from "@/shared/components/forms/office-switch";
import { ApiValidationAlert } from "@/shared/components/feedback/api-validation-alert";

import {
  useOrganizationSave,
  useOrganizationDetail,
  useOrganizationActions,
  useOrganizationStaff,
} from "@/controllers/organization/use-organization-controller";

import {
  useDirectionsOptions,
  useMahallasOptions,
} from "@/controllers/administration/use-directory-options";

import type {
  OrganizationModule,
  OrganizationRecord,
  OrganizationForm,
  GroupStatus,
} from "../types/organization.types";

interface Props {
  module: OrganizationModule;
  record?: OrganizationRecord;
  onClose: () => void;
  onSaved: (message: string) => void;
}

const configuration = {
  directions: {
    title: "Yo'nalish",
    description: "Faoliyat yo'nalishi va mas'ul o'rinbosar",
    placeholder: "Masalan, Moliya va iqtisodiyot",
  },

  mahallas: {
    title: "Mahalla",
    description: "Mahalla ma'lumotlari va mas'ul xodim",
    placeholder: "Masalan, Navbahor",
  },

  groups: {
    title: "Telegram guruhi",
    description: "Telegram guruhi va tashkiliy biriktirish",
    placeholder: "Masalan, Navbahor ijro nazorati",
  },
};

const selectClass =
  "mt-2 min-h-12 w-full rounded-2xl border bg-card px-4 text-sm";

function OrganizationEditor({ module, record, onClose, onSaved }: Props) {
  const config = configuration[module];

  const isGroup = module === "groups";
  const isMahalla = module === "mahallas";
  const isDirection = module === "directions";

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [submitted, setSubmitted] = useState(false);

  type ValidationField = "name" | "code" | "telegram_id" | "confirmed";

  const [touched, setTouched] = useState<
    Partial<Record<ValidationField, boolean>>
  >({});
  const [confirmed, setConfirmed] = useState(false);

  const [form, setForm] = useState<OrganizationForm>({
    name: record?.name ?? "",
    code: record?.code ?? "",
    deputy: record?.deputy ?? "",
    manager: record?.manager ?? "",
    active: record?.active ?? true,
    telegram_id: record?.telegram_id ?? "",
    direction: record?.direction ?? "",
    mahalla: record?.mahalla ?? "",
    status: record?.status ?? "PENDING",
  });

  const [selectedPerson, setSelectedPerson] = useState({
    id: record?.deputy || record?.manager || "",
    name: record?.deputy_name || record?.manager_name || "",
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => window.clearTimeout(timer);
  }, [search]);

  const staff = useOrganizationStaff(module, debouncedSearch);

  const directions = useDirectionsOptions(isGroup);
  const mahallas = useMahallasOptions(isGroup);

  const save = useOrganizationSave(module);

  const { remove, changeStatus } = useOrganizationActions(module);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const busy = save.isPending || remove.isPending || changeStatus.isPending;

  async function deleteRecord() {
    if (!record || !confirmDelete || busy) return;

    try {
      await remove.mutateAsync(record.id);
      onSaved(`${config.title} o'chirildi.`);
    } catch {
      // Server error is displayed below.
    }
  }

  async function toggleStatus() {
    if (!record || busy || isDirection) return;

    const active = isMahalla ? !record.active : record.status !== "ACTIVE";

    try {
      await changeStatus.mutateAsync({
        id: record.id,
        active,
      });

      onSaved(`${config.title} holati yangilandi.`);
    } catch {
      // Server error is displayed below.
    }
  }

  const managerChanged =
    isMahalla && Boolean(form.manager) && form.manager !== record?.manager;

  const schema = createOrganizationSchema(module, managerChanged);

  const result = schema.safeParse({
    name: form.name,
    code: form.code,
    telegram_id: form.telegram_id,
    confirmed,
  });

  const errors: Partial<Record<ValidationField, string>> = {};

  if (!result.success) {
    for (const issue of result.error.issues) {
      const key = issue.path[0] as ValidationField;

      if (!errors[key]) {
        errors[key] = issue.message;
      }
    }
  }

  function fieldError(key: ValidationField) {
    return submitted || touched[key] ? errors[key] : undefined;
  }

  function touch(key: ValidationField) {
    setTouched((previous) => ({
      ...previous,
      [key]: true,
    }));
  }

  const staffOptions = [...(staff.data ?? [])];

  if (
    selectedPerson.id &&
    !staffOptions.some((item) => item.id === selectedPerson.id)
  ) {
    staffOptions.unshift({
      id: selectedPerson.id,
      name: selectedPerson.name || "Biriktirilgan xodim",
    });
  }

  function change<K extends keyof OrganizationForm>(
    key: K,
    value: OrganizationForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (busy) return;

    setSubmitted(true);

    if (!result.success) {
      const first = result.error.issues[0]?.path[0];

      if (typeof first === "string") {
        requestAnimationFrame(() => {
          const wrapper = document.getElementById(
            `organization-field-${first}`,
          );

          wrapper?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });

          wrapper?.querySelector("input")?.focus({
            preventScroll: true,
          });
        });
      }

      return;
    }

    try {
      await save.mutateAsync({
        id: record?.id,
        partial: Boolean(record) && isDirection,
        form: {
          ...form,
          name: form.name.trim(),
          code: form.code.trim(),
          telegram_id: form.telegram_id.trim(),
        },
      });

      onSaved(
        record ? `${config.title} yangilandi.` : `${config.title} yaratildi.`,
      );
    } catch {
      // Server xatolari ApiValidationAlert orqali chiqadi.
    }
  }

  if (confirmDelete && record) {
    const entityName = isDirection
      ? "Yo'nalish"
      : isMahalla
        ? "Mahalla"
        : "Telegram guruhi";

    function cancelDelete() {
      if (busy) return;
      remove.reset();
      setConfirmDelete(false);
    }

    return (
      <OfficeDialog
        key="delete-confirmation"
        title={`${entityName}ni o'chirish`}
        onClose={cancelDelete}
        footer={
          <div className="flex w-full items-center justify-end gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={cancelDelete}
              className="min-h-11 rounded-2xl border border-[#dce3de] bg-card px-5 text-sm font-medium text-[#304943] transition hover:bg-[#edf2ee] disabled:opacity-50"
            >
              Bekor qilish
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => void deleteRecord()}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-[#b84242] px-5 text-sm font-semibold text-white transition hover:bg-[#a33737] disabled:opacity-50"
            >
              {remove.isPending ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Trash2 size={18} />
              )}

              {remove.isPending ? "O'chirilmoqda..." : "O'chirish"}
            </button>
          </div>
        }
      >
        <div className="space-y-5">
          <div className="flex items-center gap-4 rounded-[20px] border border-[#e1e7e2] bg-[#f1f4ef] p-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#e1eae5] text-[#176b5f]">
              <Trash2 size={23} strokeWidth={1.7} />
            </div>

            <div className="min-w-0">
              <p className="break-words text-base font-semibold text-[#173e3b]">
                {record.name}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">{entityName}</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-[15px] font-medium text-[#243e36]">
              Ushbu yozuvni o'chirmoqchimisiz?
            </p>

            <p className="text-sm leading-6 text-muted-foreground">
              O'chirilgan ma'lumotni qayta tiklab bo'lmaydi.
            </p>
          </div>

          <ApiValidationAlert error={remove.error} />
        </div>
      </OfficeDialog>
    );
  }

  return (
    <OfficeDialog
      title={
        record
          ? `${config.title}ni tahrirlash`
          : `Yangi ${config.title.toLowerCase()}`
      }
      description={config.description}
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
            form="organization-form"
            disabled={
              busy ||
              (isGroup &&
                (directions.isPending ||
                  mahallas.isPending ||
                  directions.isError ||
                  mahallas.isError))
            }
            className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#176b5f] px-6 text-sm font-semibold text-[#faf9f4] transition hover:bg-[#12564d] disabled:opacity-50"
          >
            {busy ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {busy ? "Saqlanmoqda..." : "Saqlash"}
          </button>
        </>
      }
    >
      <form
        id="organization-form"
        noValidate
        onSubmit={submit}
        className="space-y-4"
      >
        <div
          className={
            isDirection
              ? "grid grid-cols-1 items-start gap-4 sm:grid-cols-[1.4fr_1fr]"
              : "grid grid-cols-1"
          }
        >
          <div
            id="organization-field-name"
            onBlur={() => touch("name")}
            className={
              fieldError("name")
                ? "[&_input]:border-[#d97777]! [&_input]:bg-[#fff8f7]! [&_input]:ring-[#c64c4c]/10!"
                : undefined
            }
          >
            <OfficeInput
              label="Nomi"
              required
              maxLength={255}
              disabled={busy}
              placeholder={config.placeholder}
              value={form.name}
              aria-invalid={Boolean(fieldError("name"))}
              aria-describedby={
                fieldError("name") ? "organization-error-name" : undefined
              }
              onChange={(event) => change("name", event.target.value)}
            />

            <FieldError
              id="organization-error-name"
              message={fieldError("name")}
            />
          </div>

          {isDirection && (
            <div
              id="organization-field-code"
              onBlur={() => touch("code")}
              className={
                fieldError("code")
                  ? "[&_input]:border-[#d97777]! [&_input]:bg-[#fff8f7]! [&_input]:ring-[#c64c4c]/10!"
                  : undefined
              }
            >
              <OfficeInput
                label="Yo'nalish kodi"
                placeholder="Masalan, FINANCE"
                required
                maxLength={50}
                disabled={busy}
                value={form.code}
                aria-invalid={Boolean(fieldError("code"))}
                aria-describedby={
                  fieldError("code") ? "organization-error-code" : undefined
                }
                onChange={(event) => change("code", event.target.value)}
              />

              <FieldError
                id="organization-error-code"
                message={fieldError("code")}
              />
            </div>
          )}
        </div>

        {!isGroup && (
          <div className="space-y-3 rounded-[18px] border border-[#dce5df] bg-[#f2f5f1] p-4">
            {isMahalla ? (
              <OfficeCombobox
                label="Mahalla mas'ul xodimi"
                placeholder="Xodimni tanlang"
                value={form.manager}
                selectedLabel={selectedPerson.name}
                options={staffOptions}
                search={search}
                loading={staff.isFetching || search.trim() !== debouncedSearch}
                error={staff.isError}
                disabled={busy}
                onSearchChange={setSearch}
                onChange={(option) => {
                  change("manager", option.id);

                  setSelectedPerson({
                    id: option.id,
                    name: option.id ? option.name : "",
                  });

                  setConfirmed(false);
                }}
              />
            ) : (
              <>
                <OfficeInput
                  label="Mas'ul xodimni qidirish"
                  type="search"
                  autoComplete="off"
                  placeholder="Ism yoki familiya..."
                  value={search}
                  disabled={busy}
                  onChange={(event) => setSearch(event.target.value)}
                />

                <label className="block text-sm font-medium">
                  {isDirection
                    ? "Mas'ul hokim o'rinbosari"
                    : "Mahalla mas'ul xodimi"}

                  <OfficeSelect
                    className={selectClass}
                    value={isDirection ? form.deputy : form.manager}
                    disabled={busy || staff.isFetching}
                    onChange={(event) => {
                      const id = event.target.value;

                      change(isDirection ? "deputy" : "manager", id);

                      setSelectedPerson({
                        id,
                        name:
                          staffOptions.find((item) => item.id === id)?.name ??
                          "",
                      });

                      setConfirmed(false);
                    }}
                  >
                    <option value="">
                      {staff.isFetching ? "Yuklanmoqda..." : "Biriktirilmagan"}
                    </option>

                    {staffOptions.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </OfficeSelect>
                </label>
              </>
            )}

            <ApiValidationAlert error={staff.error} />

            {managerChanged && (
              <div className="space-y-3 rounded-2xl border border-[#e5d6b4] bg-[#f7efdd] p-4 text-sm text-[#805f29]">
                <div className="flex items-start gap-2">
                  <AlertTriangle size={18} className="mt-0.5 shrink-0" />

                  <p>
                    Xodim boshqa mahallaga mas'ul bo'lsa, avvalgi biriktirish
                    bekor qilinadi.
                  </p>
                </div>

                <label
                  id="organization-field-confirmed"
                  className="flex cursor-pointer items-center gap-3 font-medium"
                >
                  <input
                    type="checkbox"
                    className="size-4 accent-[#176b5f]"
                    checked={confirmed}
                    aria-invalid={Boolean(fieldError("confirmed"))}
                    aria-describedby="organization-error-confirmed"
                    onChange={(event) => setConfirmed(event.target.checked)}
                  />
                  Biriktirishni tasdiqlayman
                </label>

                <FieldError
                  id="organization-error-confirmed"
                  message={fieldError("confirmed")}
                />
              </div>
            )}
          </div>
        )}

        {isMahalla && (
          <OfficeSwitch
            label="Mahalla faolligi"
            description="Mahallaning tizimdagi faol holati"
            checked={form.active}
            disabled={busy}
            onChange={(value) => change("active", value)}
          />
        )}

        {isGroup && (
          <>
            <div
              id="organization-field-telegram_id"
              onBlur={() => touch("telegram_id")}
              className={
                fieldError("telegram_id")
                  ? "[&_input]:border-[#d97777]! [&_input]:bg-[#fff8f7]! [&_input]:ring-[#c64c4c]/10!"
                  : undefined
              }
            >
              <OfficeInput
                label="Telegram guruh ID"
                placeholder="Masalan, -1001234567890"
                required
                maxLength={64}
                disabled={busy}
                value={form.telegram_id}
                aria-invalid={Boolean(fieldError("telegram_id"))}
                aria-describedby={
                  fieldError("telegram_id")
                    ? "organization-error-telegram"
                    : undefined
                }
                onChange={(event) => change("telegram_id", event.target.value)}
              />

              <FieldError
                id="organization-error-telegram"
                message={fieldError("telegram_id")}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium">
                Yo'nalish
                <OfficeSelect
                  className={selectClass}
                  value={form.direction}
                  disabled={busy || directions.isPending}
                  onChange={(event) => change("direction", event.target.value)}
                >
                  <option value="">Biriktirilmagan</option>

                  {directions.data?.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </OfficeSelect>
              </label>

              <label className="text-sm font-medium">
                Mahalla
                <OfficeSelect
                  className={selectClass}
                  value={form.mahalla}
                  disabled={busy || mahallas.isPending}
                  onChange={(event) => change("mahalla", event.target.value)}
                >
                  <option value="">Biriktirilmagan</option>

                  {mahallas.data?.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </OfficeSelect>
              </label>
            </div>

            <label className="block text-sm font-medium">
              Guruh holati
              <OfficeSelect
                className={selectClass}
                value={form.status}
                disabled={busy}
                onChange={(event) =>
                  change("status", event.target.value as GroupStatus)
                }
              >
                <option value="ACTIVE">Faol</option>
                <option value="PENDING">Kutilmoqda</option>
                <option value="DISABLED">Nofaol</option>
              </OfficeSelect>
            </label>

            <ApiValidationAlert error={directions.error || mahallas.error} />
          </>
        )}

        <ApiValidationAlert error={save.error} />

        {record && (
          <div className="space-y-3 border-t border-[#e2e7e1] pt-3">
            <div className="flex flex-wrap gap-2">
              {isGroup && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void toggleStatus()}
                  className="min-h-11 rounded-xl border border-[#e5d6b4] bg-[#f7efdd] px-4 text-sm font-medium text-[#805f29] disabled:opacity-50"
                >
                  {(isMahalla ? record.active : record.status === "ACTIVE")
                    ? "Nofaol qilish"
                    : "Faollashtirish"}
                </button>
              )}

              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmDelete(true)}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 text-sm font-medium text-red-700 transition hover:border-red-300 hover:bg-red-100 disabled:opacity-50"
              >
                <Trash2 size={16} />
                O'chirish
              </button>
            </div>

            <ApiValidationAlert error={changeStatus.error} />
          </div>
        )}
      </form>
    </OfficeDialog>
  );
}

export function OrganizationDialog(props: Props) {
  const detail = useOrganizationDetail(props.module, props.record?.id);

  if (!props.record) {
    return <OrganizationEditor {...props} />;
  }

  if (detail.isFetching && !detail.data) {
    return (
      <OfficeDialog
        title={props.record.name}
        description="Ma'lumotlar yuklanmoqda"
        onClose={props.onClose}
      >
        <div className="flex justify-center p-10">
          <LoaderCircle className="animate-spin text-primary" />
        </div>
      </OfficeDialog>
    );
  }

  if (detail.isError || !detail.data) {
    return (
      <OfficeDialog
        title={props.record.name}
        description="Ma'lumotlarni olishda xatolik"
        onClose={props.onClose}
      >
        <ApiValidationAlert error={detail.error} />

        <button
          type="button"
          onClick={() => void detail.refetch()}
          className="mt-4 rounded-xl border px-4 py-3 text-sm font-medium"
        >
          Qayta urinish
        </button>
      </OfficeDialog>
    );
  }

  return (
    <OrganizationEditor {...props} key={detail.data.id} record={detail.data} />
  );
}
