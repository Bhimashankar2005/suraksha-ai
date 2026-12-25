import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center font-semibold rounded-full border transition-colors select-none",
  {
    variants: {
      variant: {
        default:
          "bg-slate-800/80 dark:bg-white/5 bg-slate-100 text-slate-300 dark:text-slate-300 text-slate-700 border-slate-700/60 dark:border-white/10 border-slate-300",
        success:
          "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
        warning:
          "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25",
        danger:
          "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/25",
        info:
          "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/25",
        cyber:
          "bg-emerald-950/60 text-emerald-300 border-emerald-500/40 shadow-sm shadow-emerald-500/10",
      },
      size: {
        sm: "px-2 py-0.5 text-[10px] gap-1",
        md: "px-2.5 py-1 text-xs gap-1.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
  dotColor?: "emerald" | "amber" | "red" | "cyan";
}

export function Badge({
  className,
  variant,
  size,
  dot = false,
  dotColor,
  children,
  ...props
}: BadgeProps) {
  const getDotClass = () => {
    if (dotColor) {
      if (dotColor === "emerald") return "bg-emerald-400";
      if (dotColor === "amber") return "bg-amber-400";
      if (dotColor === "red") return "bg-red-400";
      if (dotColor === "cyan") return "bg-cyan-400";
    }
    if (variant === "success" || variant === "cyber") return "bg-emerald-400 animate-pulse";
    if (variant === "warning") return "bg-amber-400 animate-pulse";
    if (variant === "danger") return "bg-red-400 animate-pulse";
    if (variant === "info") return "bg-cyan-400";
    return "bg-slate-400";
  };

  return (
    <span className={cn(badgeVariants({ variant, size, className }))} {...props}>
      {dot && <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", getDotClass())} />}
      <span>{children}</span>
    </span>
  );
}

