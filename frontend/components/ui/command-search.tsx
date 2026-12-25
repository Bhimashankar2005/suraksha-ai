"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  MessageSquareWarning,
  Link2,
  FileSearch,
  Mic,
  Video,
  EyeOff,
  Bot,
  Users,
  Radio,
  Lock,
  UserCheck,
  HeartHandshake,
  GraduationCap,
  Bell,
  User,
  Settings,
  PhoneCall,
  LayoutDashboard,
  ArrowRight,
  ShieldAlert,
  X
} from "lucide-react";
import { Dialog } from "./dialog";

interface SearchEntry {
  title: string;
  category: "OVERVIEW" | "AI PROTECTION" | "INTELLIGENCE" | "PERSONAL SAFETY" | "LEARNING" | "ACCOUNT" | "EMERGENCY";
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  keywords: string;
}

const SEARCH_INDEX: SearchEntry[] = [
  {
    title: "Dashboard Overview",
    category: "OVERVIEW",
    href: "/dashboard",
    icon: LayoutDashboard,
    keywords: "metrics scans activity overview stats home",
  },
  {
    title: "AI Scam Message Detection",
    category: "AI PROTECTION",
    href: "/scam-detection",
    icon: MessageSquareWarning,
    keywords: "sms whatsapp message telegram kyc lottery loan fraud",
  },
  {
    title: "Phishing URL Scanner",
    category: "AI PROTECTION",
    href: "/url-scanner",
    icon: Link2,
    keywords: "link url domain website bank sbi ssrf homoglyph",
  },
  {
    title: "Screenshot & Payment Receipt Scanner",
    category: "AI PROTECTION",
    href: "/screenshot-scanner",
    icon: FileSearch,
    keywords: "ocr image receipt phonepe gpay paytm utr fake payment",
  },
  {
    title: "Voice & Call Scam Analysis",
    category: "AI PROTECTION",
    href: "/voice-analysis",
    icon: Mic,
    keywords: "audio voice call speech digital arrest deepfake recording",
  },
  {
    title: "Deepfake & Media Forensics",
    category: "AI PROTECTION",
    href: "/deepfake-analysis",
    icon: Video,
    keywords: "photo picture video ela synthetic ai face morphing",
  },
  {
    title: "Personal Data & PII Redactor",
    category: "AI PROTECTION",
    href: "/privacy-protection",
    icon: EyeOff,
    keywords: "aadhaar pan phone card masking privacy redactor",
  },
  {
    title: "Multilingual AI Cyber Assistant",
    category: "INTELLIGENCE",
    href: "/assistant",
    icon: Bot,
    keywords: "chat bot help guidance kannada hindi english ask",
  },
  {
    title: "Community Threat Reports",
    category: "INTELLIGENCE",
    href: "/community-reports",
    icon: Users,
    keywords: "report submit scam crowdsource verify alerts",
  },
  {
    title: "Threat Intelligence Map",
    category: "INTELLIGENCE",
    href: "/threat-map",
    icon: Radio,
    keywords: "intel broadcast advisories verified public feed map states heatmap",
  },
  {
    title: "Unified Advanced Search",
    category: "INTELLIGENCE",
    href: "/search",
    icon: Search,
    keywords: "search find query scans evidence records lessons index",
  },
  {
    title: "Cybercrime Evidence Vault",
    category: "PERSONAL SAFETY",
    href: "/evidence-vault",
    icon: Lock,
    keywords: "sha256 hash files fir dossier police court evidence",
  },
  {
    title: "Family Safety Center",
    category: "PERSONAL SAFETY",
    href: "/family-safety",
    icon: Users,
    keywords: "emergency family contact alert dispatch sos circle guardian",
  },
  {
    title: "Offline Safety Center & PWA",
    category: "PERSONAL SAFETY",
    href: "/offline-safety",
    icon: ShieldAlert,
    keywords: "offline pwa install emergency playbook numbers 1930 without internet",
  },
  {
    title: "Senior Citizen Digital Safety",
    category: "PERSONAL SAFETY",
    href: "/senior-protection",
    icon: UserCheck,
    keywords: "elderly senior large text voice scam simulator pension",
  },
  {
    title: "Women's Digital Safety & Anti-Harassment",
    category: "PERSONAL SAFETY",
    href: "/women-safety",
    icon: HeartHandshake,
    keywords: "harassment stalking blackmail extortion ncw contacts",
  },
  {
    title: "Emergency Trusted Contacts",
    category: "PERSONAL SAFETY",
    href: "/family-safety",
    icon: PhoneCall,
    keywords: "emergency family contact alert dispatch sos",
  },
  {
    title: "Cyber Defense Academy",
    category: "LEARNING",
    href: "/cyber-awareness",
    icon: GraduationCap,
    keywords: "courses quiz lessons learn education xp badges",
  },
  {
    title: "In-App Notifications",
    category: "ACCOUNT",
    href: "/notifications",
    icon: Bell,
    keywords: "alerts updates news reports unread",
  },
  {
    title: "My Profile & Security",
    category: "ACCOUNT",
    href: "/profile",
    icon: User,
    keywords: "account name phone password language settings",
  },
  {
    title: "System & Accessibility Settings",
    category: "ACCOUNT",
    href: "/settings",
    icon: Settings,
    keywords: "preferences cache senior mode speech rate",
  },
  {
    title: "National Cyber Helpline (1930)",
    category: "EMERGENCY",
    href: "tel:1930",
    icon: PhoneCall,
    keywords: "1930 emergency phone police golden hour call",
  },
];

export interface CommandSearchProps {
  open: boolean;
  onClose: () => void;
}

export function CommandSearch({ open, onClose }: CommandSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Global keyboard shortcut: Ctrl+K or Meta+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (open) onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const filtered = query.trim()
    ? SEARCH_INDEX.filter(
        (item) =>
          item.title.toLowerCase().includes(query.toLowerCase()) ||
          item.keywords.toLowerCase().includes(query.toLowerCase()) ||
          item.category.toLowerCase().includes(query.toLowerCase())
      )
    : SEARCH_INDEX;

  const handleSelect = (item: SearchEntry) => {
    onClose();
    if (item.href.startsWith("tel:")) {
      window.location.href = item.href;
    } else {
      router.push(item.href);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Enter" && filtered[selectedIndex]) {
      e.preventDefault();
      handleSelect(filtered[selectedIndex]);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xl" className="p-0 overflow-hidden">
      {/* Search Bar Input */}
      <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#101827]">
        <Search className="w-5 h-5 text-emerald-500 shrink-0" />
        <input
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedIndex(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search all tools, threats, or emergency helplines... (e.g. UPI, KYC, 1930)"
          className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-200 dark:bg-white/10 rounded-md">
          ESC
        </kbd>
      </div>

      {/* Results List */}
      <div className="max-h-80 overflow-y-auto p-2 space-y-1">
        {query.trim() && (
          <button
            onClick={() => {
              onClose();
              router.push(`/search?q=${encodeURIComponent(query.trim())}`);
            }}
            className="w-full flex items-center justify-between p-3 rounded-xl text-left bg-emerald-950/30 hover:bg-emerald-900/40 border border-emerald-500/30 text-emerald-300 transition text-xs sm:text-sm mb-1"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
                <Search className="w-4 h-4 shrink-0" />
              </div>
              <div>
                <div className="font-semibold text-slate-100">
                  Search &quot;{query}&quot; in Unified Index
                </div>
                <div className="text-[10px] text-emerald-400/80">
                  Scans, Evidence Vault, Community Reports & Academy
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-emerald-400" />
          </button>
        )}

        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No quick navigation matches found for &quot;{query}&quot;. Try the Unified Search option above.
          </div>
        ) : (
          filtered.map((item, idx) => {
            const Icon = item.icon;
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={item.title}
                onClick={() => handleSelect(item)}
                onMouseEnter={() => setSelectedIndex(idx)}
                className={`w-full flex items-center justify-between p-3 rounded-xl text-left transition-all text-xs sm:text-sm ${
                  isSelected
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-500/30"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent"
                }`}
              >
                <div className="flex items-center gap-3 truncate">
                  <div className={`p-2 rounded-lg ${isSelected ? "bg-emerald-500 text-slate-950" : "bg-slate-100 dark:bg-white/5 text-slate-400"}`}>
                    <Icon className="w-4 h-4 shrink-0" />
                  </div>
                  <div className="truncate">
                    <div className="truncate">{item.title}</div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                      {item.category}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-slate-400 shrink-0">
                  <span className="text-[11px] hidden sm:inline-block">Jump</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Footer shortcut helper */}
      <div className="px-4 py-2 border-t border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-[#101827] text-[11px] text-slate-400 flex items-center justify-between">
        <span>Tip: Press &uarr;&darr; to navigate, Enter to select</span>
        <span className="text-emerald-500 font-medium">SURAKSHA AI Quick Search</span>
      </div>
    </Dialog>
  );
}

