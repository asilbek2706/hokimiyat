import axios from "axios";
import { AlertCircle } from "lucide-react";

interface Props {
  error: unknown;
}

const fieldLabels: Record<string, string> = {
  username: "Login",
  password: "Parol",
  full_name: "F.I.Sh.",
  phone: "Telefon raqami",
  role: "Lavozim turi",
  direction: "Yo'nalish",
  mahalla: "Mahalla",
  telegram_id: "Telegram ID",
  position: "Lavozim",
  name: "Nomi",
  manager: "Mas'ul xodim",
  deputy: "O'rinbosar",
  code: "Kod",
};

function extractMessages(error: unknown): string[] {
  if (!axios.isAxiosError(error)) {
    return [
      error instanceof Error ? error.message : "Kutilmagan xatolik yuz berdi.",
    ];
  }

  if (!error.response) {
    return ["Server bilan bog'lanib bo'lmadi."];
  }

  const { status, data } = error.response;

  if (status === 403) {
    return ["Ushbu amal uchun vakolatingiz yetarli emas."];
  }

  if (status === 401) {
    return ["Sessiya tugagan. Qayta tizimga kiring."];
  }

  if (status >= 500) {
    return ["Serverda xatolik yuz berdi."];
  }

  if (!data || typeof data !== "object") {
    return ["So'rovni bajarib bo'lmadi."];
  }

  const messages = Object.entries(data).flatMap(([field, value]) => {
    const items = Array.isArray(value) ? value : [value];

    return items
      .filter((item): item is string => typeof item === "string")
      .map((item) =>
        fieldLabels[field] ? `${fieldLabels[field]} — ${item}` : item,
      );
  });

  return messages.length ? messages : ["Kiritilgan ma'lumotlarni tekshiring."];
}

export function ApiValidationAlert({ error }: Props) {
  if (!error) return null;

  const messages = extractMessages(error);

  return (
    <div
      role="alert"
      className="flex gap-3 rounded-2xl border border-[#ecd1cd] bg-[#fbefec] p-4 text-[#a44b43]"
    >
      <AlertCircle size={19} className="mt-0.5 shrink-0" />

      <div className="space-y-1 text-sm">
        {messages.map((message, index) => (
          <p key={`${index}-${message}`}>{message}</p>
        ))}
      </div>
    </div>
  );
}
