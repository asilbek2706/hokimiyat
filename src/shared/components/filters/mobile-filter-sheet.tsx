import { useId, useRef, useState } from "react";

import {
  SlidersHorizontal,
  X,
  RotateCcw,
  Check,
  ChevronDown,
  CalendarDays,
} from "lucide-react";

import "./mobile-filter-sheet.css";

interface FilterOption {
  value: string;
  label: string;
}

interface FilterField {
  key: string;
  label: string;
  placeholder?: string;
  options: FilterOption[];
  disabled?: boolean;
}

interface MobileFilterSheetProps {
  fields: FilterField[];
  values: Record<string, string>;
  onApply: (values: Record<string, string>) => void;
  showDates?: boolean;
  compact?: boolean;
  error?: string;
}

export function MobileFilterSheet({
  fields,
  values,
  onApply,
  showDates = true,
  compact = false,
  error,
}: MobileFilterSheetProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  const titleId = useId();

  const [draft, setDraft] = useState<Record<string, string>>({});

  const activeCount =
    fields.filter((field) => Boolean(values[field.key])).length +
    (showDates && (values.from || values.to) ? 1 : 0);

  const invalidDate =
    Boolean(draft.from && draft.to) &&
    draft.from > draft.to;

  function open() {
    setDraft({ ...values });
    dialog.current?.showModal();
  }

  function close() {
    dialog.current?.close();
  }

  function change(key: string, value: string) {
    setDraft((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function clear() {
    setDraft(
      Object.fromEntries(
        Object.keys(values).map((key) => [key, ""]),
      ),
    );
  }

  function apply() {
    if (invalidDate) return;

    onApply(draft);
    close();
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-label={`Filtrlar, ${activeCount} ta faol`}
        className={`mobile-filter-trigger ${
          compact ? "is-compact" : ""
        } ${activeCount ? "has-filters" : ""}`}
      >
        <SlidersHorizontal size={19} strokeWidth={1.9} />

        {!compact && <span>Filtrlar</span>}

        {activeCount > 0 && (
          <span className="mobile-filter-count">
            {activeCount}
          </span>
        )}
      </button>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="mobile-filter-dialog"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="mobile-filter-content">
          <div className="mobile-filter-handle" />

          <header className="mobile-filter-header">
            <div className="flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-[15px] bg-[#e3eee7] text-[#176b5f]">
                <SlidersHorizontal size={21} />
              </div>

              <div>
                <h2
                  id={titleId}
                  className="text-[19px] font-bold tracking-tight text-[#173e3b]"
                >
                  Filtrlar
                </h2>

                <p className="mt-0.5 text-xs text-[#72847c]">
                  Natijalarni saralash
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={close}
              aria-label="Yopish"
              className="mobile-filter-close"
            >
              <X size={20} />
            </button>
          </header>

          <div className="mobile-filter-body">
            {showDates && (
              <section>
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#173e3b]">
                  <CalendarDays size={17} />
                  Sana oralig‘i
                </div>

                <div className="mobile-filter-dates">
                  <label>
                    <span>Boshlanish</span>

                    <input
                      type="date"
                      value={draft.from ?? ""}
                      max={draft.to || undefined}
                      onChange={(event) =>
                        change("from", event.target.value)
                      }
                    />
                  </label>

                  <label>
                    <span>Tugash</span>

                    <input
                      type="date"
                      value={draft.to ?? ""}
                      min={draft.from || undefined}
                      onChange={(event) =>
                        change("to", event.target.value)
                      }
                    />
                  </label>
                </div>

                {invalidDate && (
                  <p
                    role="alert"
                    className="mt-2 text-xs text-[#b44e54]"
                  >
                    Tugash sanasi boshlanish sanasidan oldin bo‘lishi mumkin emas.
                  </p>
                )}
              </section>
            )}

            {fields.map((field) => (
              <label
                key={field.key}
                className="mobile-filter-field"
              >
                <span>{field.label}</span>

                <div className="relative">
                  <select
                    value={draft[field.key] ?? ""}
                    disabled={field.disabled}
                    onChange={(event) =>
                      change(field.key, event.target.value)
                    }
                  >
                    <option value="">
                      {field.placeholder ?? "Barchasi"}
                    </option>

                    {field.options.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={18}
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#72847c]"
                  />
                </div>
              </label>
            ))}

            {error && (
              <p
                role="alert"
                className="rounded-2xl bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}
          </div>

          <footer className="mobile-filter-footer">
            <button
              type="button"
              onClick={clear}
              className="mobile-filter-clear"
            >
              <RotateCcw size={17} />
              Tozalash
            </button>

            <button
              type="button"
              disabled={invalidDate}
              onClick={apply}
              className="mobile-filter-apply"
            >
              <Check size={19} />
              Qo‘llash
            </button>
          </footer>
        </div>
      </dialog>
    </>
  );
}
