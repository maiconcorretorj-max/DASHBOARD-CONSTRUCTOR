import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={cn(
        "flex h-10 w-full rounded-xl border border-[var(--line-strong)] bg-white px-3 py-2 text-sm text-[var(--ink-900)] shadow-sm outline-none placeholder:text-[var(--ink-500)] focus:border-[var(--brand-500)]",
        className,
      )}
      {...props}
    />
  );
});

Input.displayName = "Input";
