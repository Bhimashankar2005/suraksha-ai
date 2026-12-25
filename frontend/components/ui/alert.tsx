import React from "react";
import { Info, CheckCircle2, AlertTriangle, AlertCircle, ShieldAlert, X } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const alertVariants = cva(
  "relative w-full p-4 rounded-xl border text-xs sm:text-sm flex items-start gap-3 transition-all",
  {
    variants: {
      variant: {
        info: "bg-cyan-500/10 dark:bg-cyan-950/30 border-cyan-500/30 text-cyan-800 dark:text-cyan-300",
        success: "bg-emerald-500/10 dark:bg-emerald-950/30 border-emerald-500/30 text-emerald-800 dark:text-emerald-300",
        warning: "bg-amber-500/10 dark:bg-amber-950/30 border-amber-500/30 text-amber-800 dark:text-amber-300",
        danger: "bg-red-500/10 dark:bg-red-950/30 border-red-500/30 text-red-800 dark:text-red-300",
        cyber: "bg-emerald-950/40 border-emerald-500/40 text-emerald-300 shadow-sm shadow-emerald-500/10",
      },
    },
    defaultVariants: {
      variant: "info",
    },
  }
);

export interface AlertProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
    VariantProps<typeof alertVariants> {
  title?: React.ReactNode;
  icon?: React.ReactNode;
  onClose?: () => void;
}

export function Alert({
  className,
  variant = "info",
  title,
  icon,
  onClose,
  children,
  ...props
}: AlertProps) {
  const getDefaultIcon = () => {
    switch (variant) {
      case "success":
        return <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />;
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />;
      case "danger":
        return <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />;
      case "cyber":
        return <ShieldAlert className="w-5 h-5 text-emerald-400 shrink-0" />;
      default:
        return <Info className="w-5 h-5 text-cyan-500 shrink-0" />;
    }
  };

  return (
    <div role="alert" className={cn(alertVariants({ variant, className }))} {...props}>
      <div className="mt-0.5">{icon || getDefaultIcon()}</div>

      <div className="flex-1 min-w-0">
        {title && <div className="font-bold mb-0.5 leading-tight">{title}</div>}
        <div className="leading-relaxed opacity-95 break-words">{children}</div>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
          aria-label="Close alert"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
