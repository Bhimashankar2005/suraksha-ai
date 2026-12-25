import React from "react";
import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon = <ShieldCheck className="w-8 h-8 text-emerald-400" />,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "p-8 sm:p-12 rounded-2xl border text-center flex flex-col items-center justify-center space-y-3",
        "bg-slate-50/50 dark:bg-[#151F30]/40 border-dashed border-slate-200 dark:border-white/10",
        className
      )}
    >
      <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-1">
        {icon}
      </div>

      <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
        {description}
      </p>

      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

