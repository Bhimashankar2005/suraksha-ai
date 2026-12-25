"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Settings,
  Shield,
  Eye,
  Volume2,
  Globe,
  Trash2,
  CheckCircle2,
  PhoneCall,
  HeartHandshake,
  Lock,
  Sparkles,
  Sliders,
  Moon,
  Sun,
  Laptop,
  Save,
  Check,
} from "lucide-react";
import { useTheme } from "@/lib/theme-context";
import {
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Badge,
  useToast,
} from "@/components/ui";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { success: toastSuccess } = useToast();

  const [seniorMode, setSeniorMode] = useState(false);
  const [speechRate, setSpeechRate] = useState("1.0");
  const [preferredLang, setPreferredLang] = useState("en");
  const [incognitoScan, setIncognitoScan] = useState(false);
  const [autoMaskClipboard, setAutoMaskClipboard] = useState(true);
  const [cacheCleared, setCacheCleared] = useState(false);

  useEffect(() => {
    try {
      const storedSenior = localStorage.getItem("suraksha_senior_mode");
      if (storedSenior) setSeniorMode(storedSenior === "true");

      const storedLang = localStorage.getItem("suraksha_lang");
      if (storedLang) setPreferredLang(storedLang);

      const storedRate = localStorage.getItem("suraksha_speech_rate");
      if (storedRate) setSpeechRate(storedRate);

      const storedIncognito = localStorage.getItem("suraksha_incognito_scan");
      if (storedIncognito) setIncognitoScan(storedIncognito === "true");

      const storedMask = localStorage.getItem("suraksha_auto_mask");
      if (storedMask) setAutoMaskClipboard(storedMask === "true");
    } catch {
      // Local storage fallback
    }
  }, []);

  const handleSaveSettings = () => {
    try {
      localStorage.setItem("suraksha_senior_mode", String(seniorMode));
      localStorage.setItem("suraksha_lang", preferredLang);
      localStorage.setItem("suraksha_speech_rate", speechRate);
      localStorage.setItem("suraksha_incognito_scan", String(incognitoScan));
      localStorage.setItem("suraksha_auto_mask", String(autoMaskClipboard));
      toastSuccess("Platform preferences saved successfully!");
    } catch {
      // Ignore
    }
  };

  const handleClearLocalCache = () => {
    if (confirm("Clear local temporary offline scan cache? Your login session will be preserved.")) {
      try {
        const token = localStorage.getItem("token") || localStorage.getItem("suraksha_token");
        const user = localStorage.getItem("suraksha_user");
        localStorage.clear();
        if (token) {
          localStorage.setItem("token", token);
          localStorage.setItem("suraksha_token", token);
        }
        if (user) localStorage.setItem("suraksha_user", user);
        setCacheCleared(true);
        setTimeout(() => setCacheCleared(false), 3000);
        toastSuccess("Local cache purged.");
      } catch {
        // Ignore
      }
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto w-full">
      {/* Page Header */}
      <PageHeader
        category="ACCOUNT"
        categoryIcon={<Settings className="w-3.5 h-3.5 text-emerald-400" />}
        title="Preferences & Settings"
        description="Configure theme, language, accessibility, voice readout rates, and local-first zero-cloud privacy controls."
        breadcrumbs={[
          { label: "Account" },
          { label: "Settings" },
        ]}
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={handleSaveSettings}
            leftIcon={<Save className="w-3.5 h-3.5" />}
          >
            Save Preferences
          </Button>
        }
      />

      {/* Theme Selection */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-white/5">
          <Sun className="w-4 h-4 text-emerald-500" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Display Theme
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setTheme("dark")}
            className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
              theme === "dark"
                ? "bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400 shadow-sm"
                : "bg-slate-50 dark:bg-[#101827] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Moon className="w-5 h-5" />
            <span className="text-xs font-bold">Dark Theme</span>
          </button>

          <button
            type="button"
            onClick={() => setTheme("light")}
            className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
              theme === "light"
                ? "bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400 shadow-sm"
                : "bg-slate-50 dark:bg-[#101827] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Sun className="w-5 h-5" />
            <span className="text-xs font-bold">Light Theme</span>
          </button>

          <button
            type="button"
            onClick={() => setTheme("system")}
            className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
              theme === "system"
                ? "bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400 shadow-sm"
                : "bg-slate-50 dark:bg-[#101827] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Laptop className="w-5 h-5" />
            <span className="text-xs font-bold">System Default</span>
          </button>
        </div>
      </Card>

      {/* Accessibility & Audio Guidance */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-white/5">
          <Volume2 className="w-4 h-4 text-emerald-500" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Accessibility &amp; Speech Synthesis
          </h2>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10">
            <div className="space-y-0.5">
              <span className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                Senior Citizen Large Typography Mode
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Increases base typography to 18px and enables high-contrast cards.
              </span>
            </div>
            <input
              type="checkbox"
              checked={seniorMode}
              onChange={(e) => setSeniorMode(e.target.checked)}
              className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
            />
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                Voice Readout Speed (TTS)
              </label>
              <Badge variant="default" size="sm">
                {speechRate}x Pace
              </Badge>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Adjusts the reading pace of the speech synthesis engine for the Cyber Assistant and Senior Explainer.
            </p>
            <div className="flex items-center gap-2 pt-1">
              {["0.8", "0.9", "1.0", "1.1", "1.25"].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setSpeechRate(rate)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-mono transition-all ${
                    speechRate === rate
                      ? "bg-emerald-500 text-white"
                      : "bg-white dark:bg-[#151F30] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Language Settings */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-white/5">
          <Globe className="w-4 h-4 text-emerald-500" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Primary Language
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { code: "en", label: "English", native: "Default" },
            { code: "kn", label: "ಕನ್ನಡ", native: "Kannada" },
            { code: "hi", label: "हिन्दी", native: "Hindi" },
          ].map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setPreferredLang(l.code)}
              className={`p-3.5 rounded-xl border text-left transition-all ${
                preferredLang === l.code
                  ? "bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400"
                  : "bg-slate-50 dark:bg-[#101827] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/20"
              }`}
            >
              <div className="font-bold text-sm">{l.label}</div>
              <div className="text-[11px] text-slate-400">{l.native}</div>
            </button>
          ))}
        </div>
      </Card>

      {/* Zero-Cloud Privacy Controls */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-white/5">
          <Shield className="w-4 h-4 text-emerald-500" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Privacy &amp; Local Storage Controls
          </h2>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10">
            <div className="space-y-0.5">
              <span className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                Incognito Threat Scanning
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Do not save scanned messages, URLs, or OCR texts to device audit logs.
              </span>
            </div>
            <input
              type="checkbox"
              checked={incognitoScan}
              onChange={(e) => setIncognitoScan(e.target.checked)}
              className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10">
            <div className="space-y-0.5">
              <span className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                Auto-Mask Sensitive PII on Paste
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Automatically masks Aadhaar and credit card numbers when pasting into scanner textareas.
              </span>
            </div>
            <input
              type="checkbox"
              checked={autoMaskClipboard}
              onChange={(e) => setAutoMaskClipboard(e.target.checked)}
              className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10">
            <div className="space-y-0.5">
              <span className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                Purge Temporary Cache
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Deletes cached offline scan models and temporary tokens. Active session is kept.
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearLocalCache}
              leftIcon={<Trash2 className="w-3.5 h-3.5 text-red-500" />}
            >
              Clear Cache
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
