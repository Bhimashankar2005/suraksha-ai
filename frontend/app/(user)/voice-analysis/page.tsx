"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  PhoneCall,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  FileAudio,
  UploadCloud,
  ArrowRight,
  Radio,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  Clock,
  Send,
  Trash2,
  AlertCircle,
  FileText,
  Search,
  ShieldCheck,
} from "lucide-react";
import { API_BASE_URL, analyzeMediaAuthenticity } from "@/lib/api";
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
  RiskGauge,
  EmptyState,
  Alert,
  Dialog,
  useToast,
} from "@/components/ui";

const VOICE_SCENARIO_PRESETS = [
  {
    title: "Fake Police / Digital Arrest Threat",
    category: "DIGITAL_ARREST",
    text: "This is Inspector Vijay Rathore from Crime Branch Cyber Cell. An illegal courier in your name containing passports and narcotics was intercepted. A digital arrest warrant is issued. Stay on this WhatsApp call and transfer security bail money immediately.",
  },
  {
    title: "Electricity Power Cut Extortion",
    category: "UTILITY_CUTOFF",
    text: "URGENT WARNING: Your domestic electricity connection will be cut off tonight at 9:30 PM by the electricity board due to pending updates. Immediately call our power officer at 9822334455 to avoid disconnection.",
  },
  {
    title: "Grandchild Hospital Emergency",
    category: "RELATIVE_EMERGENCY",
    text: "Grandpa, it's me Rahul! I got into a terrible car accident in Delhi and the police have detained me. The hospital needs Rs 45,000 right now for surgery. Please send it to this doctor's UPI immediately, please don't tell mom!",
  },
  {
    title: "Bank KYC & Debit Card Block",
    category: "BANK_KYC",
    text: "Dear customer, your bank debit card and NetBanking services have been blocked due to unverified KYC. I am calling from head office. Please read out the 6-digit verification OTP received on your phone right now to unfreeze your account.",
  },
];

export default function VoiceAnalysisPage() {
  const { success: toastSuccess, error: toastError } = useToast();
  const [activeTab, setActiveTab] = useState<"transcript" | "audio">("transcript");

  // Tab 1: Live Call Transcription State
  const [transcript, setTranscript] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [micSupported, setMicSupported] = useState(true);
  const [analyzingTranscript, setAnalyzingTranscript] = useState(false);
  const [transcriptResult, setTranscriptResult] = useState<any>(null);
  const [transcriptError, setTranscriptError] = useState<string | null>(null);

  // Tab 2: Audio Signal Deepfake State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analyzingAudio, setAnalyzingAudio] = useState(false);
  const [audioResult, setAudioResult] = useState<any>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  // Community Reporting Dialog
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setMicSupported(false);
      }
    }
  }, []);

  // Timer effect during recording
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setRecordingSeconds(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  const toggleRecording = () => {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toastError("Speech recognition is not supported in this browser. Please type or paste below.");
      return;
    }

    if (isRecording) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsRecording(false);
      toastSuccess("Recording paused.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-IN";

      recognition.onstart = () => {
        setIsRecording(true);
        toastSuccess("Microphone active. Speak or dictate call dialogue...");
      };

      recognition.onresult = (event: any) => {
        let currentText = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentText += event.results[i][0].transcript;
        }
        setTranscript((prev) => (prev ? prev + " " + currentText : currentText));
      };

      recognition.onerror = (err: any) => {
        console.error("Speech recognition error:", err);
        setIsRecording(false);
        if (err.error === "not-allowed") {
          toastError("Microphone access denied. Please grant browser permissions.");
        }
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.error(e);
      setIsRecording(false);
      toastError("Could not start microphone.");
    }
  };

  const handleAnalyzeTranscript = async () => {
    if (!transcript.trim()) {
      setTranscriptError("Please dictate or enter speech text before analyzing.");
      return;
    }

    setTranscriptError(null);
    setTranscriptResult(null);
    setReportSuccess(null);
    setAnalyzingTranscript(true);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("suraksha_token") : null;
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE_URL}/scam/scan`, {
        method: "POST",
        headers,
        body: JSON.stringify({ content: transcript.trim() }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Voice transcript analysis failed.");
      }

      const data = await res.json();
      setTranscriptResult(data);
    } catch (err: any) {
      setTranscriptError(err.message || "Network error analyzing speech.");
    } finally {
      setAnalyzingTranscript(false);
    }
  };

  const handleAudioUpload = async () => {
    if (!selectedFile) {
      setAudioError("Please select an audio file (WAV, MP3, M4A) first.");
      return;
    }

    setAudioError(null);
    setAudioResult(null);
    setAnalyzingAudio(true);

    try {
      const data = await analyzeMediaAuthenticity(selectedFile);
      setAudioResult(data);
    } catch (err: any) {
      setAudioError(err.message || "Failed to analyze audio signal.");
    } finally {
      setAnalyzingAudio(false);
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleEscalateToCommunity = async () => {
    setReporting(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("suraksha_token") : null;
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const targetVal =
        activeTab === "transcript"
          ? transcriptResult?.scam_category || "Voice Call Scam"
          : selectedFile?.name || "Synthetic Voice Call";

      const res = await fetch(`${API_BASE_URL}/scam/report`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          scan_id: transcriptResult?.id || audioResult?.id || "voice-escalate",
          target_value: targetVal,
          description: `Voice extortion threat detected: ${
            transcript.slice(0, 150) || selectedFile?.name
          }`,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Escalation failed.");
      }

      const rep = await res.json();
      setReportSuccess(`Threat reported! Reference Code: ${rep.report_code}`);
      toastSuccess(`Threat report recorded. Ref ID: ${rep.report_code}`);
      setReportModalOpen(false);
    } catch (err: any) {
      toastError(err.message || "Failed to escalate report.");
    } finally {
      setReporting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto w-full">
      {/* Page Header */}
      <PageHeader
        category="AI PROTECTION"
        categoryIcon={<Mic className="w-3.5 h-3.5" />}
        title="Voice & Call Scam Forensics Analyzer"
        description="Inspect phone extortion calls, Digital Arrest threats, and AI voice cloning using Web Speech transcription and acoustic spectral heuristics."
        breadcrumbs={[
          { label: "AI Protection" },
          { label: "Voice Analysis" },
        ]}
      />

      {/* Distinction Header Tabs */}
      <div className="flex border-b border-slate-200 dark:border-white/10">
        <button
          type="button"
          onClick={() => setActiveTab("transcript")}
          className={`flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all ${
            activeTab === "transcript"
              ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Mic className="w-4 h-4" />
          <span>Live Call Dictation (NLP Scam Script Analysis)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("audio")}
          className={`flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all ${
            activeTab === "audio"
              ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Volume2 className="w-4 h-4" />
          <span>Audio Deepfake Forensics (Acoustic Signal Processing)</span>
        </button>
      </div>

      {/* Tab 1: Live Speech-to-Text Call Transcript Scanner */}
      {activeTab === "transcript" && (
        <div className="space-y-6 animate-fade-in">
          {/* Preset Threat Scenarios */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
              <span>Simulate Known Threat Scenarios:</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {VOICE_SCENARIO_PRESETS.map((preset) => (
                <button
                  key={preset.category}
                  type="button"
                  onClick={() => {
                    setTranscript(preset.text);
                    setTranscriptResult(null);
                  }}
                  className="p-3 text-left rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151F30] hover:border-emerald-500/50 hover:bg-emerald-500/10 transition-all active:scale-95 space-y-1"
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {preset.title}
                  </div>
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">
                    {preset.category}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Recording & Input Card */}
          <Card className="p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/5">
              <div className="flex items-center gap-3">
                <Button
                  variant={isRecording ? "destructive" : "primary"}
                  size="md"
                  onClick={toggleRecording}
                  leftIcon={isRecording ? <MicOff className="w-4 h-4 animate-pulse" /> : <Mic className="w-4 h-4" />}
                >
                  {isRecording ? "Stop Dictation" : "Start Microphone Dictation"}
                </Button>

                {isRecording && (
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-red-500">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{formatTimer(recordingSeconds)}</span>
                  </div>
                )}
              </div>

              {/* Audio Waveform Visualization */}
              <div className="flex items-center gap-1 h-6">
                {[4, 10, 16, 22, 14, 8, 20, 12, 18, 6, 14, 8].map((h, i) => (
                  <span
                    key={i}
                    style={{ height: isRecording ? `${Math.max(4, (h * Math.random() * 1.5))}px` : "4px" }}
                    className={`w-1 rounded-full transition-all duration-150 ${
                      isRecording ? "bg-emerald-500" : "bg-slate-300 dark:bg-white/20"
                    }`}
                  />
                ))}
              </div>
            </div>

            {!micSupported && (
              <Alert variant="warning">
                Speech recognition is not natively supported in your current browser. You can type or paste the caller dialogue directly into the box below.
              </Alert>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Transcribed Call Conversation
              </label>
              <Textarea
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Microphone dictation will appear here in real-time, or paste what the scam caller said..."
                rows={5}
                maxCharacters={2000}
                currentCount={transcript.length}
              />
            </div>

            {transcriptError && (
              <Alert variant="danger" onClose={() => setTranscriptError(null)}>
                {transcriptError}
              </Alert>
            )}

            <div className="flex items-center justify-between pt-2">
              {transcript && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setTranscript("");
                    setTranscriptResult(null);
                    setTranscriptError(null);
                  }}
                  leftIcon={<Trash2 className="w-3.5 h-3.5 text-red-400" />}
                >
                  Clear
                </Button>
              )}

              <Button
                variant="primary"
                size="md"
                onClick={handleAnalyzeTranscript}
                loading={analyzingTranscript}
                disabled={!transcript.trim()}
                leftIcon={<Search className="w-4 h-4" />}
              >
                Scan Voice Transcript
              </Button>
            </div>
          </Card>

          {/* Transcript Results */}
          {transcriptResult && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="p-6 flex flex-col items-center justify-center text-center space-y-3">
                  <RiskGauge score={transcriptResult.risk_score} size="lg" />
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-slate-400">Call Threat Severity</div>
                    <Badge
                      variant={
                        transcriptResult.risk_score >= 70
                          ? "danger"
                          : transcriptResult.risk_score >= 30
                          ? "warning"
                          : "success"
                      }
                      size="md"
                      dot
                    >
                      {transcriptResult.scam_category}
                    </Badge>
                  </div>
                </Card>

                <Card className="lg:col-span-2 p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-base text-slate-900 dark:text-white">
                        Spoken Fraud Threat Diagnostics
                      </h3>
                      <Badge variant="default" size="sm">
                        NLP Scikit-Learn
                      </Badge>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {transcriptResult.explanation}
                    </p>

                    {transcriptResult.highlighted_tokens && transcriptResult.highlighted_tokens.length > 0 && (
                      <div className="space-y-1.5 pt-2">
                        <div className="text-xs font-semibold text-slate-400">Spoken Extortion Triggers:</div>
                        <div className="flex flex-wrap gap-1.5">
                          {transcriptResult.highlighted_tokens.map((token: string, i: number) => (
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

                  <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setReportModalOpen(true)}
                      leftIcon={<Send className="w-3.5 h-3.5" />}
                    >
                      Report Extortion Call
                    </Button>
                    <span className="text-[11px] text-slate-400">
                      Ref ID: {transcriptResult.id ? transcriptResult.id.slice(0, 8) : "scan"}
                    </span>
                  </div>
                </Card>
              </div>

              {/* Recommendations */}
              {transcriptResult.recommendations && transcriptResult.recommendations.length > 0 && (
                <Card borderAccent="emerald" className="p-5 sm:p-6 space-y-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-500" />
                    <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                      Statutory Safety Advice
                    </h3>
                  </div>

                  <ul className="space-y-2">
                    {transcriptResult.recommendations.map((rec: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Audio File Deepfake & Neural Vocoder Forensics */}
      {activeTab === "audio" && (
        <div className="space-y-6 animate-fade-in">
          <Card className="p-6 space-y-4">
            <div className="space-y-1">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Audio Deepfake Signal Analyzer
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Upload raw audio files to inspect for acoustic neural cloner watermarks, robotic cadence anomalies, and 16kHz mono TTS synthesis signatures.
              </p>
            </div>

            <div className="p-8 border-2 border-dashed border-slate-300 dark:border-white/10 rounded-2xl text-center space-y-3 bg-slate-50/50 dark:bg-[#101827]/40">
              <input
                type="file"
                id="voice-audio-upload"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    setSelectedFile(e.target.files[0]);
                    setAudioError(null);
                  }
                }}
                accept="audio/*,.wav,.mp3,.ogg,.m4a"
                className="hidden"
              />

              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
                <FileAudio className="w-6 h-6" />
              </div>

              {selectedFile ? (
                <div className="space-y-2">
                  <div className="text-sm font-bold text-emerald-500">
                    Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedFile(null)}>
                    Choose different file
                  </Button>
                </div>
              ) : (
                <label htmlFor="voice-audio-upload" className="cursor-pointer block space-y-1">
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    Select audio recording (.WAV, .MP3, .M4A)
                  </div>
                  <div className="text-xs text-slate-500">Up to 25MB file size</div>
                </label>
              )}
            </div>

            {audioError && (
              <Alert variant="danger" onClose={() => setAudioError(null)}>
                {audioError}
              </Alert>
            )}

            <div className="flex justify-end pt-2">
              <Button
                variant="primary"
                size="md"
                onClick={handleAudioUpload}
                loading={analyzingAudio}
                disabled={!selectedFile}
                leftIcon={<Volume2 className="w-4 h-4" />}
              >
                Analyze Acoustic Signals
              </Button>
            </div>
          </Card>

          {/* Audio Results */}
          {audioResult && (
            <Card className="p-6 space-y-4 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    Acoustic Deepfake Signature Verdict
                  </h3>
                  <p className="text-xs text-slate-400">
                    Authenticity Rating: {audioResult.authenticity_score ?? 0}%
                  </p>
                </div>

                <Badge
                  variant={
                    audioResult.verdict === "LIKELY_AUTHENTIC"
                      ? "success"
                      : audioResult.verdict === "INCONCLUSIVE_INSUFFICIENT_EVIDENCE"
                      ? "warning"
                      : "danger"
                  }
                  size="md"
                  dot
                >
                  {audioResult.verdict === "LIKELY_AUTHENTIC"
                    ? "Natural Audio Profile"
                    : audioResult.verdict === "PROBABLE_SYNTHETIC_OR_MANIPULATED"
                    ? "Synthetic Voice Suspected"
                    : audioResult.verdict === "SUSPICIOUS_ANOMALIES_DETECTED"
                    ? "Voice Anomalies Detected"
                    : "Inconclusive Audio"}
                </Badge>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {audioResult.limitations_disclaimer || "Acoustic signal processing evaluates spectrogram regularity and vocoder artifacts."}
              </p>

              {audioResult.forensic_flags?.suspicious_factors && audioResult.forensic_flags.suspicious_factors.length > 0 && (
                <div className="space-y-1.5 pt-2">
                  <div className="text-xs font-semibold text-red-500">Suspicious Factors:</div>
                  <ul className="space-y-1">
                    {audioResult.forensic_flags.suspicious_factors.map((item: string, i: number) => (
                      <li key={i} className="text-xs text-red-500 dark:text-red-400 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300">
                <strong>Forensic Note:</strong> Audio signal analysis provides heuristic probability indicators. If suspecting voice-cloned kidnapping or bail extortion, always contact family members via alternate channels or dial 1930.
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Community Report Modal */}
      <Dialog
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Report Voice Call Extortion to Registry"
        description="Flag this fraudulent call scenario across public intelligence to warn other citizens of emerging voice scam scripts."
        footer={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setReportModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={reporting}
              onClick={handleEscalateToCommunity}
              leftIcon={<Send className="w-3.5 h-3.5" />}
            >
              Submit Report
            </Button>
          </div>
        }
      >
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          The threat script and extortion triggers will be aggregated anonymously for the public threat intelligence feed.
        </p>
      </Dialog>
    </div>
  );
}
