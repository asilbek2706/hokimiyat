import "./responsive-filter-tabs.css";

interface FilterOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface Props<T extends string> {
  options: readonly FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function ResponsiveFilterTabs<T extends string>({
  options,
  value,
  onChange,
}: Props<T>) {
  return (
    <nav
      className="responsive-filter-tabs"
      aria-label="Holat bo'yicha filtrlash"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          <span>{option.label}</span>
          {option.count !== undefined && (
            <small>{option.count}</small>
          )}
        </button>
      ))}
    </nav>
  );
}
