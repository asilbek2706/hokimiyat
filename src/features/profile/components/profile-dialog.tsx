import { useRolesController } from "@/controllers/settings/use-settings-controller";
import { validatePassword } from "@/shared/validation/password.validation";
import { PasswordRequirements } from "@/shared/components/forms/password-requirements";
import { useState, type FormEvent } from "react";

import {
  CheckCircle2,
  ShieldCheck,
  ArrowLeftRight,
  LoaderCircle,
  Save,
  LockKeyhole,
} from "lucide-react";

import { useSessionStore } from "@/stores/auth/session.store";
import { useProfileController } from "@/controllers/profile/use-profile-controller";
import { ROLE_LABELS } from "@/shared/constants/permissions";

import { OfficeDialog } from "@/shared/components/overlays/office-dialog";
import { OfficeInput } from "@/shared/components/forms/office-input";
import { ApiValidationAlert } from "@/shared/components/feedback/api-validation-alert";

import { permissionLabels } from "../permission-labels";

interface Props {
  section: "profile" | "password" | "permissions" | "delegations";
  onClose: () => void;
}

const titles = {
  profile: "Mening profilim",
  password: "Parolni o'zgartirish",
  permissions: "Mening vakolatlarim",
  delegations: "Vaqtinchalik vakolatlar",
};

export function ProfileDialog({ section, onClose }: Props) {
  const user = useSessionStore((state) => state.user);
  const profile = useSessionStore((state) => state.profile);

  const { updateProfile, changePassword } = useProfileController();

  const roles = useRolesController(section === "permissions");

  const [name, setName] = useState(user?.fullName ?? "");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const busy =
    updateProfile.isPending || changePassword.isPending;

  const passwordMismatch =
    confirmation.length > 0 &&
    newPassword !== confirmation;

  const samePassword =
    newPassword.length > 0 &&
    oldPassword === newPassword;

  const passwordValidation = validatePassword({
    password: newPassword,
    confirmation,
    currentPassword: oldPassword,
  });

  const passwordIncomplete =
    !passwordValidation.valid ||
    !oldPassword ||
    !newPassword ||
    !confirmation ||
    passwordMismatch ||
    samePassword;

  const editable =
    section === "profile" || section === "password";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (busy) return;

    setError("");
    setSuccess("");

    try {
      if (section === "profile") {
        if (!name.trim()) {
          setError("F.I.Sh. maydonini kiriting.");
          return;
        }

        await updateProfile.mutateAsync(name.trim());

        setSuccess("Profil ma'lumotlari yangilandi.");
      }

      if (section === "password") {
        if (!passwordValidation.valid) {
          setError("Barcha parol talablarini bajaring.");
          return;
        }

        if (newPassword !== confirmation) {
          setError("Yangi parollar mos kelmadi.");
          return;
        }

        if (newPassword === oldPassword) {
          setError("Yangi parol joriy paroldan farq qilishi kerak.");
          return;
        }

        await changePassword.mutateAsync({
          old_password: oldPassword,
          new_password: newPassword,
        });

        setOldPassword("");
        setNewPassword("");
        setConfirmation("");

        changePassword.reset();

        setSuccess("Parol muvaffaqiyatli yangilandi.");
      }
    } catch {
      // Server validation errors are displayed below.
    }
  }

  if (!user || !profile) return null;

  return (
    <OfficeDialog
      title={titles[section]}
      description={ROLE_LABELS[user.role]}
      onClose={() => {
        if (!busy) onClose();
      }}
      footer={
        <>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="min-h-12 rounded-2xl border px-5 text-sm font-medium hover:bg-muted"
          >
            Yopish
          </button>

          {editable && (
            <button
              type="submit"
              form="account-profile-form"
              disabled={
                busy ||
                (section === "password" && passwordIncomplete) ||
                (section === "profile" &&
                  name.trim() === user.fullName)
              }
              className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#176b5f] px-5 text-sm font-semibold text-[#faf9f4] transition hover:bg-[#12564d] disabled:opacity-40"
            >
              {busy ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}

              Saqlash
            </button>
          )}
        </>
      }
    >
      <form
        id="account-profile-form"
        onSubmit={submit}
        className="space-y-5"
      >
        {section === "profile" && (
          <>
            <div className="flex items-center gap-4 rounded-[20px] bg-[#e7eee8] p-5">
              <div className="flex size-16 shrink-0 items-center justify-center rounded-[20px] bg-[#173e3b] text-2xl font-semibold text-[#d4b574]">
                {user.fullName.charAt(0).toUpperCase()}
              </div>

              <div className="min-w-0">
                <p className="truncate font-semibold text-[#173e3b]">
                  {user.fullName}
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                  @{profile.username}
                </p>
              </div>
            </div>

            <OfficeInput
              label="F.I.Sh."
              required
              maxLength={255}
              disabled={busy}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setSuccess("");
              }}
            />

            <dl className="divide-y">
              {[
                ["Telefon", profile.phone],
                ["Tizimdagi rol", ROLE_LABELS[user.role]],
                ["Lavozim", profile.position],
                ["Yo'nalish", profile.direction_name],
                ["Mahalla", profile.mahalla_name],
                ["Telegram ID", profile.telegram_id],
                [
                  "Oxirgi kirish",
                  profile.last_login
                    ? new Date(profile.last_login).toLocaleString(
                        "uz-UZ",
                        { timeZone: "Asia/Tashkent" },
                      )
                    : null,
                ],
              ].map(([label, value]) =>
                value ? (
                  <div
                    key={label}
                    className="flex flex-wrap justify-between gap-3 py-3"
                  >
                    <dt className="text-sm text-muted-foreground">
                      {label}
                    </dt>

                    <dd className="break-words text-sm font-medium text-[#173e3b]">
                      {value}
                    </dd>
                  </div>
                ) : null,
              )}
            </dl>
          </>
        )}

        {section === "password" && (
          <>
            <div className="flex items-start gap-3 rounded-2xl bg-[#f5ecd7] p-4 text-sm leading-6 text-[#805f29]">
              <LockKeyhole size={20} className="shrink-0" />

              Parolni almashtirish uchun joriy parolingizni
              kiriting. SMS tasdiqlash kodi parol hisoblanmaydi.
            </div>

            <OfficeInput
              label="Joriy parol"
              type="password"
              autoComplete="current-password"
              required
              disabled={busy}
              value={oldPassword}
              onChange={(event) => {
                setOldPassword(event.target.value);
                setError("");
                setSuccess("");
                changePassword.reset();
              }}
            />

            <OfficeInput
              label="Yangi parol"
              type="password"
              autoComplete="new-password"
              required
              disabled={busy}
              value={newPassword}
              error={
                samePassword
                  ? "Yangi parol joriy paroldan farq qilishi kerak."
                  : undefined
              }
              onChange={(event) => {
                setNewPassword(event.target.value);
                setError("");
                setSuccess("");
                changePassword.reset();
              }}
            />

            <OfficeInput
              label="Yangi parolni tasdiqlash"
              type="password"
              autoComplete="new-password"
              required
              disabled={busy}
              value={confirmation}
              error={
                passwordMismatch
                  ? "Parollar bir-biriga mos kelmadi."
                  : undefined
              }
              onChange={(event) => {
                setConfirmation(event.target.value);
                setError("");
                setSuccess("");
                changePassword.reset();
              }}
            />

            <PasswordRequirements
              validation={passwordValidation}
              started={newPassword.length > 0}
            />
          </>
        )}

        {section === "permissions" && (
          <>
            <div className="flex items-center gap-4 rounded-[20px] bg-[#173e3b] p-5 text-[#faf9f4]">
              <ShieldCheck size={30} className="text-[#d4b574]" />

              <div>
                <p className="text-xl font-semibold">
                  {profile.permissions.length} ta vakolat
                </p>

                <p className="mt-1 text-xs text-[#bdd6cc]">
                  Joriy rolingizga berilgan ruxsatlar
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {profile.permissions.map((permission) => (
                <div
                  key={permission}
                  className="flex items-center gap-3 rounded-2xl border bg-[#f5f7f2] p-4 text-sm font-medium"
                >
                  <CheckCircle2
                    size={19}
                    className="shrink-0 text-[#176b5f]"
                  />

                  {permissionLabels[permission] ?? permission}
                </div>
              ))}
            </div>
          </>
        )}

        {section === "permissions" && (
          <details className="rounded-[20px] border bg-[#f5f7f2] p-5">
            <summary className="cursor-pointer text-sm font-semibold text-[#173e3b]">
              Rollar va ruxsatlar matritsasi
            </summary>

            <div className="mt-4 space-y-3">
              {roles.isPending && (
                <p className="text-sm text-muted-foreground">
                  Yuklanmoqda...
                </p>
              )}

              {roles.isError && (
                <button
                  type="button"
                  onClick={() => void roles.refetch()}
                  className="text-sm font-medium text-primary"
                >
                  Qayta urinish
                </button>
              )}

              {roles.data?.map((role) => (
                <details
                  key={role.role}
                  className="rounded-xl border bg-card p-4"
                >
                  <summary className="cursor-pointer text-sm font-medium">
                    {role.label} — {role.permissions.length} ta vakolat
                  </summary>

                  <div className="mt-3 space-y-2">
                    {role.permissions.map((permission) => (
                      <div
                        key={permission}
                        className="flex items-center gap-2 text-sm"
                      >
                        <CheckCircle2
                          size={16}
                          className="shrink-0 text-[#176b5f]"
                        />
                        {permissionLabels[permission] ?? permission}
                      </div>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </details>
        )}

        {section === "delegations" && (
          <>
            {profile.acting_for.length === 0 ? (
              <div className="flex flex-col items-center py-10 text-center">
                <div className="mb-5 flex size-16 items-center justify-center rounded-[20px] bg-[#e3eee9] text-[#176b5f]">
                  <ArrowLeftRight size={27} />
                </div>

                <h3 className="font-semibold text-[#173e3b]">
                  Faol vakolat mavjud emas
                </h3>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Hozirda sizga boshqa xodimning vaqtinchalik
                  vakolati biriktirilmagan.
                </p>
              </div>
            ) : (
              profile.acting_for.map((item, index) => (
                <div
                  key={String(item.delegation_id ?? index)}
                  className="rounded-[20px] border bg-[#edf3ee] p-5"
                >
                  <p className="font-semibold text-[#173e3b]">
                    {String(item.full_name ?? "")}
                  </p>

                  <p className="mt-2 text-sm text-muted-foreground">
                    Amal qilish muddati —{" "}
                    {new Date(String(item.until)).toLocaleString(
                      "uz-UZ",
                      { timeZone: "Asia/Tashkent" },
                    )}
                  </p>
                </div>
              ))
            )}
          </>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-2xl bg-[#fae9e6] p-4 text-sm text-[#a34f47]"
          >
            {error}
          </p>
        )}

        {success && (
          <p
            role="status"
            className="rounded-2xl bg-[#e3f1e8] p-4 text-sm text-[#176b5f]"
          >
            {success}
          </p>
        )}

        <ApiValidationAlert
          error={updateProfile.error || changePassword.error}
        />
      </form>
    </OfficeDialog>
  );
}
