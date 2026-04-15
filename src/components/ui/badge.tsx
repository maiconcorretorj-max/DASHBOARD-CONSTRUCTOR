import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Badge({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-[var(--line-soft)] bg-[var(--surface-100)] px-2.5 py-1 text-xs font-medium text-[var(--ink-700)]",
        className,
      )}
    >
      {children}
    </span>
  );
}
