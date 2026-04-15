import * as React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "flex min-h-24 w-full rounded-xl border border-[var(--line-strong)] bg-white px-3 py-2 text-sm text-[var(--ink-900)] shadow-sm outline-none placeholder:text-[var(--ink-500)] focus:border-[var(--brand-500)]",
          className,
        )}
        {...props}
      />
    );
  },
);

Textarea.displayName = "Textarea";
