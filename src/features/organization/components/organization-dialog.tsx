import { useEffect, useState, type FormEvent } from "react";

import {
  Building2,
  MapPin,
  Send,
  Save,
  LoaderCircle,
  AlertTriangle,
} from "lucide-react";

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
    icon: Building2,
    description: "Faoliyat yo'nalishi va mas'ul o'rinbosar",
    placeholder: "Masalan, Moliya va iqtisodiyot",
  },

  mahallas: {
    title: "Mahalla",
    icon: MapPin,
    description: "Mahalla ma'lumotlari va mas'ul xodim",
    placeholder: "Masalan, Navbahor",
  },

  groups: {
    title: "Telegram guruhi",
    icon: Send,
    description: "Telegram guruhi va tashkiliy biriktirish",
    placeholder: "Masalan, Navbahor ijro nazorati",
  },
};

const selectClass =
  "mt-2 min-h-12 w-full rounded-2xl border bg-card px-4 text-sm";

function OrganizationEditor({
  module,
  record,
  onClose,
  onSaved,
}: Props) {
  const config = configuration[module];
  const Icon = config.icon;

  const isGroup = module === "groups";
  const isMahalla = module === "mahallas";
  const isDirection = module === "directions";

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [validation, setValidation] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [partial, setPartial] = useState(false);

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

  const busy =
    save.isPending ||
    remove.isPending ||
    changeStatus.isPending;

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

    const active = isMahalla
      ? !record.active
      : record.status !== "ACTIVE";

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

    setValidation("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (busy) return;

    if (!form.name.trim()) {
      setValidation("Nomini kiriting.");
      return;
    }

    if (isDirection && !/^[-a-zA-Z0-9_]+$/.test(form.code.trim())) {
      setValidation(
        "Kod faqat lotin harflari, raqam, tire va pastki chiziqdan iborat bo'lishi kerak.",
      );
      return;
    }

    if (isGroup && !form.telegram_id.trim()) {
      setValidation("Telegram guruh ID sini kiriting.");
      return;
    }

    if (managerChanged && !confirmed) {
      setValidation("Mas'ul xodimni biriktirishni tasdiqlang.");
      return;
    }

    try {
      await save.mutateAsync({
        id: record?.id,
        partial,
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
      <form id="organization-form" onSubmit={submit} className="space-y-5">
        <div className="flex items-center gap-4 border-b pb-5">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-[18px] bg-[#173e3b] text-[#d4b574]">
            <Icon size={25} strokeWidth={1.8} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-lg font-semibold text-[#173e3b]">
              {form.name || config.title}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              {record
                ? "Mavjud ma'lumotlarni yangilash"
                : "Yangi ma'lumot kiritish"}
            </p>
          </div>
        </div>

        <OfficeInput
          label="Nomi"
          required
          maxLength={255}
          disabled={busy}
          placeholder={config.placeholder}
          value={form.name}
          onChange={(event) => change("name", event.target.value)}
        />

        {isDirection && (
          <OfficeInput
            label="Yo'nalish kodi"
            placeholder="Masalan, FINANCE"
            required
            maxLength={50}
            disabled={busy}
            value={form.code}
            onChange={(event) => change("code", event.target.value)}
          />
        )}

        {!isGroup && (
          <div className="space-y-4 rounded-[20px] border bg-[#f1f4ef] p-4">
            <OfficeInput
              label="Xodimni qidirish"
              type="search"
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
                      staffOptions.find((item) => item.id === id)?.name ?? "",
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

                <label className="flex cursor-pointer items-center gap-3 font-medium">
                  <input
                    type="checkbox"
                    className="size-4 accent-[#176b5f]"
                    checked={confirmed}
                    onChange={(event) => setConfirmed(event.target.checked)}
                  />
                  Biriktirishni tasdiqlayman
                </label>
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
            <OfficeInput
              label="Telegram guruh ID"
              placeholder="-100..."
              required
              maxLength={64}
              disabled={busy}
              value={form.telegram_id}
              onChange={(event) => change("telegram_id", event.target.value)}
            />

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

        {validation && (
          <p
            role="alert"
            className="rounded-2xl bg-[#faeae7] p-4 text-sm text-[#a44b43]"
          >
            {validation}
          </p>
        )}

        {record && isDirection && (
          <OfficeSwitch
            label="Qisman yangilash (PATCH)"
            description="Yo'nalish ma'lumotlarini PATCH orqali saqlash"
            checked={partial}
            disabled={busy}
            onChange={setPartial}
          />
        )}

        <ApiValidationAlert error={save.error} />

        {record && (
          <div className="space-y-3 border-t pt-5">
            <p className="text-sm font-semibold text-[#173e3b]">
              Qo'shimcha amallar
            </p>

            <div className="flex flex-wrap gap-2">
              {!isDirection && (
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
                className="min-h-11 rounded-xl border border-red-200 px-4 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-50"
              >
                O'chirish
              </button>
            </div>

            {confirmDelete && (
              <div className="space-y-3 rounded-2xl border border-red-200 bg-red-50 p-4">
                <p className="text-sm font-medium text-red-800">
                  "{record.name}" yozuvini o'chirishni tasdiqlaysizmi?
                </p>

                <p className="text-xs text-red-700">
                  Ushbu amal qaytarilmaydi. Bog'langan yozuvlar
                  mavjud bo'lsa, server o'chirishni rad etishi mumkin.
                </p>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-10 rounded-xl border bg-card px-4 text-sm"
                  >
                    Bekor qilish
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void deleteRecord()}
                    className="min-h-10 rounded-xl bg-red-700 px-4 text-sm font-medium text-white disabled:opacity-50"
                  >
                    {remove.isPending ? "O'chirilmoqda..." : "Tasdiqlash"}
                  </button>
                </div>
              </div>
            )}

            <ApiValidationAlert error={remove.error || changeStatus.error} />
          </div>
        )}
      </form>
    </OfficeDialog>
  );
}

export function OrganizationDialog(props: Props) {
  const detail = useOrganizationDetail(
    props.module,
    props.record?.id,
  );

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
    <OrganizationEditor
      {...props}
      key={detail.data.id}
      record={detail.data}
    />
  );
}