"use client";

import React, { useState, useEffect } from "react";
import {
  EyeOff,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Lock,
  Copy,
  Check,
  Download,
  FileText,
  Upload,
  RefreshCw,
  Sparkles,
  CreditCard,
  Phone,
  Mail,
  Fingerprint,
  Trash2,
  Clock,
  AlertCircle,
  ClipboardPaste,
} from "lucide-react";
import {
  scanTextPrivacy,
  scanFilePrivacy,
  fetchPrivacyHistory,
  deletePrivacyScanHistory,
  PrivacyScanResponse,
  PrivacyHistoryItem,
} from "@/lib/api";
import {
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Textarea,
  Badge,
  EmptyState,
  Alert,
  useToast,
} from "@/components/ui";

const PRESET_PII_SAMPLES = [
  {
    label: "🆔 Aadhaar & Phone Leak",
    text: "Dear customer, your Aadhaar number 2847-5938-1025 and linked mobile +91 98765 43210 have been verified for KYC. Contact support at helpdesk@finance-update.in.",
  },
  {
    label: "💳 Salary Slip with PAN & Card",
    text: "Employee Rajesh Kumar, PAN Card: BZRPK8974L. Salary credited to corporate debit card 4532 0151 1283 0366. For issues email payroll@company.com.",
  },
  {
    label: "💸 UPI Payment Request with VPA",
    text: "Please send payment of Rs. 4,500 to my UPI handle suresh.kumar@okhdfcbank or call me at 9123456789. Ref code: TXN-8941.",
  },
];

export default function PrivacyProtectionPage() {
  const { success: toastSuccess, error: toastError } = useToast();

  const [inputText, setInputText] = useState("");
  const [scanResult, setScanResult] = useState<PrivacyScanResponse | null>(null);
  const [history, setHistory] = useState<PrivacyHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedSanitized, setCopiedSanitized] = useState(false);
  const [activeTab, setActiveTab] = useState<"text" | "file" | "history">("text");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    fetchPrivacyHistory().then(setHistory).catch(() => {});
  }, []);

  const handleScanText = async (textToScan?: string) => {
    const text = (textToScan || inputText).trim();
    if (!text) {
      setError("Please enter or paste text to scan.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await scanTextPrivacy(text);
      setScanResult(res);
      fetchPrivacyHistory().then(setHistory).catch(() => {});
      toastSuccess("Sensitive PII identified and redacted.");
    } catch (err: any) {
      setError(err.message || "Privacy scan failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleScanFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError("Please select a text or CSV file to sanitize.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await scanFilePrivacy(selectedFile);
      setScanResult(res);
      setSelectedFile(null);
      fetchPrivacyHistory().then(setHistory).catch(() => {});
      toastSuccess(`File redacted successfully (${res.detected_entities.length} PII tokens masked).`);
    } catch (err: any) {
      setError(err.message || "File privacy scan failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopySanitized = () => {
    if (!scanResult) return;
    navigator.clipboard.writeText(scanResult.sanitized_text);
    setCopiedSanitized(true);
    toastSuccess("Redacted text copied to clipboard.");
    setTimeout(() => setCopiedSanitized(false), 2000);
  };

  const handleDownloadSanitized = () => {
    if (!scanResult) return;
    const blob = new Blob([scanResult.sanitized_text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sanitized-redacted-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toastSuccess("Redacted file downloaded.");
  };

  const handleDeleteHistory = async (id: string) => {
    try {
      await deletePrivacyScanHistory(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
      toastSuccess("Audit record purged.");
    } catch {
      toastError("Failed to delete record.");
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInputText(text);
        setError(null);
        toastSuccess("Pasted text from clipboard.");
      }
    } catch {
      toastError("Could not access clipboard.");
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto w-full">
      {/* Page Header */}
      <PageHeader
        category="AI PROTECTION"
        categoryIcon={<EyeOff className="w-3.5 h-3.5" />}
        title="Personal Data & Sensitive PII Redactor"
        description="Inspect and mask confidential Indian tokens (Aadhaar, PAN, phone numbers, debit/credit cards) before transmitting documents or sharing incident reports."
        breadcrumbs={[
          { label: "AI Protection" },
          { label: "Privacy Protection" },
        ]}
      />

      {/* Clear Privacy Warning Banner */}
      <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-300 text-xs sm:text-sm flex items-start gap-3">
        <Lock className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-bold">Zero-Cloud In-Memory Guarantee:</strong> Your text and documents are redacted locally via regex and rule tokenizers. No PII strings are persisted or shared with external third-party model providers.
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-slate-200 dark:border-white/10">
        <button
          type="button"
          onClick={() => setActiveTab("text")}
          className={`flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all ${
            activeTab === "text"
              ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Redact Plain Text</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("file")}
          className={`flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all ${
            activeTab === "file"
              ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Upload className="w-4 h-4" />
          <span>Sanitize Text / CSV File</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className={`flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all ${
            activeTab === "history"
              ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Redaction Audit Log ({history.length})</span>
        </button>
      </div>

      {/* Tab 1: Text Sanitizer */}
      {activeTab === "text" && (
        <div className="space-y-6 animate-fade-in">
          {/* Preset Samples */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
              <span>Load PII Test Samples:</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {PRESET_PII_SAMPLES.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setInputText(preset.text);
                    handleScanText(preset.text);
                  }}
                  className="px-3 py-1.5 rounded-xl text-xs font-medium border transition-all text-slate-700 dark:text-slate-300 bg-white dark:bg-[#151F30] border-slate-200 dark:border-white/10 hover:border-emerald-500/50 hover:bg-emerald-500/10 active:scale-95"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Input Box */}
            <Card className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Original Confidential Text
                </label>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={handlePaste} leftIcon={<ClipboardPaste className="w-3.5 h-3.5" />}>
                    Paste
                  </Button>
                  {inputText && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setInputText("");
                        setScanResult(null);
                        setError(null);
                      }}
                      leftIcon={<Trash2 className="w-3.5 h-3.5 text-red-400" />}
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </div>

              <Textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Paste text containing Aadhaar numbers, PAN cards, phone numbers, or credit card slips..."
                rows={9}
                currentCount={inputText.length}
              />

              {error && (
                <Alert variant="danger" onClose={() => setError(null)}>
                  {error}
                </Alert>
              )}

              <div className="flex justify-end pt-2">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => handleScanText()}
                  loading={loading}
                  disabled={!inputText.trim()}
                  leftIcon={<EyeOff className="w-4 h-4" />}
                >
                  Mask Sensitive PII
                </Button>
              </div>
            </Card>

            {/* Masked Output Preview */}
            <Card className="p-5 sm:p-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Redacted Safe Output
                  </label>
                  {scanResult && (
                    <Badge variant={scanResult.detected_entities.length > 0 ? "warning" : "success"} size="sm" dot>
                      {scanResult.detected_entities.length} PII Tokens Masked
                    </Badge>
                  )}
                </div>

                <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101827] min-h-[220px] max-h-[300px] overflow-y-auto font-mono text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {scanResult ? (
                    scanResult.sanitized_text
                  ) : (
                    <span className="text-slate-400 italic">
                      Redacted version with masked tokens (e.g. XXXX-XXXX-1234, XXXXX1234X) will appear here.
                    </span>
                  )}
                </div>

                {/* Entity Tokens Badges */}
                {scanResult && scanResult.detected_entities.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    <span className="text-xs font-semibold text-slate-400">Masked PII Types:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {Object.entries(scanResult.detected_counts || {}).map(([type, count]) => (
                        <span
                          key={type}
                          className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25"
                        >
                          {type}: {count}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {scanResult && (
                <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadSanitized}
                    leftIcon={<Download className="w-3.5 h-3.5" />}
                  >
                    Download File
                  </Button>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleCopySanitized}
                    leftIcon={copiedSanitized ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  >
                    {copiedSanitized ? "Copied" : "Copy Redacted Text"}
                  </Button>
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* Tab 2: File Sanitization */}
      {activeTab === "file" && (
        <Card className="p-6 space-y-4 animate-fade-in max-w-2xl mx-auto">
          <div className="space-y-1">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Sanitize Text or CSV Document
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Upload log files, call records, customer exports, or text dumps to scrub all Indian phone numbers, Aadhaar, and banking tokens.
            </p>
          </div>

          <form onSubmit={handleScanFile} className="space-y-4">
            <div className="border-2 border-dashed border-slate-300 dark:border-white/10 rounded-2xl p-8 text-center space-y-3 bg-slate-50/50 dark:bg-[#101827]/40">
              <input
                type="file"
                id="privacy-file"
                accept=".txt,.csv,.json,.log"
                onChange={(e) => {
                  if (e.target.files?.[0]) setSelectedFile(e.target.files[0]);
                }}
                className="hidden"
              />

              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
                <Upload className="w-6 h-6" />
              </div>

              {selectedFile ? (
                <div className="space-y-2">
                  <div className="text-sm font-bold text-emerald-500">
                    {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedFile(null)}>
                    Choose different file
                  </Button>
                </div>
              ) : (
                <label htmlFor="privacy-file" className="cursor-pointer block space-y-1">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    Choose Text or CSV file (.txt, .csv, .json)
                  </div>
                  <div className="text-xs text-slate-500">Up to 10MB</div>
                </label>
              )}
            </div>

            {error && (
              <Alert variant="danger" onClose={() => setError(null)}>
                {error}
              </Alert>
            )}

            <div className="flex justify-end pt-2">
              <Button
                variant="primary"
                size="md"
                type="submit"
                loading={loading}
                disabled={!selectedFile}
                leftIcon={<EyeOff className="w-4 h-4" />}
              >
                Sanitize Document
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Tab 3: History Audit Log */}
      {activeTab === "history" && (
        <Card className="divide-y divide-slate-100 dark:divide-white/5 overflow-hidden animate-fade-in">
          {history.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No privacy scans stored in local audit trail.
            </div>
          ) : (
            history.map((item) => {
              const totalTokens = Object.values(item.detected_types || {}).reduce((a, b) => a + b, 0);
              return (
                <div key={item.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                  <div className="space-y-1 truncate">
                    <div className="font-semibold text-slate-900 dark:text-white truncate font-mono">
                      {item.redacted_preview.slice(0, 45)}...
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {new Date(item.created_at).toLocaleDateString()} • {totalTokens} PII Tokens Masked
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <Badge
                      variant={item.risk_score >= 70 ? "danger" : item.risk_score >= 30 ? "warning" : "success"}
                      size="sm"
                    >
                      {item.risk_score >= 70 ? "High Risk" : item.risk_score >= 30 ? "Medium Risk" : "Safe"}
                    </Badge>
                    <button
                      onClick={() => handleDeleteHistory(item.id)}
                      className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                      title="Delete record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </Card>
      )}
    </div>
  );
}
