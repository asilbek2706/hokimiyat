import { createEmployeeSchema } from "../schemas/employee.schema";
import { FieldError } from "@/shared/components/forms/field-error";
import { cn } from "@/shared/lib/utils";

import { useState, type FormEvent } from "react";
import { UserRound, Save, LoaderCircle, Landmark } from "lucide-react";

import {
  useUserDetailController,
  useUserMutations,
  type UserRecord,
  type CreateUserPayload,
} from "@/controllers/users/use-user-controller";

import {
  useDirectionsOptions,
  useMahallasOptions,
} from "@/controllers/administration/use-directory-options";

import { OfficeDialog } from "@/shared/components/overlays/office-dialog";
import { OfficeSelect } from "@/shared/components/forms/office-select";
import { ApiValidationAlert } from "@/shared/components/feedback/api-validation-alert";
import { ROLE_LABELS, type Role } from "@/shared/constants/permissions";
import { useSessionStore } from "@/stores/auth/session.store";

interface Props {
  userId?: string;
  onClose: () => void;
  onSaved: (message: string) => void;
}

const inputClass =
  "mt-2 min-h-12 w-full rounded-2xl border border-[#d9dfda] bg-[#f8f9f5] px-4 text-sm outline-none transition focus:border-[#176b5f] focus:ring-4 focus:ring-[#176b5f]/10 disabled:opacity-60";

function UserForm({
  record,
  onClose,
  onSaved,
}: {
  record?: UserRecord;
  onClose: () => void;
  onSaved: Props["onSaved"];
}) {
  const currentUser = useSessionStore((state) => state.user);

  const directions = useDirectionsOptions();
  const mahallas = useMahallasOptions();

  const { createUser, replaceUser: updateUser } = useUserMutations();

  const [form, setForm] = useState({
    full_name: record?.full_name ?? "",
    username: record?.username ?? "",
    phone: record?.phone ?? "",
    position: record?.position ?? "",
    role: (record?.role ?? "EXECUTOR") as Role,
    direction: record?.direction ?? "",
    mahalla: record?.mahalla ?? "",
    telegram_id: record?.telegram_id ?? "",
    active: record?.active ?? true,
  });

  const schema = createEmployeeSchema(Boolean(record));

  type FieldName = keyof typeof form;

  const [submitted, setSubmitted] = useState(false);

  const [touched, setTouched] = useState<
    Partial<Record<FieldName, boolean>>
  >({});

  const result = schema.safeParse(form);

  const errors: Partial<Record<FieldName, string>> = {};

  if (!result.success) {
    for (const issue of result.error.issues) {
      const key = issue.path[0] as FieldName;

      if (!errors[key]) {
        errors[key] = issue.message;
      }
    }
  }

  function fieldError(key: FieldName) {
    return submitted || touched[key]
      ? errors[key]
      : undefined;
  }

  function touch(key: FieldName) {
    setTouched((previous) => ({
      ...previous,
      [key]: true,
    }));
  }

  function fieldClass(key: FieldName) {
    return cn(
      inputClass,
      fieldError(key) &&
        "border-[#d97777] bg-[#fff8f7] focus:border-[#c64c4c] focus:ring-[#c64c4c]/10",
    );
  }

  const saving = createUser.isPending || updateUser.isPending;
  const isSelf = Boolean(record && record.id === currentUser?.id);

  function change<K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    setSubmitted(true);

    if (!result.success) {
      const first = result.error.issues[0]?.path[0];

      if (typeof first === "string") {
        requestAnimationFrame(() => {
          const element = document.getElementById(
            `employee-${first}`,
          );

          element?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });

          element?.focus({ preventScroll: true });
        });
      }

      return;
    }

    const payload: CreateUserPayload = {
      full_name: form.full_name.trim(),
      phone: form.phone.trim(),
      position: form.position.trim(),
      role: form.role,
      direction: form.direction || null,
      mahalla: form.mahalla || null,
      telegram_id: form.telegram_id.trim() || null,
      active: form.active,
      ...(form.username.trim() ? { username: form.username.trim() } : {}),
    };

    try {
      if (record) {
        await updateUser.mutateAsync({
          id: record.id,
          payload: { ...payload, username: form.username.trim() },
        });

        onSaved("Xodim ma'lumotlari yangilandi.");
      } else {
        await createUser.mutateAsync(payload);

        onSaved("Yangi xodim muvaffaqiyatli yaratildi.");
      }
    } catch {
      // Backend validation xabarlari pastda ko'rsatiladi.
    }
  }

  const fields = [
    ["full_name", "F.I.Sh.", "To'liq ism va familiya"],
    ["username", "Login", "Avtomatik yaratiladi"],
    ["phone", "Telefon raqami", "+998901234567"],
    ["position", "Lavozim", "Lavozim nomi"],
    ["telegram_id", "Telegram ID", "Telegram identifikatori"],
  ] as const;

  return (
    <OfficeDialog
      title={record ? "Xodimni tahrirlash" : "Yangi xodim"}
      description="Xodim ma'lumotlari va tizimdagi vakolatlari"
      onClose={() => {
        if (!saving) onClose();
      }}
      footer={
        <>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="min-h-12 rounded-2xl border px-5 text-sm font-medium transition hover:bg-muted"
          >
            Bekor qilish
          </button>

          <button
            type="submit"
            form="connected-user-form"
            disabled={
              saving ||
              directions.isPending ||
              mahallas.isPending ||
              directions.isError ||
              mahallas.isError
            }
            className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#176b5f] px-6 text-sm font-semibold text-[#faf9f4] transition hover:bg-[#12564d] disabled:opacity-50"
          >
            {saving ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {saving ? "Saqlanmoqda..." : "Saqlash"}
          </button>
        </>
      }
    >
      <form noValidate id="connected-user-form" onSubmit={submit} className="space-y-6">
        <div className="flex items-center gap-3 rounded-2xl bg-[#e8f0eb] p-4">
          <div className="rounded-2xl bg-[#173e3b] p-3 text-[#d4b574]">
            <UserRound size={23} />
          </div>

          <div>
            <p className="font-semibold text-[#173e3b]">
              {form.full_name || "Xodim profili"}
            </p>
            <p className="mt-1 text-sm text-[#52716a]">
              {ROLE_LABELS[form.role]}
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(([key, label, placeholder]) => (
            <label key={key} className="text-sm font-medium text-[#304943]">
              {label}
              {(key === "full_name" || (key === "username" && record)) && (
                <span className="ml-1 text-[#c64c4c]">*</span>
              )}

              <input
                id={`employee-${key}`}
                name={key}
                className={fieldClass(key)}
                aria-invalid={Boolean(fieldError(key))}
                aria-describedby={
                  fieldError(key) ? `employee-error-${key}` : undefined
                }
                onBlur={() => touch(key)}
                type={key === "phone" ? "tel" : "text"}
                inputMode={
                  key === "telegram_id" ? "numeric" : undefined
                }
                value={form[key]}
                required={key === "full_name"}
                maxLength={
                  key === "phone"
                    ? 32
                    : key === "telegram_id"
                      ? 64
                      : key === "username"
                        ? 150
                        : 255
                }
                placeholder={placeholder}
                disabled={saving}
                onChange={(event) => {
                  const value = event.target.value;

                  change(
                    key,
                    key === "phone"
                      ? value.replace(/[\s()-]/g, "")
                      : value,
                  );
                }}
              />

              <FieldError
                id={`employee-error-${key}`}
                message={fieldError(key)}
              />
            </label>
          ))}

          <label className="text-sm font-medium text-[#304943]">
            Tizimdagi roli
            <OfficeSelect
              className={inputClass}
              value={form.role}
              disabled={saving || isSelf}
              onChange={(event) => change("role", event.target.value as Role)}
            >
              {Object.entries(ROLE_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </OfficeSelect>
          </label>
        </div>

        <div className="space-y-4 border-t pt-5">
          <div className="flex items-center gap-2 text-[#176b5f]">
            <Landmark size={19} />

            <h3 className="font-semibold">Tashkiliy biriktirish</h3>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-[#304943]">
              Yo'nalish {form.role === "DEPUTY" && "*"}
              <OfficeSelect
                id="employee-direction"
                className={fieldClass("direction")}
                aria-invalid={Boolean(fieldError("direction"))}
                aria-describedby={
                  fieldError("direction")
                    ? "employee-error-direction"
                    : undefined
                }
                value={form.direction}
                disabled={saving || directions.isPending}
                onChange={(event) => change("direction", event.target.value)}
              >
                <option value="">Biriktirilmagan</option>

                {directions.data?.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </OfficeSelect>
              <FieldError
                id="employee-error-direction"
                message={fieldError("direction")}
              />
            </label>

            <label className="text-sm font-medium text-[#304943]">
              Mahalla
              <OfficeSelect
                className={inputClass}
                value={form.mahalla}
                disabled={saving || mahallas.isPending}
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
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border bg-[#f3f5f0] p-4">
          <div>
            <p className="text-sm font-semibold">Hisob faolligi</p>

            <p className="mt-1 text-xs text-muted-foreground">
              Xodimga tizimga kirish imkonini beradi.
            </p>
          </div>

          <input
            type="checkbox"
            checked={form.active}
            disabled={saving || isSelf}
            onChange={(event) => change("active", event.target.checked)}
            className="size-5 accent-[#176b5f]"
          />
        </label>

        {!record && (
          <p className="rounded-2xl bg-[#f5ecd7] p-4 text-sm text-[#805f29]">
            Login bo'sh qoldirilsa, server avtomatik yaratadi. Parolni
            keyinchalik alohida belgilash mumkin.
          </p>
        )}

        

        <ApiValidationAlert
          error={
            createUser.error ||
            updateUser.error ||
            directions.error ||
            mahallas.error
          }
        />
      </form>
    </OfficeDialog>
  );
}

export function ConnectedUserDialog({ userId, onClose, onSaved }: Props) {
  const detail = useUserDetailController(userId);

  if (userId && (detail.isPending || detail.isError)) {
    return (
      <OfficeDialog
        title="Xodim ma'lumotlari"
        onClose={onClose}
        footer={
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-2xl border px-5"
          >
            Yopish
          </button>
        }
      >
        {detail.isError ? (
          <ApiValidationAlert error={detail.error} />
        ) : (
          <div className="flex items-center justify-center gap-3 py-12">
            <LoaderCircle size={24} className="animate-spin text-[#176b5f]" />
            Yuklanmoqda...
          </div>
        )}
      </OfficeDialog>
    );
  }

  return (
    <UserForm
      key={userId || "new"}
      record={detail.data}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}
