import {
  useId,
  useState,
  type InputHTMLAttributes,
} from "react";

import { Eye, EyeOff } from "lucide-react";

import { cn } from "@/shared/lib/utils";

interface OfficeInputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function OfficeInput({
  label,
  error,
  className = "",
  id,
  required,
  type = "text",
  disabled,
  ...props
}: OfficeInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const [visible, setVisible] = useState(false);

  const password = type === "password";

  return (
    <div className="min-w-0 space-y-2">
      <label
        htmlFor={inputId}
        className="block text-sm font-medium"
      >
        {label}

        {required && (
          <span className="ml-1 text-destructive">*</span>
        )}
      </label>

      <div className="relative">
        <input
          {...props}
          id={inputId}
          required={required}
          disabled={disabled}
          type={password && visible ? "text" : type}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error
              ? `${inputId}-error`
              : props["aria-describedby"]
          }
          className={cn(
            "min-h-12 w-full rounded-2xl border bg-card px-4 text-sm outline-none",
            "transition-all duration-200",
            "placeholder:text-muted-foreground/65",
            "hover:border-primary/40",
            "focus:border-primary focus:ring-4 focus:ring-primary/10",
            "disabled:cursor-not-allowed disabled:opacity-60",
            error
              ? "border-destructive"
              : "border-input",
            className,
            password && "pr-14",
          )}
        />

        {password && (
          <button
            type="button"
            disabled={disabled}
            aria-label={
              visible
                ? "Parolni yashirish"
                : "Parolni ko'rsatish"
            }
            aria-pressed={visible}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setVisible((current) => !current)}
            className={cn(
              "absolute right-1.5 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-xl",
              "transition-all duration-200",
              "focus-visible:ring-2 focus-visible:ring-[#176b5f]/30",
              visible
                ? "bg-[#e3eee9] text-[#176b5f]"
                : "text-[#829087] hover:bg-[#edf2ed] hover:text-[#176b5f]",
            )}
          >
            {visible ? (
              <EyeOff size={19} strokeWidth={1.8} />
            ) : (
              <Eye size={19} strokeWidth={1.8} />
            )}
          </button>
        )}
      </div>

      {error && (
        <p
          id={`${inputId}-error`}
          className="text-xs text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}
