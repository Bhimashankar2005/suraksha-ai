"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  ShieldCheck,
  ShieldAlert,
  Clock,
  CheckCircle2,
  XCircle,
  Copy,
  AlertTriangle,
  RefreshCw,
  Search,
  Filter,
  Eye,
  SlidersHorizontal,
  ArrowUpRight,
  Send,
  Phone,
  Link as LinkIcon,
  MessageSquare,
  Lock,
  ExternalLink
} from "lucide-react";
import {
  fetchAdminReportQueue,
  reviewAdminReport,
  ReportItem
} from "@/lib/api";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Badge,
  Input,
  Dialog,
  Alert,
  PageHeader,
  useToast
} from "@/components/ui";

export default function AdminReportsQueuePage() {
  const { toast } = useToast();
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);

  // Review Dialog State
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [action, setAction] = useState<"APPROVE_VERIFY" | "REJECT" | "MARK_DUPLICATE" | "ESCALATE">("APPROVE_VERIFY");
  const [threatLevel, setThreatLevel] = useState<"CRITICAL" | "HIGH" | "MEDIUM" | "LOW">("HIGH");
  const [publishPublic, setPublishPublic] = useState(true);
  const [internalNotes, setInternalNotes] = useState("");
  const [publicNotes, setPublicNotes] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    loadQueue();
  }, [statusFilter]);

  const loadQueue = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminReportQueue(statusFilter);
      setReports(data || []);
    } catch (err: any) {
      console.warn("Queue load error:", err);
      // Fallback sample data if unauthenticated or empty queue
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenReview = (report: ReportItem) => {
    setSelectedReport(report);
    setAction("APPROVE_VERIFY");
    setThreatLevel("HIGH");
    setPublishPublic(true);
    setInternalNotes(`Verified indicator against blacklists. Confirmed malicious pattern.`);
    setPublicNotes(`Confirmed ${report.threat_type.toLowerCase()} fraud indicator. Do not engage or click.`);
    setReviewModalOpen(true);
  };

  const handleExecuteReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport) return;

    if (!internalNotes.trim()) {
      toast({ type: "warning", title: "Internal notes required", message: "Please document your verification or rejection reasoning." });
      return;
    }

    setSubmittingReview(true);
    try {
      await reviewAdminReport(selectedReport.id, {
        action,
        internal_notes: internalNotes.trim(),
        public_notes: publicNotes.trim() || undefined,
        publish_as_public_alert: action === "APPROVE_VERIFY" ? publishPublic : false,
        threat_level: threatLevel
      });

      toast({ 
        type: "success", 
        title: "Report Triaged", 
        message: `Report ${selectedReport.report_code} updated to ${action}.` 
      });
      setReviewModalOpen(false);
      loadQueue();
    } catch (err: any) {
      toast({ 
        type: "error", 
        title: "Moderation Failed", 
        message: err.message || "Failed to submit review." 
      });
    } finally {
      setSubmittingReview(false);
    }
  };

  const filteredReports = reports.filter((r) => {
    if (categoryFilter !== "ALL" && r.threat_type !== categoryFilter) return false;
    if (searchQuery.trim()) {
      const term = searchQuery.toLowerCase();
      return (
        r.report_code.toLowerCase().includes(term) ||
        r.target_value.toLowerCase().includes(term) ||
        r.description.toLowerCase().includes(term) ||
        (r.region && r.region.toLowerCase().includes(term))
      );
    }
    return true;
  });

  function getStatusBadge(status: string) {
    switch (status) {
      case "VERIFIED":
        return <Badge variant="success" className="text-[10px]">VERIFIED</Badge>;
      case "REJECTED":
        return <Badge variant="danger" className="text-[10px]">REJECTED</Badge>;
      case "DUPLICATE":
        return <Badge variant="info" className="text-[10px]">DUPLICATE</Badge>;
      case "ESCALATED":
      case "UNDER_REVIEW":
        return <Badge variant="warning" className="text-[10px]">UNDER REVIEW</Badge>;
      default:
        return <Badge variant="warning" className="text-[10px]">PENDING</Badge>;
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Community Report Moderation Queue"
        description="Audit citizen incident reports, verify malicious indicators, and broadcast threat advisories."
        category="SOC COMMAND"
        actions={
          <Button
            size="sm"
            variant="outline"
            onClick={loadQueue}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs border-slate-700 bg-slate-900 text-slate-200"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-emerald-400" : ""}`} />
            <span>Refresh Queue</span>
          </Button>
        }
      />

      {/* Filter and Search Bar */}
      <Card className="p-4 border-slate-800 bg-[#151F30]">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {["PENDING", "UNDER_REVIEW", "VERIFIED", "REJECTED", "DUPLICATE"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                  statusFilter === st
                    ? "bg-emerald-600 text-white shadow"
                    : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
                }`}
              >
                {st.replace(/_/g, " ")}
              </button>
            ))}
          </div>

          {/* Search & Category Filter */}
          <div className="flex items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="ALL">All Categories</option>
              <option value="SMISHING">Smishing / SMS</option>
              <option value="PHISHING_URL">Phishing URL</option>
              <option value="MALICIOUS_APK">Malicious APK</option>
              <option value="UPI_FRAUD">UPI Payment Fraud</option>
              <option value="IMPERSONATION">Impersonation / Arrest</option>
            </select>

            <div className="relative flex-1 md:w-56">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
              <Input
                placeholder="Search code, target, text..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 text-xs h-8"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Reports Table / List */}
      <div className="space-y-3">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            Loading reports from moderation triage database...
          </div>
        ) : filteredReports.length === 0 ? (
          <Card className="p-12 text-center border-slate-800 bg-[#151F30]">
            <ShieldCheck className="w-12 h-12 text-emerald-400 mx-auto mb-3 opacity-60" />
            <h3 className="text-sm font-semibold text-slate-100">Queue Clear</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
              No incident reports currently match the <strong>{statusFilter}</strong> triage filter.
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredReports.map((report) => (
              <Card
                key={report.id}
                className="p-4 border-slate-800 bg-[#151F30] hover:border-slate-700 transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      {report.report_code}
                    </span>
                    <Badge variant="default" className="text-[10px]">
                      {report.threat_type}
                    </Badge>
                    {getStatusBadge(report.status)}
                    {report.region && (
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        📍 {report.region}
                      </span>
                    )}
                    {report.is_duplicate && (
                      <Badge variant="warning" className="text-[10px]">
                        Duplicate Pattern
                      </Badge>
                    )}
                  </div>

                  <div className="font-mono text-sm font-semibold text-slate-100 truncate">
                    {report.target_value}
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                    {report.description}
                  </p>

                  <div className="text-[10px] text-slate-500 flex items-center gap-3">
                    <span>Submitted: {new Date(report.created_at).toLocaleString()}</span>
                    {report.is_public_alert && (
                      <span className="text-emerald-400 font-semibold">• Active Public Warning</span>
                    )}
                  </div>
                </div>

                <div className="shrink-0 self-end md:self-center flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={() => handleOpenReview(report)}
                    className="text-xs flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Review & Triage
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* DIALOG: Triage & Review Report */}
      <Dialog
        open={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        title={
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-emerald-400" />
            <span>Triage Incident Report [{selectedReport?.report_code}]</span>
          </div>
        }
        description="Verify threat indicators, set public alert status, and commit SOC moderator audit notes."
        maxWidth="lg"
      >
        {selectedReport && (
          <form onSubmit={handleExecuteReview} className="space-y-4 py-2">
            {/* Report Overview Snapshot */}
            <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 space-y-2 text-xs">
              <div className="grid grid-cols-2 gap-2 text-slate-300">
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase">Threat Type</span>
                  <span className="font-semibold text-slate-100">{selectedReport.threat_type}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase">Region / Territory</span>
                  <span className="font-semibold text-slate-100">{selectedReport.region || "Unspecified"}</span>
                </div>
              </div>

              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Target Indicator</span>
                <span className="font-mono text-emerald-300 text-xs break-all">{selectedReport.target_value}</span>
              </div>

              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Citizen Description</span>
                <p className="text-slate-300 text-xs italic">{selectedReport.description}</p>
              </div>
            </div>

            {/* Action Selector */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-300">Moderation Verdict *</label>
                <select
                  value={action}
                  onChange={(e: any) => setAction(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold"
                >
                  <option value="APPROVE_VERIFY">APPROVE & VERIFY (Publish to Intel)</option>
                  <option value="ESCALATE">ESCALATE (Assign Senior Analyst)</option>
                  <option value="MARK_DUPLICATE">MARK DUPLICATE (Link to Existing)</option>
                  <option value="REJECT">REJECT (Benign / False Positive)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300">Severity Rating *</label>
                <select
                  value={threatLevel}
                  onChange={(e: any) => setThreatLevel(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold"
                >
                  <option value="CRITICAL">CRITICAL (Active Financial/Impersonation)</option>
                  <option value="HIGH">HIGH (Known Fraud Vector)</option>
                  <option value="MEDIUM">MEDIUM (Suspicious Behavior)</option>
                  <option value="LOW">LOW (Unverified / Low Risk)</option>
                </select>
              </div>
            </div>

            {/* Public Alert Toggle */}
            {action === "APPROVE_VERIFY" && (
              <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={publishPublic}
                    onChange={(e) => setPublishPublic(e.target.checked)}
                    className="mt-0.5 rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-0"
                  />
                  <span className="text-xs text-emerald-200">
                    <strong>Publish as Public Community Threat Indicator</strong>: This indicator will appear in the verified community alerts feed and Threat Intelligence Map.
                  </span>
                </label>
              </div>
            )}

            {/* Public Advisory Notes */}
            {action === "APPROVE_VERIFY" && (
              <div>
                <label className="text-xs font-medium text-slate-300">Public Safety Advisory (Visible to Citizens)</label>
                <Input
                  value={publicNotes}
                  onChange={(e) => setPublicNotes(e.target.value)}
                  placeholder="e.g. Confirmed electricity bill smishing APK. Do not click."
                  className="mt-1 text-xs"
                />
              </div>
            )}

            {/* Internal Audit Notes */}
            <div>
              <label className="text-xs font-medium text-slate-300">Internal SOC Audit Notes *</label>
              <textarea
                rows={3}
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                placeholder="Document your verification methods, domain WHOIS lookups, or cross-checks..."
                required
                className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <Button type="button" variant="ghost" onClick={() => setReviewModalOpen(false)} className="text-xs">
                Cancel
              </Button>
              <Button type="submit" disabled={submittingReview} className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white">
                {submittingReview ? "Submitting..." : "Commit Moderation Verdict"}
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
}
