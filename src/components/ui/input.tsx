import { cn } from "@/lib/utils";
import { InputHTMLAttributes, LabelHTMLAttributes, forwardRef } from "react";

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-10 w-full rounded-lg border border-border-strong bg-white px-3 text-sm text-ink placeholder:text-ink-faint outline-none transition-shadow focus:border-brand focus:ring-2 focus:ring-brand/15",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export function Label({
  className,
  ...props
}: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        "mb-1.5 block text-sm font-medium text-ink-muted",
        className
      )}
      {...props}
    />
  );
}
