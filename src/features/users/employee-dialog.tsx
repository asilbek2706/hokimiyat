import { useState } from "react";
import { Save } from "lucide-react";

import { usersService } from "@/services/users/users.service";
import { useQueryClient } from "@tanstack/react-query";
import {
  useDirectionsOptions,
  useMahallasOptions,
} from "@/controllers/administration/use-directory-options";
import { ApiValidationAlert } from "@/shared/components/feedback/api-validation-alert";
import type { ManagedEmployee } from "../administration/types/administration.types";

import {
  ROLE_LABELS,
  type Role,
} from "../../shared/constants/permissions";



import { OfficeDialog } from "../../shared/components/overlays/office-dialog";
import { OfficeInput } from "../../shared/components/forms/office-input";
import { OfficeSelect } from "../../shared/components/forms/office-select";
import { OfficeSwitch } from "../../shared/components/forms/office-switch";
import { UserAvatar } from "../../shared/components/data-display/user-avatar";

interface EmployeeDialogProps {
  employee?: ManagedEmployee;
  onClose: () => void;
}

export function EmployeeDialog({
  employee,
  onClose,
}: EmployeeDialogProps) {
  const queryClient = useQueryClient();
  const directionQuery = useDirectionsOptions();
  const mahallaQuery = useMahallasOptions();

  const directions = directionQuery.data ?? [];
  const mahallas = mahallaQuery.data ?? [];

  const [pending, setPending] = useState(false);
  const [serverError, setServerError] = useState<unknown>(null);

  const [draft, setDraft] = useState<ManagedEmployee>(() =>
    employee ?? {
      id: crypto.randomUUID(),
      fullName: "",
      phone: "",
      position: "",
      role: "EXECUTOR",
      telegramId: "",
      directionId: "",
      mahallaId: "",
      active: false,
    },
  );

  const [error, setError] = useState("");

  const update = (values: Partial<ManagedEmployee>) =>
    setDraft((current) => ({ ...current, ...values }));

  async function submit() {
    if (pending) return;

    setError("");
    setServerError(null);
    if (pending) return;

    setError("");
    setServerError(null);
    try {
      if (!draft.fullName.trim() || !draft.position.trim()) {
        throw new Error("F.I.Sh. va lavozimni kiriting.");
      }

      if (!employee && !draft.phone) {
        throw new Error("Telefon raqamini kiriting.");
      }

      if (
        ["DEPUTY", "EXECUTOR"].includes(draft.role) &&
        !draft.directionId
      ) {
        throw new Error("Yo'nalishni tanlang.");
      }

      if (draft.active && !draft.telegramId) {
        throw new Error(
          "Avval Telegram orqali ro'yxatdan o'tish tasdiqlanishi kerak.",
        );
      }

      setPending(true);

      const payload = {
        full_name: draft.fullName.trim(),
        position: draft.position.trim(),
        phone: draft.phone.trim(),
        role: draft.role,
        direction: draft.directionId || null,
        mahalla: draft.mahallaId || null,
        active: draft.active,
      };

      if (employee) {
        await usersService.usersPartialUpdate(employee.id, payload);
      } else {
        await usersService.usersCreate(payload);
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["users"] }),
        queryClient.invalidateQueries({ queryKey: ["audit"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["task-form"] }),
      ]);

      onClose();
    } catch (exception) {
      if (exception instanceof Error && !("response" in exception)) {
        setError(exception.message);
      } else {
        setServerError(exception);
      }
    } finally {
      setPending(false);
    }
  }
  const selectStyle =
    "min-h-11 w-full rounded-[14px] border bg-card px-3 text-sm";

  return (
    <OfficeDialog
      wide
      title={employee ? "Xodimni tahrirlash" : "Yangi xodim"}
      description="Xodim ma'lumotlari va tizimdagi vakolatlari."
      onClose={() => { if (!pending) onClose(); }}
      footer={
        <>
          <button
            disabled={pending} onClick={onClose}
            className="min-h-11 rounded-lg border px-5 text-sm font-medium hover:bg-muted"
          >
            Bekor qilish
          </button>

          <button
            disabled={pending || directionQuery.isPending || mahallaQuery.isPending || directionQuery.isError || mahallaQuery.isError} onClick={() => void submit()}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-white hover:bg-primary/90"
          >
            <Save size={17} />
            {pending ? "Saqlanmoqda..." : "Saqlash"}
          </button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center gap-4 rounded-[18px] bg-muted p-4">
          <UserAvatar
            name={draft.fullName || "Yangi xodim"}
            size="lg"
            active={draft.active}
          />

          <div>
            <p className="font-semibold">
              {draft.fullName || "Yangi xodim"}
            </p>

            <p className="mt-1 text-sm text-muted-foreground">
              {ROLE_LABELS[draft.role]}
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <OfficeInput
            label="F.I.Sh."
            required
            value={draft.fullName}
            placeholder="Familiya va ism"
            onChange={(event) =>
              update({ fullName: event.target.value })
            }
          />

          <OfficeInput
            label="Telefon raqami"
            type="tel"
            value={draft.phone}
            placeholder="+998901234567"
            disabled={Boolean(employee?.telegramId)}
            onChange={(event) =>
              update({ phone: event.target.value })
            }
          />

          <OfficeInput
            label="Lavozim"
            required
            value={draft.position}
            placeholder="Lavozimni kiriting"
            onChange={(event) =>
              update({ position: event.target.value })
            }
          />

          <div className="space-y-2">
            <label
              htmlFor="employee-role"
              className="block text-sm font-medium"
            >
              Tizimdagi rol
            </label>

            <OfficeSelect
              id="employee-role"
              value={draft.role}
              onChange={(event) => {
                const role = event.target.value as Role;

                update({
                  role,
                  directionId:
                    ["EXECUTOR", "DEPUTY"].includes(role)
                      ? draft.directionId
                      : "",
                  mahallaId:
                    role === "EXECUTOR" ? draft.mahallaId : "",
                });
              }}
              className={selectStyle}
            >
              {Object.entries(ROLE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </OfficeSelect>
          </div>

          {["EXECUTOR", "DEPUTY"].includes(draft.role) && (
            <div className="space-y-2">
              <label
                htmlFor="employee-direction"
                className="block text-sm font-medium"
              >
                Yo'nalish
              </label>

              <OfficeSelect
                id="employee-direction"
                value={draft.directionId}
                onChange={(event) =>
                  update({ directionId: event.target.value })
                }
                className={selectStyle}
              >
                <option value="">Yo'nalishni tanlang</option>

                {directions.map((item) => (
                  <option value={item.id} key={item.id}>
                    {item.name}
                  </option>
                ))}
              </OfficeSelect>
            </div>
          )}

          {draft.role === "EXECUTOR" && (
            <div className="space-y-2">
              <label
                htmlFor="employee-mahalla"
                className="block text-sm font-medium"
              >
                Mahalla
              </label>

              <OfficeSelect
                id="employee-mahalla"
                value={draft.mahallaId}
                onChange={(event) =>
                  update({ mahallaId: event.target.value })
                }
                className={selectStyle}
              >
                <option value="">Biriktirilmagan</option>

                {mahallas
                  .filter((item) => item.active)
                  .map((item) => (
                    <option value={item.id} key={item.id}>
                      {item.name}
                    </option>
                  ))}
              </OfficeSelect>
            </div>
          )}
        </div>

        <OfficeSwitch
          label="Tizimga kirish"
          description={
            draft.telegramId
              ? "Xodimning platformaga kirish holati."
              : "Telegram orqali tasdiqlash kutilmoqda."
          }
          checked={draft.active}
          disabled={!draft.telegramId}
          onChange={(active) => update({ active })}
        />

        {(directionQuery.isError || mahallaQuery.isError) && (
          <p className="text-sm text-destructive">
            Yo'nalish yoki mahallalarni yuklab bo'lmadi.
          </p>
        )}

        {serverError != null && (
          <ApiValidationAlert error={serverError} />
        )}

        {(directionQuery.isError || mahallaQuery.isError) && (
          <p className="text-sm text-destructive">
            Yo'nalish yoki mahallalarni yuklab bo'lmadi.
          </p>
        )}

        {serverError != null && (
          <ApiValidationAlert error={serverError} />
        )}

        {error && (
          <p
            role="alert"
            className="rounded-[14px] bg-[#f9e7e6] p-4 text-sm text-destructive"
          >
            {error}
          </p>
        )}
      </div>
    </OfficeDialog>
  );
}
