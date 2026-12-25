"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  ShieldAlert,
  Search,
  MessageSquareWarning,
  Link2,
  FileSearch,
  Mic,
  Video,
  EyeOff,
  PhoneCall,
  ExternalLink,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  ArrowUpRight,
  RefreshCw,
  Radio,
  Lightbulb,
  Shield,
  Copy,
  Check,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import {
  fetchUserDashboard,
  UserDashboardData,
  fetchThreatAlerts,
  ThreatAlertItem,
} from "@/lib/api";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  Button,
  Skeleton,
  EmptyState,
  Alert,
} from "@/components/ui";

const QUICK_ACTIONS = [
  {
    title: "Scan Suspicious Message",
    description: "Analyze SMS, WhatsApp, and Telegram messages for phishing, lottery, and bank KYC extortion.",
    href: "/scam-detection",
    icon: MessageSquareWarning,
    cta: "Scan Message",
    accent: "emerald" as const,
  },
  {
    title: "Check Website Safety",
    description: "Audit URLs against 23+ Indian bank lookalikes, typosquatting domains, and SSRF exploits.",
    href: "/url-scanner",
    icon: Link2,
    cta: "Audit URL",
    accent: "cyan" as const,
  },
  {
    title: "Verify Payment Screenshot",
    description: "Detect forged Google Pay/PhonePe receipts and validate 12-digit UPI UTR transaction numbers.",
    href: "/screenshot-scanner",
    icon: FileSearch,
    cta: "Verify Receipt",
    accent: "amber" as const,
  },
  {
    title: "Analyze Suspicious Voice",
    description: "Live call audio dictation & acoustic neural forensics for Digital Arrest or family emergency scams.",
    href: "/voice-analysis",
    icon: Mic,
    cta: "Analyze Voice",
    accent: "emerald" as const,
  },
  {
    title: "Detect Deepfake Media",
    description: "Inspect portraits & videos with Error Level Analysis (ELA) and facial luminance variance.",
    href: "/deepfake-analysis",
    icon: Video,
    cta: "Inspect Media",
    accent: "cyan" as const,
  },
  {
    title: "Protect Personal Information",
    description: "Automatically mask sensitive Aadhaar (12-digit), PAN, phone numbers, and payment cards.",
    href: "/privacy-protection",
    icon: EyeOff,
    cta: "Redact PII",
    accent: "amber" as const,
  },
];

const SAFETY_RECOMMENDATIONS = [
  {
    title: "Never Enter UPI PIN to Receive Money",
    description:
      "UPI PIN is required exclusively for outgoing debit payments. If anyone claims you must enter your PIN to claim cashback, an OLX buyer deposit, or a lottery prize, it is 100% a fraud.",
    tag: "Financial Safety",
  },
  {
    title: "The Golden Hour 1930 Rule",
    description:
      "If you fall victim to financial cyber fraud, report immediately within the first 2-3 hours via Helpline 1930 or cybercrime.gov.in. Authorities can freeze fraudulent beneficiary bank accounts before cash is withdrawn.",
    tag: "Emergency Protocol",
  },
  {
    title: "Digital Arrest Video Call Scam",
    description:
      "Law enforcement (CBI, ED, Cyber Police, Customs) never conducts judicial proceedings, issues arrest warrants, or demands money transfers over WhatsApp or Skype video calls.",
    tag: "Impersonation",
  },
  {
    title: "Inspect Bank Domain Extensions",
    description:
      "Legitimate Indian banks use secure root domains (.sbi, .bank.in, or registered .com). Never enter net banking credentials on links ending in .xyz, .top, .buzz, or raw IP addresses.",
    tag: "Phishing Defense",
  },
];

export default function UserDashboardPage() {
  const { user, token } = useAuth();
  const [data, setData] = useState<UserDashboardData | null>(null);
  const [alerts, setAlerts] = useState<ThreatAlertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedHelpline, setCopiedHelpline] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashData, alertItems] = await Promise.all([
        fetchUserDashboard(token || undefined).catch((err) => {
          console.warn("User dashboard API error, using baseline:", err);
          return {
            total_scans: 0,
            suspicious_detections: 0,
            submitted_reports: 0,
            pending_reports: 0,
            verified_reports: 0,
            recent_activity: [],
            notifications: [],
          } as UserDashboardData;
        }),
        fetchThreatAlerts().catch((err) => {
          console.warn("Threat alerts API error:", err);
          return [] as ThreatAlertItem[];
        }),
      ]);

      setData(dashData);
      setAlerts(alertItems.slice(0, 4));
    } catch (err: any) {
      setError(err.message || "Failed to load cybersecurity telemetry.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const copyHelpline = () => {
    navigator.clipboard.writeText("1930");
    setCopiedHelpline(true);
    setTimeout(() => setCopiedHelpline(false), 2500);
  };

  // Safe scans calculation based on real backend numbers
  const totalScans = data?.total_scans ?? 0;
  const threatsDetected = data?.suspicious_detections ?? 0;
  const safeScans = Math.max(0, totalScans - threatsDetected);
  const communityAlerts = data?.verified_reports ?? alerts.length;

  const getPersonalizedSafetyMessage = () => {
    if (totalScans === 0) {
      return "You have not performed any threat scans yet. Test your messages, links, or receipts below to verify your digital safety.";
    }
    if (threatsDetected > 0) {
      return `Attention: ${threatsDetected} suspicious detection(s) found in your recent activity. Review flagged items and consider filing a report.`;
    }
    return "All systems clear. Your recent scans showed zero high-risk indicators. Continue maintaining strong cyber hygiene.";
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto w-full">
      {/* 1. Welcome Section */}
      <div className="relative overflow-hidden p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-white/10 bg-gradient-to-r from-white via-slate-50 to-emerald-50/30 dark:from-[#080D18] dark:via-[#101827] dark:to-emerald-950/20 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>SURAKSHA AI Protection Engine: Active (Local &amp; Explainable)</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Welcome back, {user?.full_name || "Citizen Defender"}!
            </h1>

            <p className="text-sm sm:text-base font-semibold text-emerald-600 dark:text-emerald-400">
              Your digital safety starts here.
            </p>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              {getPersonalizedSafetyMessage()}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={loadDashboard}
              loading={loading}
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Refresh
            </Button>

            <Link href="/scam-detection">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Search className="w-3.5 h-3.5" />}
              >
                Quick Scam Scan
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Error Callout */}
      {error && (
        <Alert variant="danger" title="Telemetry Sync Issue" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* 2. Security Overview (4 Real Statistics Cards) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Security Overview
          </h2>
          <span className="text-xs text-slate-400">Source: Local SQLite Audit Trail</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Skeleton height={110} className="rounded-2xl" />
            <Skeleton height={110} className="rounded-2xl" />
            <Skeleton height={110} className="rounded-2xl" />
            <Skeleton height={110} className="rounded-2xl" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Scans */}
            <Card hoverEffect className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Total Scans
                </span>
                <div className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300">
                  <Search className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black font-mono mt-2 text-slate-900 dark:text-white">
                {totalScans}
              </div>
              <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                <span>Messages, URLs, Media &amp; Audio</span>
              </div>
            </Card>

            {/* Threats Detected */}
            <Card hoverEffect borderAccent={threatsDetected > 0 ? "red" : "none"} className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Threats Detected
                </span>
                <div className="p-2 rounded-xl bg-red-500/10 text-red-500">
                  <AlertTriangle className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black font-mono mt-2 text-red-500 dark:text-red-400">
                {threatsDetected}
              </div>
              <div className="text-[11px] text-red-500/80 mt-1 flex items-center gap-1 font-medium">
                <span>Risk score &ge; 50/100</span>
              </div>
            </Card>

            {/* Safe Scans */}
            <Card hoverEffect borderAccent="emerald" className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Safe Scans
                </span>
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black font-mono mt-2 text-emerald-600 dark:text-emerald-400">
                {safeScans}
              </div>
              <div className="text-[11px] text-emerald-600/80 dark:text-emerald-400/80 mt-1">
                <span>Verified clean content</span>
              </div>
            </Card>

            {/* Community Alerts */}
            <Card hoverEffect borderAccent="amber" className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Community Alerts
                </span>
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
                  <Radio className="w-4 h-4 animate-pulse" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black font-mono mt-2 text-amber-600 dark:text-amber-400">
                {communityAlerts}
              </div>
              <div className="text-[11px] text-amber-600/80 dark:text-amber-400/80 mt-1">
                <span>Verified community warnings</span>
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* 3. Quick Protection Actions (6 Visually Attractive Cards) */}
      <div className="space-y-4">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Quick Protection Actions
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Instant explainable threat assessment across your communications, links, and transactions.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.title} href={action.href} className="group block h-full">
                <Card
                  hoverEffect
                  className="p-5 h-full flex flex-col justify-between group-hover:border-emerald-500/40 dark:group-hover:border-emerald-500/30"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center transition-transform group-hover:scale-105">
                        <Icon className="w-5 h-5" />
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 transition-colors" />
                    </div>

                    <div>
                      <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors">
                        {action.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                        {action.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex items-center text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <span>{action.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-1" />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Two-Column Layout: Threat Intelligence & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 4. Threat Intelligence Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Threat Intelligence
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Verified community threat alerts from the public registry.
              </p>
            </div>
            <Link
              href="/community-reports"
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <Card className="divide-y divide-slate-100 dark:divide-white/5 overflow-hidden">
            {loading ? (
              <div className="p-4 space-y-3">
                <Skeleton height={50} className="rounded-xl" />
                <Skeleton height={50} className="rounded-xl" />
                <Skeleton height={50} className="rounded-xl" />
              </div>
            ) : alerts.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No Active Threat Alerts"
                  description="All verified community threats have been remediated or none reported recently."
                  action={
                    <Link href="/community-reports">
                      <Button variant="outline" size="sm">
                        Submit a Scam Report
                      </Button>
                    </Link>
                  }
                />
              </div>
            ) : (
              alerts.map((alert) => (
                <div key={alert.threat_id} className="p-4 flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          alert.threat_level === "CRITICAL"
                            ? "danger"
                            : alert.threat_level === "HIGH"
                            ? "warning"
                            : "info"
                        }
                        size="sm"
                        dot
                      >
                        {alert.threat_level}
                      </Badge>
                      <span className="text-[10px] font-mono text-slate-400">
                        {alert.indicator_type}
                      </span>
                    </div>

                    <div className="font-mono text-xs font-bold text-slate-900 dark:text-white truncate">
                      {alert.indicator_value}
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                      {alert.description}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Verified</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      {alert.incident_count} reports
                    </div>
                  </div>
                </div>
              ))
            )}
          </Card>
        </div>

        {/* 5. Recent Activity Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Recent Activity
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Your authenticated scan history and submitted reports.
              </p>
            </div>
          </div>

          <Card className="divide-y divide-slate-100 dark:divide-white/5 overflow-hidden">
            {loading ? (
              <div className="p-4 space-y-3">
                <Skeleton height={50} className="rounded-xl" />
                <Skeleton height={50} className="rounded-xl" />
                <Skeleton height={50} className="rounded-xl" />
              </div>
            ) : !data?.recent_activity || data.recent_activity.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No Recent Scans"
                  description="When you scan messages, links, receipts, or audio, your activity timeline will appear here."
                  action={
                    <Link href="/scam-detection">
                      <Button variant="primary" size="sm">
                        Start First Scan
                      </Button>
                    </Link>
                  }
                />
              </div>
            ) : (
              data.recent_activity.slice(0, 5).map((act) => (
                <div key={act.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center shrink-0">
                      {act.activity_type === "SCAM_MESSAGE" && (
                        <MessageSquareWarning className="w-4 h-4 text-emerald-500" />
                      )}
                      {act.activity_type === "URL_SCAN" && <Link2 className="w-4 h-4 text-cyan-500" />}
                      {act.activity_type === "COMMUNITY_REPORT" && (
                        <Radio className="w-4 h-4 text-amber-500" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {act.title}
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(act.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {act.risk_level && (
                      <Badge
                        variant={
                          act.risk_level === "CRITICAL"
                            ? "danger"
                            : act.risk_level === "SUSPICIOUS"
                            ? "warning"
                            : "success"
                        }
                        size="sm"
                      >
                        {act.risk_level}
                      </Badge>
                    )}
                    {act.status && (
                      <Badge variant="default" size="sm">
                        {act.status}
                      </Badge>
                    )}
                  </div>
                </div>
              ))
            )}
          </Card>
        </div>
      </div>

      {/* 6. Safety Recommendations */}
      <div className="space-y-4">
        <div>
          <div className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Actionable Cyber Defense Recommendations
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Practical guidelines to avoid falling victim to emerging Indian financial and digital frauds.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SAFETY_RECOMMENDATIONS.map((rec) => (
            <Card key={rec.title} className="p-5 flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <Badge variant="default" size="sm">
                  {rec.tag}
                </Badge>
                <h3 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white leading-tight">
                  {rec.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {rec.description}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* 7. Emergency Assistance Section */}
      <div className="p-6 sm:p-8 rounded-3xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent dark:bg-amber-950/20">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold">
              <PhoneCall className="w-3.5 h-3.5 animate-pulse" />
              <span>Statutory Emergency Assistance</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              Defrauded or Harassed Online? Take Immediate Action.
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              If an unauthorized financial transaction just occurred, reporting via Helpline{" "}
              <strong className="text-amber-600 dark:text-amber-400">1930</strong> within the{" "}
              <strong>Golden Hour (first 2-3 hours)</strong> allows banks to freeze the fraudster&apos;s account.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* 1930 Helpline Button */}
            <a href="tel:1930">
              <Button
                variant="warning"
                size="md"
                leftIcon={<PhoneCall className="w-4 h-4" />}
              >
                Call 1930 Helpline
              </Button>
            </a>

            {/* Copy Button */}
            <Button
              variant="outline"
              size="md"
              onClick={copyHelpline}
              leftIcon={copiedHelpline ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
            >
              {copiedHelpline ? "Copied 1930" : "Copy 1930"}
            </Button>

            {/* Official Portal Link */}
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button
                variant="secondary"
                size="md"
                rightIcon={<ExternalLink className="w-4 h-4" />}
              >
                cybercrime.gov.in
              </Button>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
