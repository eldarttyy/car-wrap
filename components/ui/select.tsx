import { cva, type VariantProps } from "class-variance-authority";
import { ChevronDown } from "lucide-react";
import { forwardRef, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const selectVariants = cva(
  "flex w-full appearance-none rounded-lg border bg-surface px-4 pr-10 text-base text-foreground transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-accent-500 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "border-border",
        error: "border-danger focus:ring-danger",
      },
      size: {
        md: "h-11",
        lg: "h-14 text-lg",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size">,
    VariantProps<typeof selectVariants> {}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, variant, size, children, ...props }, ref) => {
    return (
      <span className="relative block">
        <select ref={ref} className={cn(selectVariants({ variant, size }), className)} {...props}>
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" />
      </span>
    );
  },
);
Select.displayName = "Select";
