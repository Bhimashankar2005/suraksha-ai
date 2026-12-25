"use client";

import React, { useState, useEffect } from "react";
import {
  Video,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Shield,
  Eye,
  Volume2,
  Clock,
  Sparkles,
  Send,
  Trash2,
  AlertCircle,
  FileText,
  HelpCircle,
} from "lucide-react";
import {
  analyzeMediaAuthenticity,
  fetchDeepfakeHistory,
  reportDeepfakeScan,
  DeepfakeScanResponse,
  DeepfakeHistoryItem,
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
  RiskGauge,
  EmptyState,
  Alert,
  Dialog,
  useToast,
} from "@/components/ui";

export default function DeepfakeAnalysisPage() {
  const { success: toastSuccess, error: toastError } = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DeepfakeScanResponse | null>(null);
  const [history, setHistory] = useState<DeepfakeHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Reporting modal
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportDesc, setReportDesc] = useState("");
  const [reporting, setReporting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState<string | null>(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setHistoryLoading(true);
      const data = await fetchDeepfakeHistory();
      setHistory(data);
    } catch {
      // User may be guest
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
      setResult(null);
    }
  };

  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!file) return;

    setAnalyzing(true);
    setError(null);
    setReportSuccess(null);

    try {
      const res = await analyzeMediaAuthenticity(file);
      setResult(res);
      loadHistory();
      toastSuccess("Forensic analysis completed.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to analyze media file.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleLoadSample = (sampleType: "ai_art" | "cloned_voice" | "camera_photo") => {
    if (sampleType === "ai_art") {
      const content = "RIFF\x20\x00\x00\x00WEBPVP8 Software: Midjourney v6.0 prompt: ultra realistic face close-up, 8k";
      const sampleBlob = new Blob([content], { type: "image/webp" });
      const sampleFile = new File([sampleBlob], "sample_ai_portrait.webp", { type: "image/webp" });
      setFile(sampleFile);
    } else if (sampleType === "cloned_voice") {
      const content = "RIFF\x24\x00\x00\x00WAVEfmt Generated via ElevenLabs Speech Synthesis Engine voice_id=adam";
      const sampleBlob = new Blob([content], { type: "audio/wav" });
      const sampleFile = new File([sampleBlob], "sample_cloned_voice.wav", { type: "audio/wav" });
      setFile(sampleFile);
    } else {
      const header = new Uint8Array([
        0x42, 0x4D, 0x46, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x36, 0x00, 0x00, 0x00,
        0x28, 0x00, 0x00, 0x00, 0x02, 0x00, 0x00, 0x00, 0x02, 0x00, 0x00, 0x00, 0x01, 0x00,
        0x18, 0x00, 0x00, 0x00, 0x00, 0x00, 0x10, 0x00, 0x00, 0x00, 0x13, 0x0B, 0x00, 0x00,
        0x13, 0x0B, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
        0x00, 0x00, 0xFF, 0x00, 0xFF, 0x00, 0x00, 0x00, 0xFF, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
      ]);
      const sampleBlob = new Blob([header], { type: "image/bmp" });
      const sampleFile = new File([sampleBlob], "authentic_camera_photo.bmp", { type: "image/bmp" });
      setFile(sampleFile);
    }
    setResult(null);
    setError(null);
  };

  const handleReportThreat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!result?.id) return;

    setReporting(true);
    try {
      const res = await reportDeepfakeScan(result.id, reportDesc || undefined);
      setReportSuccess(`Incident reported successfully! Tracking ID: ${res.report_code}`);
      toastSuccess(`Incident reported. Tracking ID: ${res.report_code}`);
      setReportModalOpen(false);
      setReportDesc("");
    } catch (err: unknown) {
      toastError(err instanceof Error ? err.message : "Failed to report incident");
    } finally {
      setReporting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto w-full">
      {/* Page Header */}
      <PageHeader
        category="AI PROTECTION"
        categoryIcon={<Video className="w-3.5 h-3.5" />}
        title="Deepfake & Media Authenticity Verifier"
        description="Inspect suspicious profile photos, video clips, and voice notes for Error Level Analysis (ELA) anomalies, neural face morphing, and synthetic generative artifacts."
        breadcrumbs={[
          { label: "AI Protection" },
          { label: "Deepfake Analysis" },
        ]}
      />

      {/* Mandatory Statutory Limitations Notice */}
      <div className="p-4 rounded-2xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-900 dark:text-cyan-200 text-xs sm:text-sm flex items-start gap-3">
        <HelpCircle className="w-5 h-5 text-cyan-500 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-bold">Statutory Forensic Disclaimer:</strong> Media authenticity checks evaluate compression variances, software signatures, and acoustic signals. These results represent <strong>heuristic estimates for citizen awareness</strong> and do NOT constitute definitive court-certified proof.
        </div>
      </div>

      {/* Preset Test Chips */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
          <span>Quick Test with Synthetic &amp; Authentic Samples:</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleLoadSample("ai_art")}
            className="px-3 py-1.5 rounded-xl text-xs font-medium border transition-all text-slate-700 dark:text-slate-300 bg-white dark:bg-[#151F30] border-slate-200 dark:border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/10 active:scale-95"
          >
            🖼️ AI Diffusion Portrait (Midjourney/SD)
          </button>
          <button
            type="button"
            onClick={() => handleLoadSample("cloned_voice")}
            className="px-3 py-1.5 rounded-xl text-xs font-medium border transition-all text-slate-700 dark:text-slate-300 bg-white dark:bg-[#151F30] border-slate-200 dark:border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/10 active:scale-95"
          >
            🎙️ Voice Cloned Audio (Neural TTS)
          </button>
          <button
            type="button"
            onClick={() => handleLoadSample("camera_photo")}
            className="px-3 py-1.5 rounded-xl text-xs font-medium border transition-all text-slate-700 dark:text-slate-300 bg-white dark:bg-[#151F30] border-slate-200 dark:border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/10 active:scale-95"
          >
            📷 Authentic Unmanipulated Media
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload & Scanner Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 space-y-4">
            <div className="space-y-1">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Upload Media for Authenticity Forensics
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Supports Images (.jpg, .png, .webp), Audio (.wav, .mp3), and Video (.mp4) up to 25MB. Processed strictly on-device without cloud leakage.
              </p>
            </div>

            <div className="border-2 border-dashed border-slate-300 dark:border-white/10 hover:border-emerald-500/60 rounded-2xl p-6 text-center transition-colors bg-slate-50/50 dark:bg-[#101827]/40 relative">
              <input
                type="file"
                id="deepfake-file-input"
                onChange={handleFileChange}
                accept="image/*,audio/*,video/*"
                className="absolute inset-0 opacity-0 cursor-pointer"
              />

              <div className="flex flex-col items-center justify-center gap-2">
                <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
                  {file?.type.startsWith("audio") ? (
                    <Volume2 className="w-6 h-6" />
                  ) : (
                    <Eye className="w-6 h-6" />
                  )}
                </div>

                <div>
                  <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    {file ? file.name : "Drop media file here, or click to browse"}
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {file
                      ? `${(file.size / 1024).toFixed(1)} KB • Ready to inspect`
                      : "JPG, PNG, WEBP, MP3, WAV up to 25MB"}
                  </p>
                </div>
              </div>
            </div>

            {error && (
              <Alert variant="danger" onClose={() => setError(null)}>
                {error}
              </Alert>
            )}

            {reportSuccess && (
              <Alert variant="success" onClose={() => setReportSuccess(null)}>
                {reportSuccess}
              </Alert>
            )}

            <div className="flex items-center justify-between pt-2">
              {file && (
                <Button variant="ghost" size="sm" onClick={() => setFile(null)} leftIcon={<Trash2 className="w-3.5 h-3.5" />}>
                  Remove
                </Button>
              )}

              <Button
                variant="primary"
                size="md"
                onClick={handleAnalyze}
                loading={analyzing}
                disabled={!file}
                leftIcon={<Shield className="w-4 h-4" />}
              >
                Run Forensic Analysis
              </Button>
            </div>
          </Card>

          {/* Results Display */}
          {result && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <Card className="p-6 flex flex-col items-center justify-center text-center space-y-3">
                  <RiskGauge
                    score={100 - result.authenticity_score}
                    size="lg"
                  />
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-slate-400">Authenticity Verdict</div>
                    <Badge
                      variant={
                        result.verdict === "LIKELY_AUTHENTIC"
                          ? "success"
                          : result.verdict === "INCONCLUSIVE_INSUFFICIENT_EVIDENCE"
                          ? "warning"
                          : "danger"
                      }
                      size="md"
                      dot
                    >
                      {result.verdict === "LIKELY_AUTHENTIC"
                        ? "Likely Authentic Media"
                        : result.verdict === "PROBABLE_SYNTHETIC_OR_MANIPULATED"
                        ? "Probable Synthetic Media"
                        : result.verdict === "SUSPICIOUS_ANOMALIES_DETECTED"
                        ? "Suspicious Anomalies"
                        : "Inconclusive Evidence"}
                    </Badge>
                    <div className="text-[11px] text-slate-500 font-mono pt-1">
                      Authenticity: {result.authenticity_score}%
                    </div>
                  </div>
                </Card>

                <Card className="sm:col-span-2 p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-base text-slate-900 dark:text-white">
                        Forensic Indicator Analysis
                      </h3>
                      <Badge variant="default" size="sm">
                        {result.media_type.toUpperCase()} • {result.file_size_kb.toFixed(1)} KB
                      </Badge>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {result.limitations_disclaimer}
                    </p>

                    {result.forensic_flags?.suspicious_factors && result.forensic_flags.suspicious_factors.length > 0 && (
                      <div className="space-y-1.5 pt-2">
                        <div className="text-xs font-semibold text-red-500">Suspicious Factors Detected:</div>
                        <ul className="space-y-1">
                          {result.forensic_flags.suspicious_factors.map((ano, i) => (
                            <li key={i} className="text-xs text-red-500 dark:text-red-400 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                              <span>{ano}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {result.forensic_flags?.authenticity_indicators && result.forensic_flags.authenticity_indicators.length > 0 && (
                      <div className="space-y-1.5 pt-2">
                        <div className="text-xs font-semibold text-emerald-500">Authenticity Markers:</div>
                        <ul className="space-y-1">
                          {result.forensic_flags.authenticity_indicators.map((auth, i) => (
                            <li key={i} className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                              <span>{auth}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                    {result.id && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setReportModalOpen(true)}
                        leftIcon={<Send className="w-3.5 h-3.5" />}
                      >
                        Report Malicious Media
                      </Button>
                    )}
                    <span className="text-[11px] text-slate-400 font-mono">
                      SHA-256: {result.file_hash.slice(0, 12)}...
                    </span>
                  </div>
                </Card>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar: Forensic History */}
        <div className="space-y-4">
          <h3 className="font-bold text-sm uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Recent Forensic History
          </h3>

          <Card className="divide-y divide-slate-100 dark:divide-white/5 overflow-hidden">
            {historyLoading ? (
              <div className="p-4 space-y-3">
                <div className="h-8 bg-slate-100 dark:bg-white/5 rounded animate-pulse" />
                <div className="h-8 bg-slate-100 dark:bg-white/5 rounded animate-pulse" />
              </div>
            ) : history.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                No prior forensic scans on this device.
              </div>
            ) : (
              history.slice(0, 6).map((h) => (
                <div key={h.id} className="p-3.5 text-xs flex items-center justify-between">
                  <div className="truncate mr-2">
                    <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {h.file_name || "Media File"}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {new Date(h.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <Badge
                    variant={
                      h.verdict === "LIKELY_AUTHENTIC"
                        ? "success"
                        : h.verdict === "INCONCLUSIVE_INSUFFICIENT_EVIDENCE"
                        ? "warning"
                        : "danger"
                    }
                    size="sm"
                  >
                    {h.verdict === "LIKELY_AUTHENTIC" ? "Authentic" : "Synthetic"}
                  </Badge>
                </div>
              ))
            )}
          </Card>
        </div>
      </div>

      {/* Community Report Modal */}
      <Dialog
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Report Deepfake Impersonation"
        description="Submit this synthetic media incident to help warn community members against morphed blackmail or voice-cloned kidnapping scams."
        footer={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setReportModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" loading={reporting} onClick={handleReportThreat} leftIcon={<Send className="w-3.5 h-3.5" />}>
              Submit Incident
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Context or Suspected Scammer Details (Optional)
          </label>
          <input
            type="text"
            value={reportDesc}
            onChange={(e) => setReportDesc(e.target.value)}
            placeholder="e.g. Scammer contacted on Instagram claiming morphed photo blackmail"
            className="w-full h-10 px-3.5 text-xs rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white outline-none focus:border-emerald-500"
          />
        </div>
      </Dialog>
    </div>
  );
}
