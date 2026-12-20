import { validatePassword } from "@/shared/validation/password.validation";
import { PasswordRequirements } from "@/shared/components/forms/password-requirements";
import { useState, type FormEvent } from "react";
import { KeyRound, LoaderCircle, ShieldCheck } from "lucide-react";

import { OfficeDialog } from "@/shared/components/overlays/office-dialog";
import { OfficeInput } from "@/shared/components/forms/office-input";
import { ApiValidationAlert } from "@/shared/components/feedback/api-validation-alert";
import { useUserMutations } from "@/controllers/users/use-user-controller";

interface Props {
  userId: string;
  fullName: string;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function SetPasswordDialog({
  userId,
  fullName,
  onClose,
  onSaved,
}: Props) {
  const { setPassword } = useUserMutations();

  const [password, setValue] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [validation, setValidation] = useState("");

  const loading = setPassword.isPending;

  const passwordValidation = validatePassword({
    password,
    confirmation,
  });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setValidation("");
                setPassword.reset();

    if (!passwordValidation.valid) {
      setValidation("Barcha parol talablarini bajaring.");
      return;
    }

    if (!password.trim()) {
      setValidation("Parolni kiriting.");
      return;
    }

    if (password !== confirmation) {
      setValidation("Parollar bir-biriga mos kelmadi.");
      return;
    }

    try {
      await setPassword.mutateAsync({
        id: userId,
        password,
      });

      setValue("");
      setConfirmation("");
      setPassword.reset();

      onSaved("Yangi parol muvaffaqiyatli belgilandi.");
    } catch {
      // Server validation xabarlari ko'rsatiladi.
    }
  }

  return (
    <OfficeDialog
      title="Parol belgilash"
      description="Xodimning tizimga kirish parolini yangilash"
      onClose={() => {
        if (!loading) onClose();
      }}
      footer={
        <>
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="min-h-12 rounded-2xl border px-5 text-sm font-medium hover:bg-muted"
          >
            Bekor qilish
          </button>

          <button
            type="submit"
            form="set-password-form"
            disabled={loading || !passwordValidation.valid}
            className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#176b5f] px-5 text-sm font-semibold text-[#faf9f4] transition hover:bg-[#12564d] disabled:opacity-50"
          >
            {loading ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <ShieldCheck size={18} />
            )}
            Saqlash
          </button>
        </>
      }
    >
      <form id="set-password-form" onSubmit={submit} className="space-y-5">
        <div className="flex items-center gap-4 rounded-[20px] bg-[#173e3b] p-5 text-[#faf9f4]">
          <div className="rounded-2xl bg-white/10 p-3 text-[#d4b574]">
            <KeyRound size={24} />
          </div>

          <div>
            <p className="text-xs text-[#b9d2c9]">Xodim</p>

            <p className="mt-1 font-semibold">{fullName}</p>
          </div>
        </div>

        <OfficeInput
          label="Yangi parol"
          type="password"
          autoComplete="new-password"
          placeholder="Yangi parolni kiriting"
          required
          disabled={loading}
          value={password}
          onChange={(event) => {
            setValue(event.target.value);
            setValidation("");
                setPassword.reset();
          }}
        />

        <OfficeInput
          label="Parolni tasdiqlash"
          type="password"
          autoComplete="new-password"
          placeholder="Parolni takrorlang"
          required
          disabled={loading}
          value={confirmation}
          onChange={(event) => {
            setConfirmation(event.target.value);
            setValidation("");
                setPassword.reset();
          }}
          error={
            confirmation && password !== confirmation
              ? "Parollar mos kelmadi."
              : validation
          }
        />

        <div className="rounded-2xl bg-[#f5ecd7] p-4 text-sm leading-6 text-[#805f29]">
          Yangi parol saqlangandan so'ng xodimning avvalgi paroli amal qilmaydi.
        </div>

        <PasswordRequirements
          validation={passwordValidation}
          started={password.length > 0}
        />

        <ApiValidationAlert error={setPassword.error} />
      </form>
    </OfficeDialog>
  );
}
