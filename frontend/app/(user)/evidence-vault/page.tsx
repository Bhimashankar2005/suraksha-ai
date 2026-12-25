"use client";

import React, { useState, useEffect } from "react";
import {
  Lock,
  Upload,
  FileText,
  FileCheck2,
  Trash2,
  Download,
  Copy,
  Check,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Clock,
  IndianRupee,
  PlusCircle,
  ExternalLink,
  RefreshCw,
  FolderLock,
  FileSpreadsheet,
  FileCode,
  Calendar,
  CheckCircle2,
  Printer,
  Info,
  Sparkles,
} from "lucide-react";
import {
  uploadEvidenceFile,
  fetchUserVault,
  fetchUserVaultStats,
  deleteEvidenceFile,
  compileIncidentDossier,
  fetchIncidentDossiers,
  EvidenceFileItem,
  IncidentReportResponse,
  EvidenceVaultStats,
  API_BASE_URL,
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

type VaultTab = "vault" | "upload" | "dossiers";

const CATEGORIES = [
  { value: "UPI_FRAUD", label: "UPI & Payment Fraud" },
  { value: "FAKE_BANK", label: "Fake Bank & KYC Scam" },
  { value: "DIGITAL_ARREST", label: "Digital Arrest / Police Impersonation" },
  { value: "BLACKMAIL", label: "Cyber Harassment & Blackmail" },
  { value: "IDENTITY_THEFT", label: "Identity Theft & SIM Cloning" },
  { value: "OTHER", label: "Other Cyber Incident" },
];

export default function EvidenceVaultPage() {
  const { success: toastSuccess, error: toastError } = useToast();

  const [activeTab, setActiveTab] = useState<VaultTab>("vault");
  const [files, setFiles] = useState<EvidenceFileItem[]>([]);
  const [stats, setStats] = useState<EvidenceVaultStats | null>(null);
  const [dossiers, setDossiers] = useState<IncidentReportResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Upload Form State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadCategory, setUploadCategory] = useState<string>("UPI_FRAUD");
  const [uploadDate, setUploadDate] = useState<string>(new Date().toISOString().slice(0, 16));
  const [uploadDesc, setUploadDesc] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState<EvidenceFileItem | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Dossier Generator Form State
  const [dossierTitle, setDossierTitle] = useState("");
  const [dossierCategory, setDossierCategory] = useState("UPI_FRAUD");
  const [financialLoss, setFinancialLoss] = useState<number>(0);
  const [timelineSummary, setTimelineSummary] = useState("");
  const [selectedEvidenceIds, setSelectedEvidenceIds] = useState<string[]>([]);
  const [generatingDossier, setGeneratingDossier] = useState(false);
  const [dossierError, setDossierError] = useState<string | null>(null);
  const [activeDossierPreview, setActiveDossierPreview] = useState<IncidentReportResponse | null>(null);

  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const loadVaultData = async () => {
    setRefreshing(true);
    try {
      const [vaultFiles, vaultStats, userDossiers] = await Promise.all([
        fetchUserVault().catch(() => []),
        fetchUserVaultStats().catch(() => null),
        fetchIncidentDossiers().catch(() => []),
      ]);
      setFiles(vaultFiles);
      if (vaultStats) setStats(vaultStats);
      setDossiers(userDossiers);
    } catch {
      // User may not be logged in
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadVaultData();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const f = e.target.files[0];
      if (f.size > 15 * 1024 * 1024) {
        setUploadError("File size exceeds maximum allowed 15MB limit.");
        return;
      }
      setSelectedFile(f);
      setUploadError(null);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setUploadError("Please select a file to upload.");
      return;
    }

    setUploading(true);
    setUploadError(null);
    try {
      const res = await uploadEvidenceFile(
        selectedFile,
        uploadCategory,
        uploadDate,
        uploadDesc.trim() || undefined
      );
      setUploadSuccess(res);
      setSelectedFile(null);
      setUploadDesc("");
      toastSuccess(`Evidence secured! SHA-256 generated.`);
      loadVaultData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to upload evidence.";
      setUploadError(msg);
      toastError(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (!confirm("Are you sure you want to permanently delete this evidence file?")) return;
    try {
      await deleteEvidenceFile(fileId);
      toastSuccess("File removed from vault.");
      loadVaultData();
    } catch (err: unknown) {
      toastError(err instanceof Error ? err.message : "Failed to delete file.");
    }
  };

  const handleDownloadFile = (fileId: string) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const url = `${API_BASE_URL}/evidence/${fileId}/download`;
    fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then((res) => {
        if (!res.ok) throw new Error("Download failed");
        return res.blob();
      })
      .then((blob) => {
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = downloadUrl;
        a.download = `evidence-${fileId.slice(0, 8)}.dat`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        toastSuccess("Download initiated.");
      })
      .catch((err) => toastError("Download error: " + err.message));
  };

  const handleToggleEvidenceSelect = (id: string) => {
    setSelectedEvidenceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreateDossier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dossierTitle.trim() || !timelineSummary.trim()) {
      setDossierError("Please provide an incident title and timeline summary.");
      return;
    }

    setGeneratingDossier(true);
    setDossierError(null);
    try {
      const res = await compileIncidentDossier({
        incident_title: dossierTitle.trim(),
        category: dossierCategory,
        total_financial_loss: Number(financialLoss) || 0.0,
        timeline_summary: timelineSummary.trim(),
        evidence_file_ids: selectedEvidenceIds,
      });
      setActiveDossierPreview(res);
      setDossierTitle("");
      setTimelineSummary("");
      setFinancialLoss(0);
      setSelectedEvidenceIds([]);
      toastSuccess("Incident dossier compiled successfully!");
      loadVaultData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to compile dossier.";
      setDossierError(msg);
      toastError(msg);
    } finally {
      setGeneratingDossier(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(id);
    setTimeout(() => setCopiedHash(null), 2000);
    toastSuccess("SHA-256 hash copied to clipboard.");
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto w-full">
      {/* Page Header */}
      <PageHeader
        category="PERSONAL SAFETY"
        categoryIcon={<FolderLock className="w-3.5 h-3.5 text-emerald-400" />}
        title="Evidence Vault & Legal Dossiers"
        description="Preserve tamper-evident digital evidence with cryptographic SHA-256 hashes. Compile FIR-ready incident dossiers for cybercrime.gov.in and police reporting."
        breadcrumbs={[
          { label: "Personal Safety" },
          { label: "Evidence Vault" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={loadVaultData}
              loading={refreshing}
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setActiveTab("upload")}
              leftIcon={<Upload className="w-3.5 h-3.5" />}
            >
              Secure File
            </Button>
          </div>
        }
      />

      {/* Statutory Guidance Alert */}
      <Card borderAccent="amber" className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 space-y-1">
            <div className="font-bold text-slate-900 dark:text-white">
              Statutory Evidence & Police Escalation Notice
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              SURAKSHA AI computes irreversible cryptographic SHA-256 hashes to establish file integrity and timestamping.
              To freeze fraudulently debited bank funds, dial <strong>1930</strong> immediately within the Golden Hour window or file at{" "}
              <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="text-emerald-500 underline">
                cybercrime.gov.in
              </a>.
            </p>
          </div>
        </div>
        <a
          href="tel:1930"
          className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shrink-0 transition-colors shadow-sm"
        >
          Dial 1930
        </a>
      </Card>

      {/* Vault Telemetry Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 sm:p-5">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Secured Files
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {stats ? stats.total_files : files.length}
          </div>
          <div className="text-[10px] text-emerald-500 mt-0.5">Isolated local storage</div>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Vault Storage
          </div>
          <div className="text-2xl font-bold text-emerald-500 mt-1">
            {stats ? formatBytes(stats.total_size_bytes) : "—"}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">SHA-256 hashed</div>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Compiled Dossiers
          </div>
          <div className="text-2xl font-bold text-blue-500 mt-1">
            {stats ? stats.total_incident_reports : dossiers.length}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Structured legal dossiers</div>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Documented Loss
          </div>
          <div className="text-2xl font-bold text-red-500 mt-1">
            ₹{stats ? stats.total_documented_loss_inr.toLocaleString("en-IN") : "0"}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Cumulative fraud sum</div>
        </Card>
      </div>

      {/* Vault Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-3">
        <button
          onClick={() => setActiveTab("vault")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === "vault"
              ? "bg-emerald-500 text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          Secured Files ({files.length})
        </button>
        <button
          onClick={() => setActiveTab("upload")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === "upload"
              ? "bg-emerald-500 text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          Upload Evidence
        </button>
        <button
          onClick={() => setActiveTab("dossiers")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === "dossiers"
              ? "bg-emerald-500 text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          Incident Dossiers ({dossiers.length})
        </button>
      </div>

      {/* TAB 1: Evidence Files List */}
      {activeTab === "vault" && (
        <div className="space-y-4 animate-fade-in">
          {files.length === 0 ? (
            <EmptyState
              icon={<FolderLock className="w-8 h-8 text-slate-400" />}
              title="Evidence Vault is Empty"
              description="No evidence files preserved yet. Upload payment receipts, SMS screenshots, or scam chat exports to secure their cryptographic hashes."
              action={
                <Button variant="primary" size="sm" onClick={() => setActiveTab("upload")}>
                  Upload First Evidence File
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {files.map((file) => (
                <Card
                  key={file.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-emerald-500/40 transition-colors"
                >
                  <div className="space-y-1.5 truncate">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
                        {file.file_code}
                      </span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {file.original_name}
                      </span>
                      <Badge variant="default" size="sm">
                        {file.incident_category}
                      </Badge>
                      <Badge variant="success" size="sm" dot>
                        Integrity Verified
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                      <span>SHA-256: {file.sha256_hash.slice(0, 16)}...</span>
                      <button
                        onClick={() => copyToClipboard(file.sha256_hash, file.id)}
                        className="hover:text-emerald-500 transition-colors"
                        title="Copy full hash"
                      >
                        {copiedHash === file.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {file.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                        {file.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                    <span className="text-xs text-slate-400 mr-2">
                      {formatBytes(file.file_size_bytes)}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownloadFile(file.id)}
                      leftIcon={<Download className="w-3.5 h-3.5" />}
                    >
                      Download
                    </Button>
                    <button
                      onClick={() => handleDeleteFile(file.id)}
                      className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                      title="Delete evidence"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Upload Evidence File */}
      {activeTab === "upload" && (
        <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
          <Card className="p-6 space-y-5">
            <CardHeader className="p-0">
              <CardTitle>Secure Digital Evidence File</CardTitle>
              <CardDescription>
                Upload payment slips, voice notes, chat exports, or emails. A cryptographic SHA-256 hash is computed immediately to establish non-tampering.
              </CardDescription>
            </CardHeader>

            {uploadError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs">
                {uploadError}
              </div>
            )}

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Select Evidence File (Max 15MB)
                </label>
                <div className="border-2 border-dashed border-slate-200 dark:border-white/10 rounded-2xl p-6 text-center hover:border-emerald-500 transition-colors cursor-pointer">
                  <input
                    type="file"
                    id="evidenceFile"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <label htmlFor="evidenceFile" className="cursor-pointer block space-y-2">
                    <Upload className="w-8 h-8 text-emerald-500 mx-auto" />
                    <div className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {selectedFile ? selectedFile.name : "Click or drag to choose an evidence file"}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Images (PNG, JPG), Audio (WAV, MP3), Documents (PDF, TXT, CSV)
                    </div>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Incident Category
                  </label>
                  <select
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Date & Time of Occurrence
                  </label>
                  <input
                    type="datetime-local"
                    value={uploadDate}
                    onChange={(e) => setUploadDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Evidence Notes / Context (Optional)
                </label>
                <textarea
                  rows={3}
                  value={uploadDesc}
                  onChange={(e) => setUploadDesc(e.target.value)}
                  placeholder="e.g. Screenshot of PhonePe transaction showing fake UTR number sent by fraudster..."
                  className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500 resize-none leading-relaxed"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                loading={uploading}
                disabled={!selectedFile}
                className="w-full"
                leftIcon={<Lock className="w-4 h-4" />}
              >
                Secure File in Vault
              </Button>
            </form>

            {uploadSuccess && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-2 animate-fade-in">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Evidence Hashed and Secured!</span>
                  </div>
                  <Badge variant="success" size="sm">
                    {uploadSuccess.file_code}
                  </Badge>
                </div>
                <div className="text-xs font-mono text-slate-700 dark:text-slate-300 break-all bg-white dark:bg-[#151F30] p-2.5 rounded-lg border border-slate-200 dark:border-white/10">
                  SHA-256: {uploadSuccess.sha256_hash}
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TAB 3: Incident Dossier Compiler */}
      {activeTab === "dossiers" && (
        <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
          {/* Dossier Compiler Form */}
          <Card className="p-6 space-y-5">
            <CardHeader className="p-0">
              <CardTitle>Compile Official Incident Dossier</CardTitle>
              <CardDescription>
                Package multiple evidence items into a structured summary for submission to cyber police or bank chargeback desks.
              </CardDescription>
            </CardHeader>

            {dossierError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs">
                {dossierError}
              </div>
            )}

            <form onSubmit={handleCreateDossier} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Incident Title
                  </label>
                  <input
                    type="text"
                    value={dossierTitle}
                    onChange={(e) => setDossierTitle(e.target.value)}
                    placeholder="e.g. Unauthorized UPI Withdrawal via Electricity KYC Scam"
                    className="w-full h-10 px-3.5 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Documented Loss (₹ INR)
                  </label>
                  <input
                    type="number"
                    value={financialLoss}
                    onChange={(e) => setFinancialLoss(Number(e.target.value))}
                    placeholder="0"
                    min="0"
                    className="w-full h-10 px-3.5 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white font-mono outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Incident Chronology & Timeline Summary
                </label>
                <textarea
                  rows={4}
                  value={timelineSummary}
                  onChange={(e) => setTimelineSummary(e.target.value)}
                  placeholder="Outline the sequence of events (e.g. 10:15 AM: Received SMS from +91... -> 10:20 AM: Clicked link -> 10:25 AM: Money debited from account...)"
                  className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500 resize-none leading-relaxed"
                />
              </div>

              {/* Select Evidence Attachments */}
              {files.length > 0 && (
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Attach Cryptographic Evidence Files ({selectedEvidenceIds.length} selected)
                  </label>
                  <div className="max-h-48 overflow-y-auto space-y-2 border border-slate-200 dark:border-white/10 rounded-xl p-3 bg-slate-50 dark:bg-[#101827]">
                    {files.map((file) => (
                      <div
                        key={file.id}
                        onClick={() => handleToggleEvidenceSelect(file.id)}
                        className={`p-2.5 rounded-lg border text-xs flex items-center justify-between cursor-pointer transition-colors ${
                          selectedEvidenceIds.includes(file.id)
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                            : "bg-white dark:bg-[#151F30] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <input
                            type="checkbox"
                            checked={selectedEvidenceIds.includes(file.id)}
                            onChange={() => {}}
                            className="accent-emerald-500"
                          />
                          <span className="font-mono font-semibold">{file.file_code}</span>
                          <span className="truncate">{file.original_name}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {file.sha256_hash.slice(0, 8)}...
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                loading={generatingDossier}
                className="w-full"
                leftIcon={<FileText className="w-4 h-4" />}
              >
                Compile Legal Dossier
              </Button>
            </form>
          </Card>

          {/* Compiled Dossiers Feed */}
          <div className="space-y-3">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Compiled Incident Dossiers ({dossiers.length})
            </h3>
            {dossiers.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No legal dossiers compiled yet. Fill out the form above to generate your first incident file.
              </div>
            ) : (
              dossiers.map((d) => (
                <Card key={d.id} className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-emerald-600 dark:text-emerald-400">
                          DOSSIER-{d.id.slice(0, 8).toUpperCase()}
                        </span>
                        <Badge variant="default" size="sm">
                          {d.category}
                        </Badge>
                        {d.total_financial_loss > 0 && (
                          <Badge variant="danger" size="sm">
                            ₹{d.total_financial_loss.toLocaleString("en-IN")} Loss
                          </Badge>
                        )}
                      </div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-1">
                        {d.incident_title}
                      </h4>
                    </div>

                    <span className="text-[11px] text-slate-400">
                      {new Date(d.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {d.timeline_summary}
                  </p>

                  <div className="pt-2 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-xs text-slate-400">
                    <span>{d.evidence_files.length} Cryptographic Evidence Attachments</span>
                    <span className="font-mono text-[11px]">Ref: {d.id.slice(0, 8)}</span>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
