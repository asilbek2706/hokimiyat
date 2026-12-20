import axios from "axios";

function extractMessage(value: unknown): string | undefined {
  if (typeof value === "string") {
    return value.trim() || undefined;
  }

  if (Array.isArray(value)) {
    return value
      .map(extractMessage)
      .filter(Boolean)
      .join(" ") || undefined;
  }

  if (value && typeof value === "object") {
    const data = value as Record<string, unknown>;
    
    for (const key of [
      "detail",
      "message",
      "error",
      "non_field_errors",
    ]) {
      const message = extractMessage(data[key]);

      if (message) return message;
    }

    for (const item of Object.values(data)) {
      const message = extractMessage(item);

      if (message) return message;
    }
  }

  return undefined;
}

export function getApiError(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error
      ? error.message
      : "Kutilmagan xatolik yuz berdi.";
  }

  if (error.code === "ECONNABORTED") {
    return "Server javob berish vaqti tugadi.";
  }

  if (!error.response) {
    return "Server bilan bog'lanib bo'lmadi.";
  }

  const { status, data } = error.response;

  const message =
    typeof data === "object"
      ? extractMessage(data)
      : undefined;

  switch (status) {
    case 400:
      return message ?? "Ma'lumotlarni tekshiring.";

    case 401:
      return message ?? "Qayta tizimga kiring.";

    case 403:
      return "Ushbu amal uchun ruxsatingiz mavjud emas.";

    case 404:
      return "Ma'lumot topilmadi.";

    case 409:
      return message ?? "Ma'lumotlar o'rtasida ziddiyat mavjud.";

    case 413:
      return "Fayl hajmi ruxsat etilgan chegaradan katta.";

    case 422:
      return message ?? "Ma'lumotlar formati noto'g'ri.";

    case 429:
      return "So'rovlar soni oshib ketdi. Biroz kuting.";

    default:
      return status >= 500
        ? "Serverda vaqtinchalik xatolik yuz berdi."
        : message ?? "So'rovni bajarib bo'lmadi.";
  }
}
