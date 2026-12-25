import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
  maxCharacters?: number;
  currentCount?: number;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, helperText, error, maxCharacters, currentCount, id, value, ...props }, ref) => {
    const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);
    const count = currentCount ?? (typeof value === "string" ? value.length : undefined);

    return (
      <div className="w-full space-y-1.5">
        <div className="flex items-center justify-between">
          {label && (
            <label
              htmlFor={textareaId}
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 tracking-wide"
            >
              {label}
            </label>
          )}
          {maxCharacters && count !== undefined && (
            <span
              className={cn(
                "text-[10px] font-mono",
                count > maxCharacters ? "text-red-400 font-bold" : "text-slate-500"
              )}
            >
              {count} / {maxCharacters}
            </span>
          )}
        </div>

        <textarea
          id={textareaId}
          ref={ref}
          value={value}
          className={cn(
            "w-full p-3.5 text-xs sm:text-sm rounded-xl transition-all duration-150 outline-none resize-y min-h-[90px]",
            "bg-white dark:bg-[#101827] text-slate-900 dark:text-slate-100",
            "border border-slate-300 dark:border-white/10",
            "placeholder:text-slate-400 dark:placeholder:text-slate-500",
            "focus:border-emerald-500 dark:focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20",
            "disabled:opacity-50 disabled:bg-slate-100 dark:disabled:bg-slate-900 disabled:cursor-not-allowed",
            error && "border-red-500 dark:border-red-500/80 focus:border-red-500 focus:ring-red-500/20",
            className
          )}
          {...props}
        />

        {error ? (
          <p className="text-[11px] font-medium text-red-500 dark:text-red-400">{error}</p>
        ) : helperText ? (
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

