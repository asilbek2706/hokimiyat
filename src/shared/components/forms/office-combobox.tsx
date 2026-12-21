import {
  useId,
  useRef,
  useState,
  useEffect,
  useLayoutEffect,
  useCallback,
  type KeyboardEvent,
  type CSSProperties,
} from "react";

import { createPortal } from "react-dom";
import { Check, ChevronDown, LoaderCircle, Search } from "lucide-react";
import { cn } from "../../lib/utils";

interface ComboboxOption {
  id: string;
  name: string;
}

interface OfficeComboboxProps {
  label: string;
  value: string;
  selectedLabel?: string;
  options: ComboboxOption[];
  search: string;
  loading?: boolean;
  error?: boolean;
  disabled?: boolean;
  placeholder?: string;
  onSearchChange: (value: string) => void;
  onChange: (option: ComboboxOption) => void;
}

interface DropdownPosition {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  placement: "top" | "bottom";
}

export function OfficeCombobox({
  label,
  value,
  selectedLabel,
  options,
  search,
  loading = false,
  error = false,
  disabled = false,
  placeholder = "Tanlang",
  onSearchChange,
  onChange,
}: OfficeComboboxProps) {
  const id = useId();

  const rootRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [position, setPosition] = useState<DropdownPosition | null>(null);
  const [portalContainer, setPortalContainer] =
    useState<HTMLElement | null>(null);

  const items = [
    { id: "", name: "Biriktirilmagan" },
    ...options.filter((option) => option.id !== ""),
  ];

  const selected =
    selectedLabel ||
    options.find((option) => option.id === value)?.name ||
    "";

  const close = useCallback(() => {
    setOpen(false);
    setActiveIndex(-1);
    onSearchChange("");
  }, [onSearchChange]);

  function show() {
    if (disabled) return;

    setPortalContainer(
      anchorRef.current?.closest("dialog") ?? document.body,
    );

    setOpen(true);
  }

  const updatePosition = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;

    const rect = anchor.getBoundingClientRect();

    const gap = 7;
    const padding = 12;
    const preferredHeight = 248;

    const spaceBelow =
      window.innerHeight - rect.bottom - gap - padding;

    const spaceAbove =
      rect.top - gap - padding;

    const placement =
      spaceBelow < preferredHeight && spaceAbove > spaceBelow
        ? "top"
        : "bottom";

    const maxHeight = Math.max(
      0,
      Math.min(
        preferredHeight,
        placement === "top" ? spaceAbove : spaceBelow,
      ),
    );

    setPosition({
      top: placement === "top"
        ? rect.top - gap
        : rect.bottom + gap,
      left: rect.left,
      width: rect.width,
      maxHeight,
      placement,
    });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;

    updatePosition();

    const observer = new ResizeObserver(updatePosition);

    if (anchorRef.current) {
      observer.observe(anchorRef.current);
    }

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    function handleOutside(event: PointerEvent) {
      const target = event.target;

      if (!(target instanceof Node)) return;

      if (
        rootRef.current?.contains(target) ||
        dropdownRef.current?.contains(target)
      ) {
        return;
      }

      close();
    }

    document.addEventListener("pointerdown", handleOutside, true);

    return () => {
      document.removeEventListener("pointerdown", handleOutside, true);
    };
  }, [open, close]);

  function select(option: ComboboxOption) {
    onChange(option);
    close();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }

    if (event.key === "Tab") {
      close();
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      show();

      if (loading || error) return;

      const next =
        event.key === "ArrowDown"
          ? (activeIndex + 1) % items.length
          : activeIndex <= 0
            ? items.length - 1
            : activeIndex - 1;

      setActiveIndex(next);

      requestAnimationFrame(() => {
        const option = document.getElementById(
          `${id}-option-${next}`,
        );

        const list = dropdownRef.current;

        if (!option || !list) return;

        const optionRect = option.getBoundingClientRect();
        const listRect = list.getBoundingClientRect();

        if (optionRect.bottom > listRect.bottom) {
          list.scrollTop += optionRect.bottom - listRect.bottom;
        } else if (optionRect.top < listRect.top) {
          list.scrollTop -= listRect.top - optionRect.top;
        }
      });
    }

    if (event.key === "Enter" && open) {
      event.preventDefault();

      if (!loading && !error && items[activeIndex]) {
        select(items[activeIndex]);
      }
    }
  }

  const dropdownStyle: CSSProperties | undefined = position
    ? {
        position: "fixed",
        top: position.top,
        left: position.left,
        width: position.width,
        maxHeight: position.maxHeight,
        transform: position.placement === "top"
          ? "translateY(-100%)"
          : undefined,
        zIndex: 1000,
      }
    : undefined;

  return (
    <div
      ref={rootRef}
      className="space-y-2"
      onBlur={(event) => {
        const next = event.relatedTarget;

        if (
          next &&
          !rootRef.current?.contains(next) &&
          !dropdownRef.current?.contains(next)
        ) {
          close();
        }
      }}
    >
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>

      <div ref={anchorRef} className="relative">
        <Search
          size={17}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
        />

        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          autoComplete="off"
          spellCheck={false}
          aria-autocomplete="list"
          aria-expanded={open && !disabled}
          aria-controls={open ? `${id}-listbox` : undefined}
          aria-activedescendant={
            open && !loading && !error && items[activeIndex]
              ? `${id}-option-${activeIndex}`
              : undefined
          }
          disabled={disabled}
          value={open ? search : selected}
          placeholder={open ? "Ism yoki familiya..." : placeholder}
          onFocus={show}
          onClick={show}
          onKeyDown={handleKeyDown}
          onChange={(event) => {
            show();
            setActiveIndex(-1);
            onSearchChange(event.target.value);
          }}
          className={cn(
            "min-h-12 w-full rounded-[14px] border",
            "border-input bg-card pl-11 pr-12 text-sm",
            "outline-none transition-all duration-150",
            "hover:border-primary/40",
            "focus:border-primary focus:ring-2 focus:ring-primary/15",
            "disabled:cursor-not-allowed disabled:opacity-50",
          )}
        />

        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          aria-label={open ? "Ro'yxatni yopish" : "Ro'yxatni ochish"}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            if (open) {
              close();
            } else {
              inputRef.current?.focus();
              show();
            }
          }}
          className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted"
        >
          <ChevronDown
            size={17}
            className={cn(
              "transition-transform duration-200",
              open && "rotate-180 text-primary",
            )}
          />
        </button>
      </div>

      {portalContainer && position && createPortal(
        <div
          style={dropdownStyle}
          className="pointer-events-none"
        >
          <div
            ref={dropdownRef}
            id={`${id}-listbox`}
            role="listbox"
            aria-label={label}
            aria-busy={loading}
            aria-hidden={!open || disabled}
            data-state={open && !disabled ? "open" : "closed"}
            data-placement={position.placement}
            className="office-combobox-dropdown rounded-[16px] border border-border bg-card p-1.5 shadow-[0_12px_36px_rgba(23,62,59,0.16)]"
            style={{ maxHeight: position.maxHeight }}
          >
            {!loading && !error && items.map((option, index) => (
              <div
                key={option.id}
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={option.id === value}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => select(option)}
                className={cn(
                  "flex min-h-9 cursor-pointer select-none items-center justify-between gap-3",
                  "rounded-[10px] px-3 py-2 text-sm",
                  "transition-colors duration-150 hover:bg-accent",
                  activeIndex === index && "bg-accent",
                  option.id === value &&
                    "bg-gold-soft font-medium text-gold-foreground",
                )}
              >
                <span className="min-w-0 truncate">
                  {option.name}
                </span>

                {option.id === value && (
                  <Check size={15} className="shrink-0" />
                )}
              </div>
            ))}

            {loading && (
              <div
                role="status"
                className="flex items-center justify-center gap-2 p-4 text-sm text-muted-foreground"
              >
                <LoaderCircle size={16} className="animate-spin" />
                Yuklanmoqda...
              </div>
            )}

            {error && !loading && (
              <p role="alert" className="p-4 text-center text-sm text-red-600">
                Xodimlarni yuklashda xatolik.
              </p>
            )}

            {!loading && !error && options.length === 0 && (
              <p role="status" className="p-3 text-center text-sm text-muted-foreground">
                Xodimlar topilmadi
              </p>
            )}
          </div>
        </div>,
        portalContainer,
      )}
    </div>
  );
}