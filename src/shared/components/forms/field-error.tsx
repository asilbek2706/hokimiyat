import { CircleAlert } from "lucide-react";

interface FieldErrorProps {
  message?: string;
  id?: string;
}

export function FieldError({
  message,
  id,
}: FieldErrorProps) {
  if (!message) return null;

  return (
    <span
      id={id}
      role="alert"
      className="mt-2 flex items-start gap-1.5 text-xs font-medium leading-5 text-[#b43c3c]"
    >
      <CircleAlert
        size={15}
        strokeWidth={2}
        className="mt-0.5 shrink-0"
      />

      <span>{message}</span>
    </span>
  );
}
