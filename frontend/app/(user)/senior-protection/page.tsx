"use client";

import React, { useState } from "react";
import {
  UserCheck,
  Volume2,
  VolumeX,
  PhoneCall,
  AlertOctagon,
  CheckCircle,
  HelpCircle,
  Sparkles,
  ArrowRight,
  Shield,
  Zap,
  Award,
  Users,
  Eye,
  Type,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  Info,
} from "lucide-react";
import { explainSeniorSafety, SeniorSafetyResponse } from "@/lib/api";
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

const SENIOR_PRESETS = [
  {
    category: "Pension / Jeevan Pramaan",
    label: "Pension Life Certificate Update",
    language: "en" as const,
    text: "Dear Pensioner, Your Jeevan Pramaan digital life certificate expires today. Your monthly pension of Rs 34,200 is stopped. Download PensionApp.apk immediately to update your Aadhaar biometric details or your pension account will be permanently closed.",
  },
  {
    category: "Electricity Power Cutoff",
    label: "Electricity Bill Cutoff at 9:30 PM",
    language: "en" as const,
    text: "Dear Consumer, your electricity power supply will be disconnected tonight at 9:30 PM from the main electricity office because your previous month bill was not updated. Please immediately call our electricity officer at 9823456789.",
  },
  {
    category: "Kannada Pension Scam",
    label: "ಪಿಂಚಣಿ ಪರಿಶೀಲನೆ (Kannada)",
    language: "kn" as const,
    text: "ಆತ್ಮೀಯ ಪಿಂಚಣಿದಾರರೇ, ನಿಮ್ಮ ಪಿಂಚಣಿ ಖಾತೆ ಸ್ಥಗಿತಗೊಂಡಿದೆ. ತಕ್ಷಣ ಈ ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಿ ನಿಮ್ಮ ಆಧಾರ್ ಮತ್ತು ಬ್ಯಾಂಕ್ ಖಾತೆ ಪರಿಶೀಲಿಸಿ ಇಲ್ಲವಾದರೆ ಈ ತಿಂಗಳ ಹಣ ಬರುವುದಿಲ್ಲ.",
  },
  {
    category: "Hindi Electricity Scam",
    label: "बिजली बिल कनेक्शन (Hindi)",
    language: "hi" as const,
    text: "प्रिय उपभोक्ता आपकी बिजली आज रात 9:30 बजे काट दी जाएगी क्योंकि आपका पिछले महीने का बिल अपडेट नहीं हुआ है। तुरंत बिजली अधिकारी को फोन करें।",
  },
  {
    category: "Grandchild Emergency",
    label: "Grandchild / Relative Police Emergency",
    language: "en" as const,
    text: "Hello Grandpa, this is an emergency. I was with my college friend and police caught us at a checkpoint. Police officer is demanding 20,000 rupees bribe right now on Google Pay or they will put me in jail. Please don't tell mom and dad, just send money quickly.",
  },
];

export default function SeniorProtectionPage() {
  const { success: toastSuccess, error: toastError } = useToast();

  const [message, setMessage] = useState("");
  const [language, setLanguage] = useState<"en" | "kn" | "hi">("en");
  const [largeText, setLargeText] = useState(true);
  const [highContrast, setHighContrast] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SeniorSafetyResponse | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleExplain = async (customMessage?: string, customLang?: "en" | "kn" | "hi") => {
    const textToAnalyze = customMessage || message;
    const langToUse = customLang || language;
    if (!textToAnalyze.trim()) return;

    setLoading(true);
    setError(null);
    stopSpeaking();

    try {
      const res = await explainSeniorSafety(textToAnalyze, langToUse);
      setResult(res);
      toastSuccess("Safety check complete.");
      // Auto-speak in senior mode for accessibility
      speakText(res.voice_script, res.language);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unable to analyze the message. Please try again.";
      setError(msg);
      toastError(msg);
    } finally {
      setLoading(false);
    }
  };

  const speakText = (text: string, langCode: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    if (langCode === "kn") {
      utterance.lang = "kn-IN";
    } else if (langCode === "hi") {
      utterance.lang = "hi-IN";
    } else {
      utterance.lang = "en-IN";
    }

    utterance.rate = 0.88; // Slower, comfortable pace for seniors
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  return (
    <div
      className={`space-y-8 max-w-5xl mx-auto w-full transition-colors ${
        highContrast ? "bg-black text-yellow-300 p-4 rounded-3xl" : ""
      }`}
    >
      {/* Page Header */}
      <PageHeader
        category="PERSONAL SAFETY"
        categoryIcon={<UserCheck className="w-3.5 h-3.5 text-amber-500" />}
        title="Senior Citizen Safety Zone"
        description="Simplified scam verification with large, clear typography and voice readout in English, Kannada, and Hindi. Never lose your hard-earned pension or savings to fraud."
        breadcrumbs={[
          { label: "Personal Safety" },
          { label: "Senior Protection" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLargeText(!largeText)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
                largeText
                  ? "bg-amber-500 text-slate-950 border-amber-400"
                  : "bg-slate-100 dark:bg-[#101827] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10"
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              Large Text: {largeText ? "ON" : "OFF"}
            </button>
            <button
              type="button"
              onClick={() => setHighContrast(!highContrast)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
                highContrast
                  ? "bg-yellow-400 text-slate-950 border-yellow-300"
                  : "bg-slate-100 dark:bg-[#101827] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              High Contrast
            </button>
          </div>
        }
      />

      {/* Senior Emergency Dial Banner */}
      <Card borderAccent="amber" className="p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
            <PhoneCall className="w-6 h-6 text-amber-500 animate-pulse" />
          </div>
          <div>
            <h3 className={`${largeText ? "text-xl sm:text-2xl" : "text-base"} font-bold text-slate-900 dark:text-white`}>
              Cyber Police Emergency: Dial 1930
            </h3>
            <p className={`${largeText ? "text-base" : "text-xs"} text-slate-500 dark:text-slate-400`}>
              Toll-free 24x7 help for financial fraud, pension scams, and digital arrest threats.
            </p>
          </div>
        </div>

        <a
          href="tel:1930"
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-base transition-colors shrink-0 shadow-md shadow-amber-500/20"
        >
          <PhoneCall className="w-5 h-5" />
          CALL 1930 NOW
        </a>
      </Card>

      {/* Language Switcher Bar */}
      <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-100 dark:bg-[#151F30] border border-slate-200 dark:border-white/10">
        <span className={`${largeText ? "text-sm sm:text-base font-bold" : "text-xs font-semibold"} text-slate-700 dark:text-slate-300`}>
          Choose Narration Language:
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLanguage("en")}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition-all ${
              language === "en"
                ? "bg-amber-500 text-slate-950 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            } ${largeText ? "text-sm" : "text-xs"}`}
          >
            English
          </button>
          <button
            onClick={() => setLanguage("kn")}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition-all ${
              language === "kn"
                ? "bg-amber-500 text-slate-950 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            } ${largeText ? "text-sm" : "text-xs"}`}
          >
            ಕನ್ನಡ (Kannada)
          </button>
          <button
            onClick={() => setLanguage("hi")}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition-all ${
              language === "hi"
                ? "bg-amber-500 text-slate-950 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            } ${largeText ? "text-sm" : "text-xs"}`}
          >
            हिन्दी (Hindi)
          </button>
        </div>
      </div>

      {/* Quick Test Scam Presets */}
      <Card className="p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Common Scams Targeting Senior Citizens (Click to inspect)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {SENIOR_PRESETS.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => {
                setMessage(preset.text);
                setLanguage(preset.language);
                handleExplain(preset.text, preset.language);
              }}
              className="p-3 rounded-xl text-left bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 hover:border-amber-500 transition-colors space-y-1"
            >
              <div className="font-bold text-xs text-slate-900 dark:text-white">
                {preset.label}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {preset.category}
              </div>
            </button>
          ))}
        </div>
      </Card>

      {/* Interactive Scam Inspector Form */}
      <Card className="p-6 space-y-4">
        <CardHeader className="p-0">
          <CardTitle className={largeText ? "text-xl sm:text-2xl" : "text-base"}>
            Paste or Type the Message You Received
          </CardTitle>
          <CardDescription className={largeText ? "text-base" : "text-xs"}>
            Did someone send an SMS about electricity cutoff, pension life certificate, or police arrest? Paste it below to hear an easy explanation.
          </CardDescription>
        </CardHeader>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs sm:text-sm">
            {error}
          </div>
        )}

        <textarea
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Paste message text or describe the phone call here..."
          className={`w-full p-4 rounded-2xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white outline-none focus:border-amber-500 leading-relaxed resize-none ${
            largeText ? "text-base sm:text-lg" : "text-sm"
          }`}
        />

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <Button
            variant="primary"
            size="lg"
            onClick={() => handleExplain()}
            loading={loading}
            disabled={!message.trim()}
            className="w-full sm:w-auto px-8"
            leftIcon={<Shield className="w-5 h-5" />}
          >
            Check If This Is Safe
          </Button>

          {result && (
            <button
              onClick={() => (isSpeaking ? stopSpeaking() : speakText(result.voice_script, result.language))}
              className={`px-4 py-3 rounded-xl font-bold flex items-center gap-2 border transition-colors ${
                isSpeaking
                  ? "bg-amber-500 text-slate-950 border-amber-400 animate-pulse"
                  : "bg-slate-100 dark:bg-[#101827] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-amber-500"
              } ${largeText ? "text-base" : "text-xs"}`}
            >
              {isSpeaking ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              <span>{isSpeaking ? "Stop Voice" : "Read Aloud Again"}</span>
            </button>
          )}
        </div>
      </Card>

      {/* Results Display */}
      {result && (
        <Card
          borderAccent={result.verdict === "DANGEROUS SCAM" ? "red" : result.verdict === "SUSPICIOUS" ? "amber" : "emerald"}
          className="p-6 sm:p-8 space-y-6 animate-fade-in"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-white/5 pb-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  result.verdict === "DANGEROUS SCAM"
                    ? "bg-red-500/15 text-red-500"
                    : result.verdict === "SUSPICIOUS"
                    ? "bg-amber-500/15 text-amber-500"
                    : "bg-emerald-500/15 text-emerald-500"
                }`}
              >
                {result.verdict === "DANGEROUS SCAM" ? (
                  <AlertOctagon className="w-7 h-7" />
                ) : (
                  <CheckCircle className="w-7 h-7" />
                )}
              </div>
              <div>
                <h3 className={`${largeText ? "text-2xl" : "text-lg"} font-bold text-slate-900 dark:text-white`}>
                  {result.scam_category}
                </h3>
                <div className="text-xs text-slate-400 font-mono">
                  Analysis Language: {result.language.toUpperCase()}
                </div>
              </div>
            </div>

            <Badge
              variant={result.verdict === "DANGEROUS SCAM" ? "danger" : result.verdict === "SUSPICIOUS" ? "warning" : "success"}
              size="md"
              dot
            >
              {result.verdict}
            </Badge>
          </div>

          {/* Simple Explanation */}
          <div className="space-y-2">
            <h4 className={`${largeText ? "text-lg font-bold" : "text-sm font-semibold"} text-slate-700 dark:text-slate-300`}>
              Simple Explanation:
            </h4>
            <p className={`${largeText ? "text-base sm:text-lg" : "text-sm"} text-slate-800 dark:text-slate-200 leading-relaxed`}>
              {result.plain_explanation}
            </p>
          </div>

          {/* Actionable Safe Advice */}
          {result.what_to_do_now && result.what_to_do_now.length > 0 && (
            <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 space-y-3">
              <h4 className={`${largeText ? "text-lg font-bold" : "text-sm font-bold"} text-amber-800 dark:text-amber-300 flex items-center gap-2`}>
                <CheckCircle2 className="w-5 h-5 text-amber-500" />
                What You Should Do Now:
              </h4>
              <ul className="space-y-2">
                {result.what_to_do_now.map((act, i) => (
                  <li key={i} className={`flex items-start gap-2 text-slate-800 dark:text-slate-200 ${largeText ? "text-base" : "text-sm"}`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-2" />
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
