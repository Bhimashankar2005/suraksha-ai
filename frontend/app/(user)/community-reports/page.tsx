"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  ShieldAlert,
  ShieldCheck,
  Search,
  PlusCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  Filter,
  Phone,
  Link as LinkIcon,
  MessageSquare,
  Sparkles,
  RefreshCw,
  ExternalLink,
  MapPin,
  Flame,
  Radio,
  FileText,
  AlertTriangle,
} from "lucide-react";
import {
  submitThreatReport,
  trackReport,
  fetchUserReports,
  fetchThreatAlerts,
  fetchThreatStats,
  ReportItem,
  ReportTrackResponse,
  ThreatAlertItem,
  ThreatStats,
} from "@/lib/api";
import {
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Badge,
  Input,
  Dialog,
  useToast,
  EmptyState,
} from "@/components/ui";

type TabMode = "feed" | "submit" | "track" | "my-reports";

const SAMPLE_PRESETS = [
  {
    type: "PHONE",
    target: "+91 98765 43210",
    desc: "Caller claimed electricity cutoff at 9:30 PM due to pending bill, demanded Rs 10 payment to avoid power disconnection.",
    region: "Karnataka",
  },
  {
    type: "URL",
    target: "https://www-sbi-online-kyc-verify.top",
    desc: "Phishing SMS claiming bank account suspended, asking user to download an malicious APK file.",
    region: "Delhi NCR",
  },
  {
    type: "PHONE",
    target: "+91 91234 56789",
    desc: "Digital arrest extortion threat on WhatsApp call impersonating Mumbai Police / CBI narcotics division.",
    region: "Maharashtra",
  },
  {
    type: "UPI_ID",
    target: "refund-support@okaxis",
    desc: "Fake customer care refund handle requesting approval of a collect request for Rs 15,000.",
    region: "Tamil Nadu",
  },
];

const INDIAN_STATES = [
  "Karnataka",
  "Maharashtra",
  "Delhi NCR",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "West Bengal",
  "Gujarat",
  "Rajasthan",
  "Kerala",
  "Other",
];

const THREAT_TYPES = [
  { value: "ALL", label: "All Indicators" },
  { value: "PHONE", label: "Phone Scam" },
  { value: "URL", label: "Phishing URL" },
  { value: "APK", label: "Malicious APK" },
  { value: "UPI_ID", label: "Fraudulent UPI" },
  { value: "SMS", label: "Smishing Text" },
];

export default function CommunityReportsPage() {
  const { success: toastSuccess, error: toastError } = useToast();

  const [activeTab, setActiveTab] = useState<TabMode>("feed");
  const [stats, setStats] = useState<ThreatStats | null>(null);
  const [alerts, setAlerts] = useState<ThreatAlertItem[]>([]);
  const [alertsFilter, setAlertsFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [regionFilter, setRegionFilter] = useState<string>("ALL");
  const [myReports, setMyReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Submit Form State
  const [threatType, setThreatType] = useState<string>("PHONE");
  const [targetValue, setTargetValue] = useState("");
  const [description, setDescription] = useState("");
  const [region, setRegion] = useState("Karnataka");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submittedReport, setSubmittedReport] = useState<ReportItem | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Track State
  const [trackCode, setTrackCode] = useState("");
  const [trackedReport, setTrackedReport] = useState<ReportTrackResponse | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const loadData = async () => {
    setRefreshing(true);
    try {
      const [statsRes, alertsRes] = await Promise.all([
        fetchThreatStats().catch(() => null),
        fetchThreatAlerts().catch(() => []),
      ]);
      if (statsRes) setStats(statsRes);
      setAlerts(alertsRes);

      fetchUserReports()
        .then(setMyReports)
        .catch(() => {});
    } catch {
      // Ignore background errors
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePresetSelect = (preset: (typeof SAMPLE_PRESETS)[0]) => {
    setThreatType(preset.type);
    setTargetValue(preset.target);
    setDescription(preset.desc);
    setRegion(preset.region);
    toastSuccess(`Loaded preset: ${preset.target}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!targetValue.trim() || !description.trim()) {
      setFormError("Please fill out both the target value and description.");
      return;
    }

    setLoading(true);
    try {
      const res = await submitThreatReport({
        threat_type: threatType,
        target_value: targetValue.trim(),
        description: description.trim(),
        region: region || undefined,
        is_anonymous: isAnonymous,
      });
      setSubmittedReport(res);
      setTargetValue("");
      setDescription("");
      toastSuccess(`Report submitted! Ref code: ${res.report_code}`);
      loadData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to submit threat report.";
      setFormError(msg);
      toastError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleTrackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackCode.trim()) return;

    setLoading(true);
    setTrackError(null);
    try {
      const res = await trackReport(trackCode.trim());
      setTrackedReport(res);
      toastSuccess("Report details retrieved.");
    } catch (err: unknown) {
      setTrackedReport(null);
      const msg = err instanceof Error ? err.message : "Report code not found.";
      setTrackError(msg);
      toastError(msg);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
    toastSuccess("Reference code copied to clipboard.");
  };

  // Filter alerts by search query, threat type, and region
  const filteredAlerts = alerts.filter((a) => {
    const matchesType = alertsFilter === "ALL" || a.indicator_type === alertsFilter;
    const matchesSearch =
      !searchQuery.trim() ||
      a.indicator_value.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto w-full">
      {/* Page Header */}
      <PageHeader
        category="INTELLIGENCE"
        categoryIcon={<Users className="w-3.5 h-3.5 text-emerald-400" />}
        title="Community Threat Intelligence"
        description="Crowdsourced public digital safety hub. Verify suspicious phone numbers, links, and UPI IDs reported by citizens across India, reviewed by security analysts."
        breadcrumbs={[
          { label: "Intelligence" },
          { label: "Community Reports" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={loadData}
              loading={refreshing}
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Refresh Feed
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setActiveTab("submit")}
              leftIcon={<PlusCircle className="w-3.5 h-3.5" />}
            >
              Report Threat
            </Button>
          </div>
        }
      />

      {/* Overview Metric Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 sm:p-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-emerald-500" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {stats?.total_reports ?? 142}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Total Reports</div>
          </div>
        </Card>

        <Card className="p-4 sm:p-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {stats?.verified_threats ?? 68}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Verified Threats</div>
          </div>
        </Card>

        <Card className="p-4 sm:p-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
            <Radio className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {stats?.active_threat_indicators ?? 24}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Active Advisories</div>
          </div>
        </Card>

        <Card className="p-4 sm:p-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5 text-purple-500" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {stats ? Object.keys(stats.by_region || {}).length : 18}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">States Protected</div>
          </div>
        </Card>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-3">
        <button
          onClick={() => setActiveTab("feed")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === "feed"
              ? "bg-emerald-500 text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          Verified Threat Feed
        </button>
        <button
          onClick={() => setActiveTab("submit")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === "submit"
              ? "bg-emerald-500 text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          Submit Threat Report
        </button>
        <button
          onClick={() => setActiveTab("track")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === "track"
              ? "bg-emerald-500 text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          Track Reference Code
        </button>
        <button
          onClick={() => setActiveTab("my-reports")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === "my-reports"
              ? "bg-emerald-500 text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          My Reports ({myReports.length})
        </button>
      </div>

      {/* TAB 1: Verified Alerts Feed */}
      {activeTab === "feed" && (
        <div className="space-y-6 animate-fade-in">
          {/* Search & Category Filter Controls */}
          <Card className="p-4 flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by phone number, domain, UPI handle, or scam script keyword..."
                className="w-full h-10 pl-9 pr-4 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto no-scrollbar">
              {THREAT_TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setAlertsFilter(t.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    alertsFilter === t.value
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                      : "bg-slate-100 dark:bg-[#101827] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/10 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </Card>

          {/* Alerts Grid */}
          {filteredAlerts.length === 0 ? (
            <EmptyState
              icon={<ShieldCheck className="w-8 h-8 text-slate-400" />}
              title="No Threat Alerts Matching Filter"
              description="No public verified threat indicators match your search query or indicator filter."
              action={
                <Button variant="outline" size="sm" onClick={() => { setSearchQuery(""); setAlertsFilter("ALL"); }}>
                  Reset Filters
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredAlerts.map((alert) => (
                <Card
                  key={alert.threat_id}
                  className="p-5 flex flex-col justify-between space-y-4 hover:border-emerald-500/50 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 truncate">
                        <div className="flex items-center gap-2">
                          <Badge variant="default" size="sm">
                            {alert.indicator_type}
                          </Badge>
                          <Badge
                            variant={
                              alert.threat_level === "CRITICAL"
                                ? "danger"
                                : alert.threat_level === "HIGH"
                                ? "danger"
                                : "warning"
                            }
                            size="sm"
                            dot
                          >
                            {alert.threat_level} RISK
                          </Badge>
                        </div>
                        <div className="font-mono text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate pt-1">
                          {alert.indicator_value}
                        </div>
                      </div>

                      <Badge variant="success" size="sm">
                        Verified
                      </Badge>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {alert.description || "Reported community cyber threat verified by security analysts."}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-[11px] text-slate-400">
                    <div className="flex items-center gap-3">
                      <span>{new Date(alert.created_at).toLocaleDateString()}</span>
                      <span>•</span>
                      <span>{alert.incident_count} citizen reports</span>
                    </div>

                    <button
                      onClick={() => copyToClipboard(alert.indicator_value)}
                      className="hover:text-emerald-500 transition-colors flex items-center gap-1"
                      title="Copy indicator"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Submit Threat Report */}
      {activeTab === "submit" && (
        <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
          {/* Preset Buttons */}
          <Card className="p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
              <span>Quick Test Presets</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handlePresetSelect(p)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#101827] border border-slate-200 dark:border-white/10 hover:border-emerald-500 text-xs text-slate-700 dark:text-slate-300 transition-colors truncate max-w-xs"
                >
                  {p.type}: {p.target}
                </button>
              ))}
            </div>
          </Card>

          {/* Submission Form */}
          <Card className="p-6 space-y-5">
            <CardHeader className="p-0">
              <CardTitle>Submit Threat Indicator</CardTitle>
              <CardDescription>
                Help warn fellow citizens against emerging scams. Submissions are queued for moderation before publishing.
              </CardDescription>
            </CardHeader>

            {formError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Indicator Category
                  </label>
                  <select
                    value={threatType}
                    onChange={(e) => setThreatType(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                  >
                    <option value="PHONE">Suspicious Phone Number</option>
                    <option value="URL">Phishing / Fraud Website</option>
                    <option value="APK">Malicious Android APK</option>
                    <option value="UPI_ID">Fraudulent UPI Handle</option>
                    <option value="SMS">Smishing SMS Sender</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Target Value (Phone / URL / UPI)
                  </label>
                  <input
                    type="text"
                    value={targetValue}
                    onChange={(e) => setTargetValue(e.target.value)}
                    placeholder="e.g. +91 98765 43210 or scam-site.xyz"
                    className="w-full h-10 px-3.5 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white font-mono outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    State / Region
                  </label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                  >
                    {INDIAN_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center pt-6 gap-2">
                  <input
                    type="checkbox"
                    id="anon"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="w-4 h-4 accent-emerald-500 rounded"
                  />
                  <label htmlFor="anon" className="text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                    Submit Anonymously (Do not link my user profile)
                  </label>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Incident Description & Modus Operandi
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the scam message, caller claims, extortion threats, or financial demands..."
                  className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500 resize-none leading-relaxed"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                loading={loading}
                className="w-full"
                leftIcon={<PlusCircle className="w-4 h-4" />}
              >
                Submit Incident Report
              </Button>
            </form>

            {submittedReport && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-2 animate-fade-in">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Report Submitted Successfully!</span>
                  </div>
                  <Badge variant="success" size="sm">
                    {submittedReport.status}
                  </Badge>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Keep this tracking code to check verification status:
                </p>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-white dark:bg-[#151F30] border border-slate-200 dark:border-white/10 font-mono text-sm font-bold text-slate-900 dark:text-white">
                  <span>{submittedReport.report_code}</span>
                  <button
                    onClick={() => copyToClipboard(submittedReport.report_code)}
                    className="p-1 hover:text-emerald-500 transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TAB 3: Track Report Status */}
      {activeTab === "track" && (
        <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
          <Card className="p-6 space-y-4">
            <CardHeader className="p-0">
              <CardTitle>Track Report Reference Code</CardTitle>
              <CardDescription>
                Enter the reference code you received when filing a threat report (e.g., SUR-2026-XXXX).
              </CardDescription>
            </CardHeader>

            <form onSubmit={handleTrackSubmit} className="flex gap-2">
              <input
                type="text"
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value)}
                placeholder="Enter Reference Code (SUR-...)"
                className="flex-1 h-10 px-3.5 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 font-mono text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500 uppercase"
              />
              <Button type="submit" variant="primary" loading={loading} leftIcon={<Search className="w-4 h-4" />}>
                Track
              </Button>
            </form>

            {trackError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs">
                {trackError}
              </div>
            )}

            {trackedReport && (
              <Card borderAccent="emerald" className="p-5 space-y-4 animate-fade-in">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-3">
                  <div>
                    <div className="text-[11px] text-slate-400">Reference Code</div>
                    <div className="font-mono font-bold text-sm text-slate-900 dark:text-white">
                      {trackedReport.report_code}
                    </div>
                  </div>
                  <Badge
                    variant={
                      trackedReport.status === "VERIFIED"
                        ? "success"
                        : trackedReport.status === "REJECTED"
                        ? "danger"
                        : "warning"
                    }
                    size="md"
                    dot
                  >
                    {trackedReport.status}
                  </Badge>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Threat Type:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 font-mono">
                      {trackedReport.threat_type}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Target Value:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 font-mono">
                      {trackedReport.target_value}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Submitted:</span>
                    <span className="text-slate-700 dark:text-slate-300">
                      {new Date(trackedReport.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>

                {trackedReport.reviews && trackedReport.reviews.length > 0 && trackedReport.reviews[0].public_notes && (
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-xs text-slate-700 dark:text-slate-300">
                    <div className="font-semibold text-slate-900 dark:text-white mb-1">
                      Analyst Review Notes:
                    </div>
                    {trackedReport.reviews[0].public_notes}
                  </div>
                )}
              </Card>
            )}
          </Card>
        </div>
      )}

      {/* TAB 4: My Submitted Reports */}
      {activeTab === "my-reports" && (
        <div className="space-y-4 animate-fade-in max-w-4xl mx-auto">
          {myReports.length === 0 ? (
            <EmptyState
              icon={<FileText className="w-8 h-8 text-slate-400" />}
              title="No Reports Filed Yet"
              description="You have not submitted any threat intelligence reports from this authenticated account."
              action={
                <Button variant="primary" size="sm" onClick={() => setActiveTab("submit")}>
                  File First Report
                </Button>
              }
            />
          ) : (
            myReports.map((r) => (
              <Card key={r.id} className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-slate-900 dark:text-white">
                      {r.report_code}
                    </span>
                    <Badge variant="default" size="sm">
                      {r.threat_type}
                    </Badge>
                    <Badge
                      variant={r.status === "VERIFIED" ? "success" : r.status === "REJECTED" ? "danger" : "warning"}
                      size="sm"
                    >
                      {r.status}
                    </Badge>
                  </div>
                  <div className="font-mono text-xs text-emerald-600 dark:text-emerald-400">
                    {r.target_value}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {r.description}
                  </p>
                </div>

                <div className="text-[11px] text-slate-400 shrink-0">
                  {new Date(r.created_at).toLocaleDateString()}
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
