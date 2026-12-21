import { useUserMutations } from "@/controllers/users/use-user-controller";
import { useSessionStore } from "@/stores/auth/session.store";
import { OfficeDialog } from "@/shared/components/overlays/office-dialog";
import { ApiValidationAlert } from "@/shared/components/feedback/api-validation-alert";
import { UserRoundX, UserRoundCheck } from "lucide-react";

interface Props {
  employee: {
    id: string;
    fullName: string;
    active: boolean;
  };
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function EmployeeStatusDialog({ employee, onClose, onSaved }: Props) {
  const user = useSessionStore((state) => state.user);
  const { deactivateUser, updateUser } = useUserMutations();

  const pending = deactivateUser.isPending || updateUser.isPending;

  const active = employee.active;

  if (!user || user.role !== "ADMIN" || employee.id === user.id) {
    return null;
  }

  async function submit() {
    if (pending) return;

    try {
      if (active) {
        await deactivateUser.mutateAsync(employee.id);
      } else {
        await updateUser.mutateAsync({
          id: employee.id,
          payload: { active: true },
        });
      }

      onSaved(
        active ? "Xodim faolsizlantirildi." : "Xodim qayta faollashtirildi.",
      );
    } catch {
      return;
    }
  }

  return (
    <OfficeDialog
      title={active ? "Xodimni faolsizlantirish" : "Xodimni faollashtirish"}
      onClose={() => {
        if (!pending) onClose();
      }}
      footer={
        <>
          <button
            type="button"
            disabled={pending}
            onClick={onClose}
            className="min-h-11 rounded-xl border px-5 text-sm font-medium hover:bg-muted"
          >
            Bekor qilish
          </button>

          <button
            type="button"
            disabled={pending}
            onClick={() => void submit()}
            className={`min-h-11 rounded-xl px-5 text-sm font-medium text-white disabled:opacity-50 ${
              active ? "bg-[#b44e48]" : "bg-primary"
            }`}
          >
            {pending
              ? "Bajarilmoqda..."
              : active
                ? "Faolsizlantirish"
                : "Faollashtirish"}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center gap-4 rounded-2xl bg-muted p-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-card">
            {active ? (
              <UserRoundX size={23} className="text-destructive" />
            ) : (
              <UserRoundCheck size={23} className="text-primary" />
            )}
          </div>

          <p className="font-semibold">{employee.fullName}</p>
        </div>

        <p className="text-sm leading-6 text-muted-foreground">
          {active
            ? "Xodim tizimga kira olmaydi. Uning ma'lumotlari va oldingi faoliyati saqlanadi."
            : "Xodimning tizimga kirish imkoniyati tiklanadi."}
        </p>

        {(deactivateUser.error || updateUser.error) && (
          <ApiValidationAlert
            error={deactivateUser.error || updateUser.error}
          />
        )}
      </div>
    </OfficeDialog>
  );
}
