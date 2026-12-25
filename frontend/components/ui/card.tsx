import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
  borderAccent?: "none" | "emerald" | "amber" | "red" | "cyan";
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, hoverEffect = false, borderAccent = "none", children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "rounded-2xl transition-all duration-200 border",
          "bg-white dark:bg-[#151F30] text-slate-900 dark:text-slate-100",
          "border-slate-200/90 dark:border-white/10",
          "shadow-sm dark:shadow-card-dark",
          hoverEffect &&
            "hover:-translate-y-0.5 hover:shadow-md dark:hover:border-emerald-500/40 hover:border-slate-300",
          borderAccent === "emerald" && "border-emerald-500/40 dark:border-emerald-500/30",
          borderAccent === "amber" && "border-amber-500/40 dark:border-amber-500/30",
          borderAccent === "red" && "border-red-500/40 dark:border-red-500/30",
          borderAccent === "cyan" && "border-cyan-500/40 dark:border-cyan-500/30",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
Card.displayName = "Card";

export const CardHeader = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("p-5 sm:p-6 pb-3 space-y-1.5", className)} {...props} />
  )
);
CardHeader.displayName = "CardHeader";

export const CardTitle = forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn("text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white", className)}
      {...props}
    />
  )
);
CardTitle.displayName = "CardTitle";

export const CardDescription = forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn("text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed", className)}
      {...props}
    />
  )
);
CardDescription.displayName = "CardDescription";

export const CardContent = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("p-5 sm:p-6 pt-2", className)} {...props} />
  )
);
CardContent.displayName = "CardContent";

export const CardFooter = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "p-5 sm:p-6 pt-0 flex items-center justify-between border-t border-slate-100 dark:border-white/5 mt-4 pt-4 text-xs text-slate-500",
        className
      )}
      {...props}
    />
  )
);
CardFooter.displayName = "CardFooter";

