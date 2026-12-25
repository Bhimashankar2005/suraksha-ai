"use client";

import React, { useState } from "react";
import {
  Link2,
  Sparkles,
  Search,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Unlock,
  Server,
  Globe,
  Radio,
  Send,
  Trash2,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { API_BASE_URL } from "@/lib/api";
import {
  PageHeader,
  Card,
  Button,
  Input,
  Badge,
  RiskGauge,
  EmptyState,
  Alert,
  Dialog,
  useToast,
} from "@/components/ui";

const PRESET_URLS = [
  {
    label: "Bank Lookalike (.xyz)",
    url: "http://onlinesbi-pan-kyc.xyz/login.html",
  },
  {
    label: "Raw IP Phishing Host",
    url: "http://185.199.110.153/update-pan.php",
  },
  {
    label: "Shortened Link Mask",
    url: "https://bit.ly/bank-offer-update",
  },
  {
    label: "Legitimate SBI Portal",
    url: "https://onlinesbi.sbi/portal",
  },
  {
    label: "National Cybercrime Portal",
    url: "https://cybercrime.gov.in/",
  },
];

interface UrlScanResult {
  id: string;
  url: string;
  domain: string;
  risk_score: number;
  risk_level: string;
  is_ip_host: boolean;
  has_ssl: boolean;
  is_shortened: boolean;
  lookalike_target?: string | null;
  matched_indicators: Array<{
    rule: string;
    description: string;
    weight: number;
  }>;
  analysis_details: {
    protocol?: string;
    has_ssl?: boolean;
    tld?: string;
    subdomains_count?: number;
    is_ip_host?: boolean;
    is_shortened?: boolean;
    detected_keywords?: string[];
    matched_brand?: string | null;
    ssrf_blocked?: boolean;
  };
  explanation: string;
  recommendations: string[];
  created_at: string;
}

export default function UrlScannerPage() {
  const { token } = useAuth();
  const { success: toastSuccess, error: toastError } = useToast();

  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<UrlScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Community Reporting Dialog
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState<string | null>(null);

  const handleScan = async (urlToScan?: string) => {
    const targetUrl = (urlToScan || url).trim();
    if (!targetUrl) {
      setError("Please enter or paste a URL to audit.");
      return;
    }

    setLoading(true);
    setError(null);
    setReportSuccess(null);

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE_URL}/url/scan`, {
        method: "POST",
        headers,
        body: JSON.stringify({ url: targetUrl }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "URL audit failed.");
      }

      const data: UrlScanResult = await res.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Network error auditing URL.");
    } finally {
      setLoading(false);
    }
  };

  const handlePresetClick = (presetUrl: string) => {
    setUrl(presetUrl);
    handleScan(presetUrl);
  };

  const handleReport = async () => {
    if (!result) return;
    setReporting(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE_URL}/url/report`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          scan_id: result.id,
          target_value: result.url,
          description: `Phishing link flagged: ${result.domain} (Score: ${result.risk_score}/100)`,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Report submission failed.");
      }

      const repData = await res.json();
      setReportSuccess(`Reported to Community Registry! Tracking ID: ${repData.report_code}`);
      toastSuccess(`Phishing link submitted for review. Ref ID: ${repData.report_code}`);
      setReportModalOpen(false);
    } catch (err: any) {
      toastError(err.message || "Failed to submit report.");
    } finally {
      setReporting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto w-full">
      {/* Page Header */}
      <PageHeader
        category="AI PROTECTION"
        categoryIcon={<Link2 className="w-3.5 h-3.5" />}
        title="Intelligent Phishing URL Scanner"
        description="Audit web links against 23+ Indian bank homoglyphs, typosquatting domains, high-abuse TLDs, and private network SSRF attacks."
        breadcrumbs={[
          { label: "AI Protection" },
          { label: "URL Scanner" },
        ]}
      />

      {/* Preset Chips */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
          <span>Quick Test with Known Phishing &amp; Legitimate Links:</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESET_URLS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handlePresetClick(preset.url)}
              className="px-3 py-1.5 rounded-xl text-xs font-medium border transition-all text-slate-700 dark:text-slate-300 bg-white dark:bg-[#151F30] border-slate-200 dark:border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/10 active:scale-95"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* URL Input Form */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Enter suspicious link (e.g. http://onlinesbi-pan-update.xyz/login.html)"
              leftIcon={<Link2 className="w-4 h-4" />}
            />
          </div>

          <div className="flex items-center gap-2">
            {url && (
              <Button
                variant="ghost"
                size="md"
                onClick={() => {
                  setUrl("");
                  setResult(null);
                  setError(null);
                }}
                leftIcon={<Trash2 className="w-4 h-4 text-red-400" />}
              >
                Clear
              </Button>
            )}

            <Button
              variant="primary"
              size="md"
              onClick={() => handleScan()}
              loading={loading}
              leftIcon={<Search className="w-4 h-4" />}
            >
              Audit URL
            </Button>
          </div>
        </div>

        {error && (
          <Alert variant="danger" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <div className="flex items-center gap-2 text-[11px] text-slate-500">
          <Server className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          <span>Active SSRF Guard prevents probing loopback, RFC 1918 private IPs, and cloud metadata.</span>
        </div>
      </Card>

      {/* Report Success Callout */}
      {reportSuccess && (
        <Alert variant="success" onClose={() => setReportSuccess(null)}>
          {reportSuccess}
        </Alert>
      )}

      {/* Results View */}
      {result ? (
        <div className="space-y-6 animate-fade-in">
          {/* Main Score & Domain Details Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Risk Gauge Card */}
            <Card className="p-6 flex flex-col items-center justify-center text-center space-y-3">
              <RiskGauge score={result.risk_score} size="lg" />
              <div className="space-y-1">
                <div className="text-xs font-semibold text-slate-400">Risk Assessment</div>
                <Badge
                  variant={
                    result.risk_score >= 70
                      ? "danger"
                      : result.risk_score >= 30
                      ? "warning"
                      : "success"
                  }
                  size="md"
                  dot
                >
                  {result.risk_level}
                </Badge>
              </div>
              <div className="font-mono text-xs text-slate-500 truncate max-w-full">
                {result.domain}
              </div>
            </Card>

            {/* Domain Analysis Summary */}
            <Card className="lg:col-span-2 p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    Domain Security Inspection
                  </h3>
                  <Badge variant="default" size="sm">
                    {result.analysis_details?.protocol?.toUpperCase() || "HTTP"}
                  </Badge>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {result.explanation}
                </p>

                {/* Homoglyph / Typosquatting Warning */}
                {result.lookalike_target && (
                  <Alert variant="danger" title="Typosquatting Impersonation Detected">
                    This domain attempts to impersonate <strong>{result.lookalike_target}</strong> using deceptive homoglyphs. Do not enter credentials or OTPs.
                  </Alert>
                )}

                {/* Technical Domain Matrix */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/5 space-y-1">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">SSL / TLS</span>
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      {result.has_ssl ? (
                        <>
                          <Lock className="w-3.5 h-3.5 text-emerald-500" />
                          <span className="text-emerald-500">Valid HTTPS</span>
                        </>
                      ) : (
                        <>
                          <Unlock className="w-3.5 h-3.5 text-red-500" />
                          <span className="text-red-500">No SSL (Insecure)</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/5 space-y-1">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">Host Type</span>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {result.is_ip_host ? (
                        <span className="text-red-500">Raw IP Address</span>
                      ) : (
                        <span>Registered Domain</span>
                      )}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/5 space-y-1">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">Shortener</span>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {result.is_shortened ? (
                        <span className="text-amber-500">Masked Link</span>
                      ) : (
                        <span>Direct URL</span>
                      )}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/5 space-y-1">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">TLD Extension</span>
                    <div className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                      .{result.analysis_details?.tld || "unknown"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setReportModalOpen(true)}
                  leftIcon={<Send className="w-3.5 h-3.5" />}
                >
                  Report Phishing URL
                </Button>

                <span className="text-[11px] text-slate-400">
                  Target: {result.domain}
                </span>
              </div>
            </Card>
          </div>

          {/* Matched Indicators */}
          {result.matched_indicators && result.matched_indicators.length > 0 && (
            <Card className="p-5 sm:p-6 space-y-4">
              <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                URL Risk Factors ({result.matched_indicators.length})
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {result.matched_indicators.map((ind, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-[#101827]/40 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-emerald-500 font-mono">{ind.rule}</span>
                      <span className="text-red-500 font-bold">+{ind.weight} Pts</span>
                    </div>
                    <div className="text-xs text-slate-700 dark:text-slate-300">
                      {ind.description}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Safety Recommendations */}
          {result.recommendations && result.recommendations.length > 0 && (
            <Card borderAccent="emerald" className="p-5 sm:p-6 space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
                <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                  Recommended Next Steps
                </h3>
              </div>

              <ul className="space-y-2">
                {result.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      ) : (
        <EmptyState
          title="Ready to Audit"
          description="Enter any website URL or payment link to inspect its SSL encryption, brand typosquatting, domain age, and server infrastructure."
        />
      )}

      {/* Community Report Modal */}
      <Dialog
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Report Malicious Phishing Domain"
        description="Submit this phishing URL to the verified community threat database to prevent fellow citizens from entering credentials."
        footer={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setReportModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={reporting}
              onClick={handleReport}
              leftIcon={<Send className="w-3.5 h-3.5" />}
            >
              Submit Report
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 font-mono text-xs text-slate-800 dark:text-slate-200 break-all">
            {result?.url}
          </div>
          <p className="text-xs text-slate-500">
            Reports are reviewed by SOC moderators and broadcast as public threat advisories.
          </p>
        </div>
      </Dialog>
    </div>
  );
}
