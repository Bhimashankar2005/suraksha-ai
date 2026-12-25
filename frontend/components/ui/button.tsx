"use client";

import React, { forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center font-medium transition-all duration-150 select-none focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:ring-offset-2 focus:ring-offset-background disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]",
  {
    variants: {
      variant: {
        primary:
          "bg-emerald-500 hover:bg-emerald-600 text-[#080D18] font-bold shadow-sm shadow-emerald-500/20 hover:shadow-emerald-500/30",
        secondary:
          "bg-[#151F30] hover:bg-[#1A263B] dark:bg-[#151F30] dark:hover:bg-[#1A263B] bg-slate-100 hover:bg-slate-200 text-slate-100 dark:text-slate-100 text-slate-800 border border-white/10 dark:border-white/10 border-slate-200 shadow-sm",
        outline:
          "border border-slate-700/80 dark:border-white/15 border-slate-300 hover:border-emerald-500/60 dark:hover:border-emerald-500/60 hover:bg-emerald-500/10 text-slate-300 dark:text-slate-200 text-slate-700",
        ghost:
          "hover:bg-slate-800/60 dark:hover:bg-white/5 hover:bg-slate-100 text-slate-400 dark:text-slate-300 text-slate-600 hover:text-white dark:hover:text-white hover:text-slate-900",
        destructive:
          "bg-red-500 hover:bg-red-600 text-white font-semibold shadow-sm shadow-red-500/20 hover:shadow-red-500/30",
        warning:
          "bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold shadow-sm shadow-amber-500/20",
        cyber:
          "bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-[#080D18] font-black shadow-md shadow-emerald-500/25",
      },
      size: {
        sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
        md: "h-10 px-4 py-2 text-sm rounded-xl gap-2",
        lg: "h-12 px-6 text-base rounded-xl gap-2.5",
        icon: "h-9 w-9 p-0 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading = false, leftIcon, rightIcon, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!loading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = "Button";

