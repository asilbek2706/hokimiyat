import type { AuthUser } from "@/services/auth/auth.service";
import type { User } from "@/shared/types/domain";
import { ROLES } from "@/shared/constants/permissions";

export function mapAuthUser(profile: AuthUser): User {
  if (
    !profile.role ||
    !Object.values(ROLES).includes(profile.role)
  ) {
    throw new Error("Foydalanuvchi roli aniqlanmadi.");
  }

  if (profile.active === false) {
    throw new Error("Sizning akkauntingiz faolsizlantirilgan.");
  }

  return {
    id: profile.id,
    fullName: profile.full_name,
    role: profile.role,
    position: profile.position ?? "",
    directionId: profile.direction ?? undefined,
    mahallaId: profile.mahalla ?? undefined,
    telegramId: profile.telegram_id ?? undefined,
    phone: profile.phone ?? undefined,
    active: profile.active ?? true,
  };
}
