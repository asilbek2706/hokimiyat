import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

interface TaskDisclosureProps {
  title: string;
  count?: number;
  children: ReactNode;
  desktopTitleClass?: string;
}

export function TaskDisclosure({
  title,
  count,
  children,
  desktopTitleClass = "text-base font-semibold tracking-tight",
}: TaskDisclosureProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <h2 className={`hidden lg:block ${desktopTitleClass}`}>
        {title}
      </h2>

      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-11 w-full items-center justify-between gap-3 text-left lg:hidden"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="text-sm font-semibold text-[#173e3b]">
            {title}
          </span>

          {count !== undefined && (
            <span className="rounded-full bg-[#e3eee7] px-2.5 py-1 text-[11px] font-semibold text-[#176b5f]">
              {count}
            </span>
          )}
        </span>

        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#edf2ed] text-[#176b5f]">
          <ChevronDown
            size={17}
            className={`transition-transform duration-300 ${
              open ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>

      <div className={open ? "block" : "hidden lg:block"}>
        {children}
      </div>
    </>
  );
}
