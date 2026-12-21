import {
  Check,
  Circle,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";

import { cn } from "@/shared/lib/utils";

import type {
  validatePassword,
} from "@/shared/validation/password.validation";

interface Props {
  validation: ReturnType<typeof validatePassword>;
  started: boolean;
}

export function PasswordRequirements({
  validation,
  started,
}: Props) {
  const {
    checks,
    completed,
    total,
    percentage,
    valid,
  } = validation;

  return (
    <section className="overflow-hidden rounded-[20px] border border-[#dce4dc] bg-[#f2f5f0] p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {valid ? (
            <ShieldCheck
              size={19}
              className="text-[#176b5f]"
            />
          ) : (
            <ShieldAlert
              size={19}
              className="text-[#a18449]"
            />
          )}

          <p className="text-sm font-semibold text-[#173e3b]">
            Parol talablari
          </p>
        </div>

        <span
          className={cn(
            "rounded-full px-3 py-1 text-xs font-semibold transition-colors duration-300",
            valid
              ? "bg-[#d5ebdd] text-[#176b5f]"
              : "bg-[#f0e6ce] text-[#89682a]",
          )}
        >
          {completed} / {total}
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="Bajarilgan parol talablari"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mb-4 flex gap-1.5"
      >
        {checks.map((check, index) => (
          <div
            key={check.id}
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#dfe5dd]"
          >
            <div
              className={cn(
                "h-full rounded-full transition-all duration-300 ease-out",
                valid
                  ? "bg-[#27866b]"
                  : percentage >= 60
                    ? "bg-[#c8a254]"
                    : "bg-[#ce7970]",
              )}
              style={{
                width: index < completed ? "100%" : "0%",
              }}
            />
          </div>
        ))}
      </div>

      <div className="space-y-2.5">
        {checks.map((check) => (
          <div
            key={check.id}
            className={cn(
              "flex items-center gap-2.5 text-xs transition-colors duration-200",
              check.passed
                ? "text-[#176b5f]"
                : started
                  ? "text-[#a35349]"
                  : "text-[#78887d]",
            )}
          >
            <span
              className={cn(
                "flex size-[18px] shrink-0 items-center justify-center rounded-full transition-all duration-300",
                check.passed
                  ? "bg-[#d6ebde]"
                  : started
                    ? "bg-[#f5e2de]"
                    : "bg-[#e3e8e0]",
              )}
            >
              {check.passed ? (
                <Check size={12} strokeWidth={3} />
              ) : (
                <Circle size={8} strokeWidth={2.5} />
              )}
            </span>

            <span className="font-medium">
              {check.label}
            </span>
          </div>
        ))}
      </div>

      {started && (
        <p
          aria-live="polite"
          className={cn(
            "mt-4 border-t border-[#dce4dc] pt-3 text-xs font-medium",
            valid
              ? "text-[#176b5f]"
              : "text-[#89682a]",
          )}
        >
          {valid
            ? "Lokal parol talablari bajarildi."
            : `${total - completed} ta talab bajarilmagan.`}
        </p>
      )}
    </section>
  );
}
