"use client";

import React, { useState, useRef, useEffect, forwardRef } from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  badge?: string;
}

export interface SelectProps {
  label?: string;
  options: SelectOption[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export const Select = forwardRef<HTMLButtonElement, SelectProps>(
  ({ label, options, value, onChange, placeholder = "Select an option", error, disabled = false, className }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const selectedOption = options.find((opt) => opt.value === value);

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelect = (val: string) => {
      onChange(val);
      setIsOpen(false);
    };

    return (
      <div className={cn("w-full space-y-1.5", className)} ref={containerRef}>
        {label && (
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 tracking-wide">
            {label}
          </label>
        )}

        <div className="relative">
          <button
            ref={ref}
            type="button"
            disabled={disabled}
            onClick={() => setIsOpen((prev) => !prev)}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            className={cn(
              "w-full h-10 px-3.5 text-xs sm:text-sm rounded-xl flex items-center justify-between transition-all duration-150 outline-none text-left",
              "bg-white dark:bg-[#101827] text-slate-900 dark:text-slate-100",
              "border border-slate-300 dark:border-white/10",
              "focus:border-emerald-500 dark:focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20",
              disabled && "opacity-50 cursor-not-allowed",
              error && "border-red-500",
              isOpen && "border-emerald-500 ring-2 ring-emerald-500/20"
            )}
          >
            <span className={cn("truncate", !selectedOption && "text-slate-400 dark:text-slate-500")}>
              {selectedOption ? selectedOption.label : placeholder}
            </span>
            <ChevronDown className={cn("w-4 h-4 text-slate-400 transition-transform duration-150 shrink-0", isOpen && "rotate-180")} />
          </button>

          {isOpen && (
            <div
              role="listbox"
              className="absolute z-50 w-full mt-1.5 py-1.5 rounded-xl shadow-xl border bg-white dark:bg-[#151F30] border-slate-200 dark:border-white/10 max-h-60 overflow-y-auto animate-scale-in"
            >
              {options.map((option) => {
                const isSelected = option.value === value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(option.value)}
                    className={cn(
                      "w-full px-3.5 py-2 text-xs sm:text-sm flex items-center justify-between text-left transition-colors",
                      isSelected
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold"
                        : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
                    )}
                  >
                    <div>
                      <div className="font-medium">{option.label}</div>
                      {option.description && (
                        <div className="text-[11px] text-slate-400 dark:text-slate-400">{option.description}</div>
                      )}
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-emerald-500 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {error && <p className="text-[11px] font-medium text-red-500 dark:text-red-400">{error}</p>}
      </div>
    );
  }
);

Select.displayName = "Select";

