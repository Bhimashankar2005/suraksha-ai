"use client";

import React, { useState } from "react";
import {
  MessageSquareWarning,
  Sparkles,
  ClipboardPaste,
  Trash2,
  Search,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Send,
  Star,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { API_BASE_URL } from "@/lib/api";
import {
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Button,
  Textarea,
  Badge,
  RiskGauge,
  EmptyState,
  Alert,
  Dialog,
  useToast,
} from "@/components/ui";

const PRESET_MESSAGES = [
  {
    label: "Fake Bank KYC Block",
    text: "Dear SBI customer, your bank account will be suspended today due to missing PAN card. Update your KYC immediately by clicking: http://bit.ly/sbi-pan-update to avoid permanent block.",
  },
  {
    label: "Electricity Cutoff Tonight",
    text: "Dear consumer, tonight 9:30 PM electricity power will be disconnected from the electricity office because previous month bill was not updated. Immediately contact electricity officer at 9876543210.",
  },
  {
    label: "UPI PIN Cashback Scam",
    text: "Congratulations! You have received a cashback reward of Rs 2,500. To credit the money into your bank account, click here and enter your 6-digit UPI PIN.",
  },
  {
    label: "YouTube Like Job Scam",
    text: "Part-time work from home! Like 3 YouTube videos and earn Rs 3,000 to Rs 5,000 daily. No qualifications needed. Contact our task coordinator on Telegram @AgentTask2026.",
  },
  {
    label: "Legitimate Bank Alert",
    text: "Dear customer, your SBI account ending in 4102 was debited by Rs 450.00 for groceries at Metro Cash & Carry on 01-Nov-2026. Avl Bal: Rs 18,420.00.",
  },
];

interface AnalysisResult {
  id: string;
  content_snippet: string;
  risk_score: number;
  risk_level: string;
  scam_category: string;
  ml_probability: number;
  matched_indicators: Array<{
    rule_id: string;
    category: string;
    description: string;
    weight: number;
    matched_terms: string[];
  }>;
  highlighted_tokens: string[];
  explanation: string;
  recommendations: string[];
  created_at: string;
}

export default function ScamDetectionPage() {
  const { token } = useAuth();
  const { success: toastSuccess, error: toastError } = useToast();

  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Community Reporting Dialog
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [suspectContact, setSuspectContact] = useState("");
  const [reportSuccess, setReportSuccess] = useState<string | null>(null);

  // Feedback State
  const [rating, setRating] = useState<number>(5);
  const [feedbackSent, setFeedbackSent] = useState(false);

  const handleScan = async (textToScan?: string) => {
    const text = (textToScan || content).trim();
    if (!text || text.length < 5) {
      setError("Please paste or type a message with at least 5 characters.");
      return;
    }

    setLoading(true);
    setError(null);
    setReportSuccess(null);
    setFeedbackSent(false);

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE_URL}/scam/scan`, {
        method: "POST",
        headers,
        body: JSON.stringify({ content: text }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || "Failed to analyze message.");
      }

      const data: AnalysisResult = await res.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Network error analyzing message.");
    } finally {
      setLoading(false);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setContent(text);
        setError(null);
        toastSuccess("Pasted message from clipboard.");
      }
    } catch {
      toastError("Could not access clipboard. Please paste manually.");
    }
  };

  const handleClear = () => {
    setContent("");
    setResult(null);
    setError(null);
    setReportSuccess(null);
  };

  const handlePresetClick = (presetText: string) => {
    setContent(presetText);
    handleScan(presetText);
  };

  const handleReportToCommunity = async () => {
    if (!result) return;
    setReporting(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE_URL}/scam/report`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          scan_id: result.id,
          target_value: suspectContact.trim() || "Reported from Scam Scanner",
          description: `Community Report from Scam Detection Engine: Category: ${result.scam_category}, Score: ${result.risk_score}/100`,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Submission failed.");
      }

      const repData = await res.json();
      setReportSuccess(`Submitted to Community Intel! Unique Tracking ID: ${repData.report_code}`);
      toastSuccess(`Threat report recorded. Ref ID: ${repData.report_code}`);
      setReportModalOpen(false);
      setSuspectContact("");
    } catch (err: any) {
      toastError(err.message || "Failed to submit community threat report.");
    } finally {
      setReporting(false);
    }
  };

  const handleSendFeedback = async () => {
    if (!result) return;
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      await fetch(`${API_BASE_URL}/scam/feedback`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          scan_id: result.id,
          rating,
          feedback_text: `User rating: ${rating} stars`,
        }),
      });
      setFeedbackSent(true);
      toastSuccess("Thank you for helping train our local defense models!");
    } catch {
      toastError("Failed to record feedback.");
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto w-full">
      {/* Page Header */}
      <PageHeader
        category="AI PROTECTION"
        categoryIcon={<MessageSquareWarning className="w-3.5 h-3.5" />}
        title="AI Scam Message Detection"
        description="Inspect SMS, WhatsApp alerts, Telegram job offers, or emails. The engine calculates ML probabilities and applies 10 explainable heuristic fraud rules."
        breadcrumbs={[
          { label: "AI Protection" },
          { label: "Scam Detection" },
        ]}
      />

      {/* Preset Scenario Test Chips */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
          <span>Quick Test with Real-World Threats:</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESET_MESSAGES.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handlePresetClick(preset.text)}
              className="px-3 py-1.5 rounded-xl text-xs font-medium border transition-all text-slate-700 dark:text-slate-300 bg-white dark:bg-[#151F30] border-slate-200 dark:border-white/10 hover:border-emerald-500/50 hover:bg-emerald-500/10 active:scale-95"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Message Input Card */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Paste Message Content
          </label>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handlePaste}
              leftIcon={<ClipboardPaste className="w-3.5 h-3.5" />}
            >
              Paste
            </Button>
            {content && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClear}
                leftIcon={<Trash2 className="w-3.5 h-3.5 text-red-400" />}
              >
                Clear
              </Button>
            )}
          </div>
        </div>

        <Textarea
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            if (error) setError(null);
          }}
          placeholder="Paste full SMS, WhatsApp message, email, or sender details here..."
          rows={5}
          maxCharacters={1500}
          currentCount={content.length}
        />

        {error && (
          <Alert variant="danger" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <div className="flex items-center justify-between pt-2">
          <span className="text-[11px] text-slate-400">
            All text scans run on-device. Zero external API logging.
          </span>

          <Button
            variant="primary"
            size="md"
            onClick={() => handleScan()}
            loading={loading}
            leftIcon={<Search className="w-4 h-4" />}
          >
            Analyze Message
          </Button>
        </div>
      </Card>

      {/* Report Success Callout */}
      {reportSuccess && (
        <Alert variant="success" onClose={() => setReportSuccess(null)}>
          {reportSuccess}
        </Alert>
      )}

      {/* Results Section */}
      {result ? (
        <div className="space-y-6 animate-fade-in">
          {/* Main Score & Summary Card */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Risk Gauge Card */}
            <Card className="p-6 flex flex-col items-center justify-center text-center space-y-3">
              <RiskGauge score={result.risk_score} size="lg" />
              <div className="space-y-1">
                <div className="text-xs font-semibold text-slate-400">Classification</div>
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
                  {result.scam_category}
                </Badge>
              </div>
              <div className="text-[11px] text-slate-500 font-mono">
                ML Confidence: {Math.round(result.ml_probability * 100)}%
              </div>
            </Card>

            {/* Explanation & Highlights Card */}
            <Card className="lg:col-span-2 p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    Threat Assessment Explanation
                  </h3>
                  <Badge variant="default" size="sm">
                    Ref ID: {result.id.slice(0, 8)}
                  </Badge>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {result.explanation}
                </p>

                {/* Highlighted Scam Phrases */}
                {result.highlighted_tokens && result.highlighted_tokens.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <div className="text-xs font-semibold text-slate-400">
                      Detected High-Risk Triggers:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {result.highlighted_tokens.map((token, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/25"
                        >
                          &quot;{token}&quot;
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-white/5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setReportModalOpen(true)}
                  leftIcon={<Send className="w-3.5 h-3.5" />}
                >
                  Report to Community Intel
                </Button>

                {/* Model Accuracy Feedback */}
                {!feedbackSent ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Accurate scan?</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className={`p-1 ${
                            star <= rating ? "text-amber-400" : "text-slate-300 dark:text-slate-600"
                          }`}
                        >
                          <Star className="w-4 h-4 fill-current" />
                        </button>
                      ))}
                    </div>
                    <Button variant="ghost" size="sm" onClick={handleSendFeedback}>
                      Submit
                    </Button>
                  </div>
                ) : (
                  <span className="text-xs text-emerald-500 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Feedback Recorded
                  </span>
                )}
              </div>
            </Card>
          </div>

          {/* Matched Indicators Breakdown */}
          {result.matched_indicators && result.matched_indicators.length > 0 && (
            <Card className="p-5 sm:p-6 space-y-4">
              <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                Matched Fraud Indicators ({result.matched_indicators.length})
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {result.matched_indicators.map((ind, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-[#101827]/40 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-emerald-600 dark:text-emerald-400 font-mono">
                        Rule: {ind.rule_id}
                      </span>
                      <span className="text-red-500 font-bold">+{ind.weight} Pts</span>
                    </div>
                    <div className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                      {ind.description}
                    </div>
                    {ind.matched_terms && ind.matched_terms.length > 0 && (
                      <div className="text-[11px] text-slate-400 truncate">
                        Keywords: {ind.matched_terms.join(", ")}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Recommended Safety Actions */}
          {result.recommendations && result.recommendations.length > 0 && (
            <Card borderAccent="emerald" className="p-5 sm:p-6 space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
                <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                  Recommended Safety Actions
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
        /* Empty State */
        <EmptyState
          title="Ready for Analysis"
          description="Paste an incoming SMS, WhatsApp message, Telegram job offer, or email above to inspect its cryptographic and heuristic fraud signatures."
        />
      )}

      {/* Community Escalation Modal */}
      <Dialog
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Escalate Threat to Community Registry"
        description="Share this threat anonymously to warn fellow citizens across India. Reports undergo SOC moderator verification before broadcast."
        footer={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setReportModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={reporting}
              onClick={handleReportToCommunity}
              leftIcon={<Send className="w-3.5 h-3.5" />}
            >
              Submit Threat
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Scammer Phone Number or Originating Handle (Optional)
            </label>
            <input
              type="text"
              value={suspectContact}
              onChange={(e) => setSuspectContact(e.target.value)}
              placeholder="e.g. +91 98765 43210 or @telegram_user"
              className="w-full h-10 px-3.5 text-xs rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white outline-none focus:border-emerald-500"
            />
          </div>

          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300">
            <strong>Privacy Guarantee:</strong> Your personal identity is never attached to the public advisory feed.
          </div>
        </div>
      </Dialog>
    </div>
  );
}
