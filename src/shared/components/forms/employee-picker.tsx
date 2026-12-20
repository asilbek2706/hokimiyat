import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { Search, UserRound, Check, X, LoaderCircle } from "lucide-react";

import { usersService } from "@/services/users/users.service";
import { ROLE_LABELS } from "@/shared/constants/permissions";
import { ApiValidationAlert } from "@/shared/components/feedback/api-validation-alert";

import type { ApiSchema } from "@/shared/api/types";

type Employee = ApiSchema<"User">;

interface Props {
  label: string;
  value: Employee | null;
  onChange: (employee: Employee | null) => void;
  excludeId?: string;
  disabled?: boolean;
}

export function EmployeePicker({
  label,
  value,
  onChange,
  excludeId,
  disabled = false,
}: Props) {
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setTerm(search.trim());
    }, 350);

    return () => window.clearTimeout(timer);
  }, [search]);

  const employees = useQuery({
    queryKey: ["users", "picker", term],

    enabled: open && !disabled && !value,

    queryFn: ({ signal }) =>
      usersService.usersList(
        {
          page: 1,
          page_size: 15,
          is_active: true,
          search: term || undefined,
        },
        signal,
      ),

    staleTime: 60_000,
  });

  const options = (employees.data?.results ?? []).filter(
    (employee) => employee.id !== excludeId,
  );

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-[#304943]">{label}</p>

      {value ? (
        <div className="flex items-center gap-3 rounded-[18px] border border-[#c2dbcf] bg-[#e9f2ed] p-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#176b5f] font-semibold text-[#faf9f4]">
            {value.full_name.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#173e3b]">
              {value.full_name}
            </p>

            <p className="mt-1 truncate text-xs text-muted-foreground">
              {value.position ||
                (value.role && ROLE_LABELS[value.role]) ||
                value.username}
            </p>
          </div>

          <button
            type="button"
            disabled={disabled}
            aria-label="Tanlovni bekor qilish"
            onClick={() => {
              onChange(null);
              setSearch("");
              setTerm("");
              setOpen(false);
            }}
            className="flex size-10 items-center justify-center rounded-xl transition hover:bg-[#d7e8df]"
          >
            <X size={17} />
          </button>
        </div>
      ) : (
        <>
          <div className="flex min-h-12 items-center gap-3 rounded-2xl border bg-card px-4 transition focus-within:border-[#176b5f] focus-within:ring-4 focus-within:ring-[#176b5f]/10">
            <Search size={18} className="shrink-0 text-muted-foreground" />

            <input
              type="search"
              aria-label={label}
              placeholder="Ism yoki familiya bo'yicha qidirish..."
              value={search}
              disabled={disabled}
              onFocus={() => setOpen(true)}
              onChange={(event) => {
                setSearch(event.target.value);
                setOpen(true);
              }}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />

            {employees.isFetching && (
              <LoaderCircle size={17} className="animate-spin text-[#176b5f]" />
            )}
          </div>

          {open && (
            <div className="max-h-56 overflow-y-auto rounded-[18px] border bg-card p-2 shadow-sm">
              {employees.isError ? (
                <ApiValidationAlert error={employees.error} />
              ) : employees.isFetching || term !== search.trim() ? (
                <p className="p-4 text-center text-sm text-muted-foreground">
                  Qidirilmoqda...
                </p>
              ) : options.length === 0 ? (
                <p className="p-4 text-center text-sm text-muted-foreground">
                  Xodim topilmadi.
                </p>
              ) : (
                options.map((employee) => (
                  <button
                    key={employee.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      onChange(employee);
                      setOpen(false);
                    }}
                    className="group flex w-full items-center gap-3 rounded-xl p-3 text-left transition hover:bg-[#e9f2ed]"
                  >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#edf1ec] text-[#176b5f]">
                      <UserRound size={19} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {employee.full_name}
                      </p>

                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {employee.position ||
                          (employee.role && ROLE_LABELS[employee.role]) ||
                          employee.username}
                      </p>

                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {employee.direction_name ||
                          employee.mahalla_name ||
                          employee.username}
                      </p>
                    </div>

                    <Check
                      size={17}
                      className="text-[#176b5f] opacity-0 transition group-hover:opacity-100"
                    />
                  </button>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
