"use client";

import React, { useState, useRef } from "react";
import {
  FileSearch,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Send,
  Image as ImageIcon,
  ScanLine,
  CreditCard,
  Hash,
  Copy,
  Trash2,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { API_BASE_URL } from "@/lib/api";
import {
  PageHeader,
  Card,
  Button,
  Badge,
  RiskGauge,
  EmptyState,
  Alert,
  Dialog,
  useToast,
} from "@/components/ui";

const PRESET_IMAGE_SAMPLES = [
  {
    label: "Fake PhonePe Payment (Rs 45,000)",
    text: "Payment Successful. Rs 45,000 paid to Rajesh Kumar. Transferred from PhonePe Wallet / HDFC Bank. UTR: 928491028401. Transaction Successful.",
  },
  {
    label: "Fake QR Code Cashback Deception",
    text: "Scan QR code to credit cashback of Rs 2,500 into your Google Pay account. Enter UPI PIN to confirm receipt.",
  },
  {
    label: "Fake PNB Account Block SMS",
    text: "Dear PNB customer, your debit card is blocked today. Update your KYC immediately at http://pnb-verify.xyz to avoid suspension.",
  },
];

interface ImageScanResult {
  id: string;
  file_hash: string;
  file_name: string;
  file_size_bytes: number;
  dimensions: number[];
  mime_type: string;
  extracted_text: string;
  risk_score: number;
  risk_level: string;
  scam_category: string;
  detected_entities: {
    is_payment_screenshot?: boolean;
    detected_apps?: string[];
    utr_references?: string[];
    amounts_mentioned?: string[];
  };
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
  ocr_engine: string;
  created_at: string;
}

export default function ScreenshotScannerPage() {
  const { token } = useAuth();
  const { success: toastSuccess, error: toastError } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [textOverride, setTextOverride] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ImageScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState(false);

  // Community Reporting Dialog
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError("File size exceeds 10MB limit.");
        return;
      }
      setSelectedFile(file);
      setTextOverride("");
      setError(null);
      setResult(null);

      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      if (file.size > 10 * 1024 * 1024) {
        setError("File size exceeds 10MB limit.");
        return;
      }
      setSelectedFile(file);
      setTextOverride("");
      setError(null);
      setResult(null);

      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setImagePreview(null);
    setTextOverride("");
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleScan = async (sampleOverride?: string) => {
    if (!selectedFile && !sampleOverride && !textOverride) {
      setError("Please upload an image screenshot or select a test sample.");
      return;
    }

    setLoading(true);
    setError(null);
    setReportSuccess(null);

    try {
      const formData = new FormData();
      if (selectedFile) {
        formData.append("file", selectedFile);
      }
      if (sampleOverride || textOverride) {
        formData.append("text_override", sampleOverride || textOverride);
      }

      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE_URL}/image/scan`, {
        method: "POST",
        headers,
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Image analysis failed.");
      }

      const data: ImageScanResult = await res.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Failed to analyze screenshot.");
    } finally {
      setLoading(false);
    }
  };

  const handlePresetSelect = (text: string) => {
    setTextOverride(text);
    setSelectedFile(null);
    setImagePreview(null);
    handleScan(text);
  };

  const copyExtractedText = () => {
    if (!result?.extracted_text) return;
    navigator.clipboard.writeText(result.extracted_text);
    setCopiedText(true);
    toastSuccess("OCR extracted text copied to clipboard.");
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleReport = async () => {
    if (!result) return;
    setReporting(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE_URL}/image/report`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          scan_id: result.id,
          target_value: result.file_name || "Payment Receipt Screenshot",
          description: `Fake payment receipt reported (Score: ${result.risk_score}/100, UTR: ${
            result.detected_entities.utr_references?.join(", ") || "None"
          })`,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Report failed.");
      }

      const repData = await res.json();
      setReportSuccess(`Submitted to Community Intel! Tracking ID: ${repData.report_code}`);
      toastSuccess(`Fake receipt submitted. Ref ID: ${repData.report_code}`);
      setReportModalOpen(false);
    } catch (err: any) {
      toastError(err.message || "Report submission failed.");
    } finally {
      setReporting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto w-full">
      {/* Page Header */}
      <PageHeader
        category="AI PROTECTION"
        categoryIcon={<FileSearch className="w-3.5 h-3.5" />}
        title="Screenshot & Fake Payment Receipt Scanner"
        description="Extract on-screen transaction details via OCR, validate 12-digit UPI UTR numbers, and detect fabricated PhonePe, Google Pay, and Paytm receipts."
        breadcrumbs={[
          { label: "AI Protection" },
          { label: "Screenshot Scanner" },
        ]}
      />

      {/* Mandatory Statutory Warning Banner */}
      <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs sm:text-sm flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-bold">Statutory Verification Rule:</strong> Screenshot analysis inspects image tampering, font inconsistencies, and UTR validity, but <strong>CANNOT prove receipt of money</strong>. Always verify credits directly via your official bank SMS and confirmed bank account balance.
        </div>
      </div>

      {/* Preset Chips */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Quick Test with Known Screenshot Scenarios:</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESET_IMAGE_SAMPLES.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handlePresetSelect(preset.text)}
              className="px-3 py-1.5 rounded-xl text-xs font-medium border transition-all text-slate-700 dark:text-slate-300 bg-white dark:bg-[#151F30] border-slate-200 dark:border-white/10 hover:border-amber-500/50 hover:bg-amber-500/10 active:scale-95"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Upload Dropzone Card */}
      <Card className="p-6 space-y-4">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-300 dark:border-white/10 hover:border-emerald-500/60 dark:hover:border-emerald-500/40 rounded-2xl p-8 text-center cursor-pointer transition-all bg-slate-50/50 dark:bg-[#101827]/40 flex flex-col items-center justify-center space-y-3"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
          />

          {imagePreview ? (
            <div className="space-y-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imagePreview}
                alt="Uploaded Screenshot"
                className="max-h-64 rounded-xl shadow-md mx-auto object-contain"
              />
              <div className="text-xs text-slate-400">
                Click or drag another image to replace ({selectedFile?.name})
              </div>
            </div>
          ) : (
            <>
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <Upload className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  Drag &amp; drop payment screenshot, or browse files
                </div>
                <div className="text-xs text-slate-500">
                  Supported formats: PNG, JPEG, WebP (up to 10MB)
                </div>
              </div>
            </>
          )}
        </div>

        {textOverride && !selectedFile && (
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-xs font-mono text-slate-700 dark:text-slate-300">
            <strong>Active Simulation Sample:</strong> {textOverride}
          </div>
        )}

        {error && (
          <Alert variant="danger" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <div className="flex items-center justify-between pt-2">
          {selectedFile ? (
            <Button variant="ghost" size="sm" onClick={handleClear} leftIcon={<Trash2 className="w-3.5 h-3.5" />}>
              Remove File
            </Button>
          ) : (
            <div />
          )}

          <Button
            variant="primary"
            size="md"
            onClick={() => handleScan()}
            loading={loading}
            disabled={!selectedFile && !textOverride}
            leftIcon={<ScanLine className="w-4 h-4" />}
          >
            Analyze Screenshot
          </Button>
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
          {/* Main Score & Verification Matrix */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                  {result.scam_category}
                </Badge>
              </div>
              <div className="text-[11px] text-slate-400 font-mono">
                OCR Engine: {result.ocr_engine}
              </div>
            </Card>

            <Card className="lg:col-span-2 p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    Payment &amp; Forensic Diagnostics
                  </h3>
                  <Badge variant="default" size="sm">
                    {result.detected_entities.is_payment_screenshot ? "Payment Slip" : "General Image"}
                  </Badge>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {result.explanation}
                </p>

                {/* Entity Detection Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/5 space-y-1">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">Payment App</span>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {result.detected_entities.detected_apps?.join(", ") || "None Detected"}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/5 space-y-1">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">12-Digit UTR</span>
                    <div className="text-xs font-mono font-bold text-slate-900 dark:text-white truncate">
                      {result.detected_entities.utr_references?.join(", ") || "No Valid UTR"}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/5 space-y-1 col-span-2 sm:col-span-1">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">Detected Amount</span>
                    <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {result.detected_entities.amounts_mentioned?.join(", ") || "Not Explicit"}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                <Button variant="outline" size="sm" onClick={() => setReportModalOpen(true)} leftIcon={<Send className="w-3.5 h-3.5" />}>
                  Report Forged Receipt
                </Button>
                <span className="text-[11px] text-slate-400 font-mono">
                  SHA-256: {result.file_hash ? result.file_hash.slice(0, 12) + "..." : "Simulated"}
                </span>
              </div>
            </Card>
          </div>

          {/* OCR Extracted Text Card */}
          {result.extracted_text && (
            <Card className="p-5 sm:p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                  OCR Extracted Text
                </h3>
                <Button variant="ghost" size="sm" onClick={copyExtractedText} leftIcon={<Copy className="w-3.5 h-3.5" />}>
                  {copiedText ? "Copied" : "Copy Text"}
                </Button>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/5 font-mono text-xs text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto">
                {result.extracted_text}
              </div>
            </Card>
          )}

          {/* Matched Indicators */}
          {result.matched_indicators && result.matched_indicators.length > 0 && (
            <Card className="p-5 sm:p-6 space-y-4">
              <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                Screenshot Fraud Triggers ({result.matched_indicators.length})
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {result.matched_indicators.map((ind, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-[#101827]/40 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-emerald-500 font-mono">{ind.rule_id}</span>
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
                  Actionable Advice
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
          title="Ready to Verify Receipts"
          description="Upload any transaction receipt, Google Pay QR code screenshot, or SMS notification to verify against counterfeit payment templates."
        />
      )}

      {/* Community Report Modal */}
      <Dialog
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Report Forged Payment Slip to Community"
        description="Submitting this counterfeit payment screenshot flags the scammer's UPI ID and reference number across community databases."
        footer={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setReportModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" loading={reporting} onClick={handleReport} leftIcon={<Send className="w-3.5 h-3.5" />}>
              Submit Report
            </Button>
          </div>
        }
      >
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          The extracted UTR reference and payment metadata will be added to the public threat registry after moderator verification.
        </p>
      </Dialog>
    </div>
  );
}
