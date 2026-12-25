"use client";

import React, { useState, useEffect, useRef } from "react";
import { Globe, Check } from "lucide-react";

export interface LanguageOption {
  code: "en" | "kn" | "hi";
  label: string;
  nativeLabel: string;
}

const LANGUAGES: LanguageOption[] = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "kn", label: "Kannada", nativeLabel: "ಕನ್ನಡ" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी" },
];

export function LanguageSelector({ className = "" }: { className?: string }) {
  const [selectedLang, setSelectedLang] = useState<"en" | "kn" | "hi">("en");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const stored = (localStorage.getItem("suraksha_lang") as "en" | "kn" | "hi") || "en";
      setSelectedLang(stored);
    } catch {
      setSelectedLang("en");
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (code: "en" | "kn" | "hi") => {
    setSelectedLang(code);
    try {
      localStorage.setItem("suraksha_lang", code);
      // Dispatch custom event so listeners (e.g. Assistant or Settings) update immediately
      window.dispatchEvent(new CustomEvent("suraksha_language_change", { detail: code }));
    } catch (e) {
      console.error("Failed to store language", e);
    }
    setIsOpen(false);
  };

  const currentOption = LANGUAGES.find((l) => l.code === selectedLang) || LANGUAGES[0];

  return (
    <div className={`relative inline-block ${className}`} ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-[#101827] dark:hover:bg-[#151F30] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 transition-colors"
        title="Change application language"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <Globe className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
        <span>{currentOption.nativeLabel}</span>
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute right-0 mt-1.5 z-50 w-40 py-1.5 rounded-xl shadow-xl border bg-white dark:bg-[#151F30] border-slate-200 dark:border-white/10 animate-scale-in"
        >
          <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Select Language
          </div>
          {LANGUAGES.map((lang) => {
            const isSelected = lang.code === selectedLang;
            return (
              <button
                key={lang.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(lang.code)}
                className={`w-full px-3 py-2 text-xs flex items-center justify-between text-left transition-colors ${
                  isSelected
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
                }`}
              >
                <div>
                  <div className="font-semibold">{lang.nativeLabel}</div>
                  <div className="text-[10px] text-slate-400">{lang.label}</div>
                </div>
                {isSelected && <Check className="w-4 h-4 text-emerald-500 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

