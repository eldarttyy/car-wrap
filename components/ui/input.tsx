import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const inputVariants = cva(
  "flex w-full rounded-lg border bg-surface px-4 text-base text-foreground placeholder:text-foreground-muted transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-accent-500 disabled:pointer-events-none disabled:opacity-50",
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

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size">,
    VariantProps<typeof inputVariants> {}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <input ref={ref} className={cn(inputVariants({ variant, size }), className)} {...props} />
    );
  },
);
Input.displayName = "Input";
