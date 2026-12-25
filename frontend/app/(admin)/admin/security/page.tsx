"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  ShieldCheck,
  HardDrive,
  Users,
  Activity,
  Cpu,
  RefreshCw,
  Megaphone,
  CheckCircle2,
  FileSpreadsheet,
  Lock,
  Database,
  Key,
  Clock,
  Sliders,
  Send,
  AlertTriangle,
  Info
} from "lucide-react";
import {
  fetchAdminTelemetry,
  fetchAdminAuditLogs,
  broadcastAdminNotification,
  SystemHealthTelemetry,
  AuditLogListItem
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

const RATE_LIMIT_RULES = [
  { endpoint: "/api/v1/auth/login", limit: "10 req / 60s", purpose: "Brute-force credential prevention", status: "Active" },
  { endpoint: "/api/v1/auth/register", limit: "10 req / 60s", purpose: "Sybil account creation defense", status: "Active" },
  { endpoint: "/api/v1/scam/scan", limit: "60 req / 60s", purpose: "ML heuristic inference flood protection", status: "Active" },
  { endpoint: "/api/v1/url/scan", limit: "60 req / 60s", purpose: "DNS lookalike & homoglyph protection", status: "Active" },
  { endpoint: "/api/v1/image/scan", limit: "60 req / 60s", purpose: "Tesseract OCR queue overflow prevention", status: "Active" },
  { endpoint: "/api/v1/deepfake/analyze", limit: "60 req / 60s", purpose: "Forensic ELA computing guardrail", status: "Active" },
  { endpoint: "/api/v1/privacy/scan-text", limit: "60 req / 60s", purpose: "PII regex engine protection", status: "Active" },
];

export default function AdminSecurityMonitoringPage() {
  const { toast } = useToast();
  const [telemetry, setTelemetry] = useState<SystemHealthTelemetry | null>(null);
  const [authLogs, setAuthLogs] = useState<AuditLogListItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Broadcast Modal State
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [bTitle, setBTitle] = useState("");
  const [bMessage, setBMessage] = useState("");
  const [bCategory, setBCategory] = useState("SECURITY_ALERT");
  const [broadcasting, setBroadcasting] = useState(false);

  useEffect(() => {
    loadSecurityData();
  }, []);

  const loadSecurityData = async () => {
    setLoading(true);
    try {
      const [telem, logs] = await Promise.all([
        fetchAdminTelemetry().catch(() => null),
        fetchAdminAuditLogs("LOGIN", undefined, 10).catch(() => [])
      ]);
      if (telem) setTelemetry(telem);
      setAuthLogs(logs || []);
    } catch (err: any) {
      console.warn("Security data load error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bTitle.trim() || !bMessage.trim()) {
      toast({ type: "warning", title: "Missing fields", message: "Title and message are required." });
      return;
    }

    setBroadcasting(true);
    try {
      const res = await broadcastAdminNotification({
        title: bTitle.trim(),
        message: bMessage.trim(),
        category: bCategory
      });
      toast({
        type: "success",
        title: "Alert Broadcasted",
        message: `Dispatched to ${res.recipient_count} registered citizens.`
      });
      setBroadcastOpen(false);
      setBTitle("");
      setBMessage("");
      loadSecurityData();
    } catch (err: any) {
      toast({
        type: "error",
        title: "Broadcast Failed",
        message: err.message || "Failed to dispatch alert."
      });
    } finally {
      setBroadcasting(false);
    }
  };

  const formatBytes = (bytes?: number) => {
    if (!bytes || bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Security Monitoring & Defense Controls"
        description="Monitor authentication telemetry, sliding-window rate limiters, storage vaults, and emergency citizen broadcasts."
        category="OPERATIONS & TELEMETRY"
        actions={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={loadSecurityData}
              disabled={loading}
              className="text-xs border-slate-700 bg-slate-900 text-slate-200"
            >
              <RefreshCw className={`w-3.5 h-3.5 mr-1 ${loading ? "animate-spin text-emerald-400" : ""}`} />
              Refresh
            </Button>
            <Button
              size="sm"
              onClick={() => setBroadcastOpen(true)}
              className="text-xs flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white font-semibold"
            >
              <Megaphone className="w-3.5 h-3.5" />
              Emergency Broadcast
            </Button>
          </div>
        }
      />

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 border-slate-800 bg-[#151F30]">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Uptime Status</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold font-mono text-emerald-400">
            {telemetry?.uptime_status || "OPERATIONAL"}
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Local-First Defense Server</span>
        </Card>

        <Card className="p-4 border-slate-800 bg-[#151F30]">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Database Storage</span>
            <Database className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold font-mono text-slate-100 truncate">
            {telemetry?.database.split(" ")[0] || "SQLite"}
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Zero External Cloud Leakage</span>
        </Card>

        <Card className="p-4 border-slate-800 bg-[#151F30]">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Evidence Vault Size</span>
            <HardDrive className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold font-mono text-amber-300">
            {formatBytes(telemetry?.evidence_vault_bytes)}
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">{telemetry?.total_evidence_files || 0} Files Secured</span>
        </Card>

        <Card className="p-4 border-slate-800 bg-[#151F30]">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Audit Trail Entries</span>
            <Lock className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold font-mono text-purple-300">
            {telemetry?.audit_logs_count || 0}
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Append-Only Immutable Log</span>
        </Card>
      </div>

      {/* Main Grid: Rate Limiting Matrix & Auth Events Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Rate Limiting Matrix (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="border-slate-800 bg-[#151F30]">
            <CardHeader className="pb-3 border-b border-slate-800/80">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-emerald-400" />
                  <CardTitle className="text-sm font-semibold">Active Rate Limiter Configurations</CardTitle>
                </div>
                <Badge variant="success" className="text-[10px]">
                  Sliding Window Active
                </Badge>
              </div>
              <CardDescription className="text-xs text-slate-400">
                In-memory thread-safe rate limiter protecting public endpoints against denial-of-service and brute force.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-800/80">
                {RATE_LIMIT_RULES.map((rule, idx) => (
                  <div key={idx} className="p-3.5 flex items-center justify-between text-xs hover:bg-slate-900/40 transition">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-emerald-400 font-semibold">{rule.endpoint}</span>
                        <Badge variant="info" className="text-[10px] py-0 px-1 font-mono">
                          {rule.limit}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-slate-400">{rule.purpose}</p>
                    </div>
                    <Badge variant="success" className="text-[10px] shrink-0">
                      {rule.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Defensive Hardening Specs */}
          <Card className="border-slate-800 bg-[#151F30]">
            <CardHeader className="pb-2 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <CardTitle className="text-sm font-semibold">OWASP Defensive Hardening Headers</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-2 text-xs">
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="font-mono text-slate-400 block text-[10px]">X-Content-Type-Options</span>
                  <strong className="text-emerald-400 font-mono">nosniff</strong>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="font-mono text-slate-400 block text-[10px]">X-Frame-Options</span>
                  <strong className="text-emerald-400 font-mono">DENY</strong>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="font-mono text-slate-400 block text-[10px]">Content-Security-Policy</span>
                  <strong className="text-emerald-400 font-mono">default-src &apos;self&apos;</strong>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="font-mono text-slate-400 block text-[10px]">Strict-Transport-Security</span>
                  <strong className="text-emerald-400 font-mono">max-age=31536000</strong>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Authentication Audit Stream (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="border-slate-800 bg-[#151F30]">
            <CardHeader className="pb-3 border-b border-slate-800/80">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Key className="w-4 h-4 text-cyan-400" />
                  <CardTitle className="text-sm font-semibold">Authentication Events</CardTitle>
                </div>
                <Link
                  href="/admin/audit-logs?action=LOGIN"
                  className="text-xs text-cyan-400 hover:text-cyan-300 font-medium"
                >
                  View All &rarr;
                </Link>
              </div>
              <CardDescription className="text-xs text-slate-400">
                Recent administrator and citizen authentication sessions.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {authLogs.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No authentication logs recorded yet in this session.
                </div>
              ) : (
                <div className="space-y-2">
                  {authLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <Badge variant="info" className="text-[10px] font-mono py-0 px-1">
                          {log.action}
                        </Badge>
                        <span className="text-[10px] font-mono text-slate-500">
                          {new Date(log.created_at).toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="text-slate-200 font-medium truncate">
                        {log.user_email || "System"}
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center justify-between">
                        <span>IP: {log.ip_address || "127.0.0.1"}</span>
                        <span className="font-mono text-slate-500">ID: {log.id.slice(0, 8)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* DIALOG: Emergency Citizen Broadcast */}
      <Dialog
        open={broadcastOpen}
        onClose={() => setBroadcastOpen(false)}
        title={
          <div className="flex items-center gap-2 text-red-400">
            <Megaphone className="w-5 h-5 text-red-400" />
            <span>Emergency Citizen Alert Broadcast</span>
          </div>
        }
        description="Broadcast a high-priority push notice to all registered platform users during active cyber crises."
        maxWidth="md"
      >
        <form onSubmit={handleBroadcast} className="space-y-3.5 py-2">
          <div>
            <label className="text-xs font-medium text-slate-300">Alert Title *</label>
            <Input
              value={bTitle}
              onChange={(e) => setBTitle(e.target.value)}
              placeholder="e.g. URGENT: Fake Electricity Bill SMS Alert"
              required
              className="mt-1 text-xs"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300">Category *</label>
            <select
              value={bCategory}
              onChange={(e) => setBCategory(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="SECURITY_ALERT">SECURITY_ALERT (Critical)</option>
              <option value="INCIDENT_UPDATE">INCIDENT_UPDATE (Advisory)</option>
              <option value="COMMUNITY_WARNING">COMMUNITY_WARNING (Precautionary)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300">Message Body *</label>
            <textarea
              rows={3}
              value={bMessage}
              onChange={(e) => setBMessage(e.target.value)}
              placeholder="Provide exact details of the suspicious sender ID, malicious APK, or advisory..."
              required
              className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="p-3 rounded-lg bg-red-950/20 border border-red-500/30 text-xs text-red-200 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>
              This will create in-app notifications for every registered citizen on the platform. Use only for verified, high-risk emergencies.
            </span>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setBroadcastOpen(false)} className="text-xs">
              Cancel
            </Button>
            <Button type="submit" disabled={broadcasting} className="text-xs bg-red-600 hover:bg-red-500 text-white font-semibold">
              {broadcasting ? "Broadcasting..." : "Dispatch Alert Broadcast"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
