import type { LucideIcon } from "lucide-react";

interface Props {
  icon: LucideIcon;
  title: string;
  description: string;
}

export function RegistryEmpty({
  icon: Icon,
  title,
  description,
}: Props) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="relative mb-6">
        <div className="absolute -inset-3 rotate-12 rounded-[24px] bg-[#edf1e9]" />

        <div className="relative flex size-20 items-center justify-center rounded-[24px] border border-[#d5e3d9] bg-[#e1ede6] text-[#176b5f]">
          <Icon size={34} strokeWidth={1.6} />
        </div>

        <span className="absolute -right-1 -top-1 size-4 rounded-full border-[3px] border-[#faf9f5] bg-[#d4b574]" />
      </div>

      <h3 className="text-lg font-semibold text-[#173e3b]">
        {title}
      </h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
