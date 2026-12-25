"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  ShieldCheck,
  Users,
  FileText,
  AlertTriangle,
  Link2,
  Clock,
  CheckCircle2,
  XCircle,
  Copy,
  ScrollText,
  RefreshCw,
  Sliders,
  Radio,
  Activity,
  Database,
  HardDrive,
  Cpu,
  ArrowRight,
  Lock,
  ExternalLink
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { 
  fetchAdminDashboard, 
  fetchAdminTelemetry, 
  AdminDashboardData, 
  SystemHealthTelemetry 
} from "@/lib/api";
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent, 
  Button, 
  Badge, 
  PageHeader
} from "@/components/ui";

export default function AdminDashboardPage() {
  const { user, token } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [telemetry, setTelemetry] = useState<SystemHealthTelemetry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSOCMetrics = async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashData, telemData] = await Promise.all([
        fetchAdminDashboard().catch(() => null),
        fetchAdminTelemetry().catch(() => null)
      ]);

      if (dashData) setData(dashData);
      if (telemData) setTelemetry(telemData);

      if (!dashData && !telemData) {
        setError("Failed to fetch administrative telemetry. Please ensure your session has ADMIN privileges.");
      }
    } catch (err: any) {
      setError(err.message || "Network error loading SOC telemetry.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSOCMetrics();
  }, [token]);

  // Compute category chart data
  const threatCategoryData = data?.threat_categories
    ? Object.entries(data.threat_categories).map(([label, value]) => ({
        label: label.replace(/_/g, " "),
        value,
        color: label.includes("IMPERSONATION") || label.includes("ARREST") ? "#EF4444" : label.includes("UPI") ? "#F59E0B" : "#10B981"
      }))
    : [];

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
        title="SOC Command Center Overview"
        description="Unified security operations, threat telemetry stream, and community moderation health."
        category="SOC COMMAND"
        actions={
          <Button
            size="sm"
            variant="outline"
            onClick={fetchSOCMetrics}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs border-slate-700 bg-slate-900 text-slate-200"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-emerald-400" : ""}`} />
            <span>Sync Telemetry</span>
          </Button>
        }
      />

      {error && (
        <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-red-200 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
          <Link href="/admin/login" className="underline font-semibold text-red-300 hover:text-white">
            Admin Authentication &rarr;
          </Link>
        </div>
      )}

      {/* Primary SOC Metrics Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Users */}
        <Card className="p-4 border-slate-800 bg-[#151F30] flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium">Total Citizens & Analysts</span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-100 font-mono">
              {data?.total_users ?? 0}
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1">
              <span className="text-emerald-400 font-semibold">{data?.active_users ?? 0} Active</span>
              <span>•</span>
              <span className="text-red-400 font-semibold">{data?.suspended_users ?? 0} Suspended</span>
            </div>
          </div>
          <div className="pt-2 mt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
            <span className="text-slate-500">RBAC Directory</span>
            <Link href="/admin/users" className="text-emerald-400 hover:underline flex items-center gap-0.5">
              Manage <ArrowRight className="w-2.5 h-2.5" />
            </Link>
          </div>
        </Card>

        {/* Total Scans */}
        <Card className="p-4 border-slate-800 bg-[#151F30] flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium">Total AI Heuristic Scans</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-100 font-mono">
              {data?.total_scans ?? telemetry?.total_scans ?? 0}
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 mt-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>SMS, URL, OCR & Voice</span>
            </div>
          </div>
          <div className="pt-2 mt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
            <span className="text-slate-500">ML Engines Online</span>
            <Link href="/admin/models" className="text-emerald-400 hover:underline flex items-center gap-0.5">
              Models <ArrowRight className="w-2.5 h-2.5" />
            </Link>
          </div>
        </Card>

        {/* Verified Threats */}
        <Card className="p-4 border-slate-800 bg-[#151F30] flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium">Verified Threats & Indicators</span>
            <ShieldAlert className="w-4 h-4 text-red-400" />
          </div>
          <div className="mt-2">
            <div className="text-2xl sm:text-3xl font-extrabold text-red-400 font-mono">
              {data?.verified_reports ?? telemetry?.verified_threats ?? 0}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              {telemetry?.active_threat_indicators ?? 0} active public warnings
            </div>
          </div>
          <div className="pt-2 mt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
            <span className="text-slate-500">Threat Intel Feed</span>
            <Link href="/admin/intelligence" className="text-red-400 hover:underline flex items-center gap-0.5">
              Inspect <ArrowRight className="w-2.5 h-2.5" />
            </Link>
          </div>
        </Card>

        {/* Pending Reports Moderation */}
        <Card className="p-4 border-slate-800 bg-[#151F30] flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium">Pending Community Triage</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2">
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-300 font-mono">
              {data?.pending_reports ?? 0}
            </div>
            <div className="text-[11px] text-amber-400/90 mt-1 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              <span>Awaiting Moderator Verification</span>
            </div>
          </div>
          <div className="pt-2 mt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
            <span className="text-slate-500">Queue Triage</span>
            <Link href="/admin/reports" className="text-amber-400 hover:underline flex items-center gap-0.5">
              Review Queue <ArrowRight className="w-2.5 h-2.5" />
            </Link>
          </div>
        </Card>
      </div>

      {/* Moderation Lifecycle Grid (5 Triage States) */}
      <Card className="border-slate-800 bg-[#151F30]">
        <CardHeader className="pb-3 border-b border-slate-800/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-400" />
              <CardTitle className="text-sm font-semibold">Incident Report Moderation Lifecycle</CardTitle>
            </div>
            <Badge variant="info" className="text-[10px]">
              {data?.total_reports ?? 0} Total Citizen Reports
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/30 text-center">
              <span className="text-[10px] font-bold text-amber-400 block tracking-wider uppercase">Pending</span>
              <div className="text-2xl font-bold font-mono text-amber-300 mt-0.5">
                {data?.pending_reports ?? 0}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-center">
              <span className="text-[10px] font-bold text-emerald-400 block tracking-wider uppercase">Verified</span>
              <div className="text-2xl font-bold font-mono text-emerald-300 mt-0.5">
                {data?.verified_reports ?? 0}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-red-950/20 border border-red-500/30 text-center">
              <span className="text-[10px] font-bold text-red-400 block tracking-wider uppercase">Rejected</span>
              <div className="text-2xl font-bold font-mono text-red-300 mt-0.5">
                {data?.rejected_reports ?? 0}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-blue-950/20 border border-blue-500/30 text-center">
              <span className="text-[10px] font-bold text-blue-400 block tracking-wider uppercase">Duplicate</span>
              <div className="text-2xl font-bold font-mono text-blue-300 mt-0.5">
                {data?.duplicate_reports ?? 0}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-center col-span-2 sm:col-span-1">
              <span className="text-[10px] font-bold text-slate-400 block tracking-wider uppercase">Total Triaged</span>
              <div className="text-2xl font-bold font-mono text-slate-100 mt-0.5">
                {data?.total_reports ?? 0}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Two Column Grid: Threat Category Distribution & System Health / Recent Events */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Threat Categories (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="border-slate-800 bg-[#151F30]">
            <CardHeader className="pb-3 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <CardTitle className="text-sm font-semibold">Threat Category Distribution</CardTitle>
              </div>
              <CardDescription className="text-xs text-slate-400">
                Breakdown of verified and reported cybercrime vectors.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {threatCategoryData.length > 0 ? (
                <div className="space-y-2.5">
                  {threatCategoryData.map((item, idx) => {
                    const total = data?.total_reports || 1;
                    const pct = Math.round((item.value / total) * 100);
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-300 font-medium">{item.label}</span>
                          <span className="font-mono text-slate-400">{item.value} ({pct}%)</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${Math.max(pct, 4)}%`,
                              backgroundColor: item.color
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-6 text-center text-xs text-slate-500">
                  No threat categories recorded in the database yet.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Operational Health Quick Card */}
          <Card className="border-slate-800 bg-[#151F30]">
            <CardHeader className="pb-2 border-b border-slate-800/80">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <CardTitle className="text-sm font-semibold">System & Storage Health</CardTitle>
                </div>
                <Badge variant="success" className="text-[10px]">
                  {telemetry?.uptime_status || "OPERATIONAL"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-slate-500" />
                  Database Engine
                </span>
                <span className="text-slate-200 font-mono text-[11px]">
                  {telemetry?.database || "SQLite / PostgreSQL"}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5 text-slate-500" />
                  Evidence Vault Size
                </span>
                <span className="text-slate-200 font-mono text-[11px]">
                  {formatBytes(telemetry?.evidence_vault_bytes)} ({telemetry?.total_evidence_files || 0} files)
                </span>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <ScrollText className="w-3.5 h-3.5 text-slate-500" />
                  Audit Trail Volume
                </span>
                <span className="text-slate-200 font-mono text-[11px]">
                  {telemetry?.audit_logs_count || 0} Records
                </span>
              </div>

              <div className="pt-2 mt-1 border-t border-slate-800/80 flex items-center justify-end">
                <Link
                  href="/admin/system-health"
                  className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1"
                >
                  <span>Detailed Health Telemetry</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Recent Security Events & Live Audit Actions (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="border-slate-800 bg-[#151F30]">
            <CardHeader className="pb-3 border-b border-slate-800/80">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ScrollText className="w-4 h-4 text-amber-400" />
                  <CardTitle className="text-sm font-semibold">Live Security & Admin Action Stream</CardTitle>
                </div>
                <Link
                  href="/admin/audit-logs"
                  className="text-xs text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1"
                >
                  <span>Full Trail</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
              <CardDescription className="text-xs text-slate-400">
                Immutable record of administrative actions, user role updates, and moderation reviews.
              </CardDescription>
            </CardHeader>

            <CardContent className="p-4">
              {loading ? (
                <div className="p-8 text-center text-xs text-slate-400">Loading live audit stream...</div>
              ) : data?.recent_admin_actions && data.recent_admin_actions.length > 0 ? (
                <div className="space-y-2.5">
                  {data.recent_admin_actions.map((act) => (
                    <div
                      key={act.id}
                      className="p-3 rounded-lg bg-slate-900/60 border border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="warning" className="text-[10px] font-mono py-0 px-1.5">
                            {act.action}
                          </Badge>
                          <span className="text-slate-300 text-xs font-medium">
                            {act.admin_email}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Resource: <span className="font-mono text-slate-300">{act.resource_type} [{act.resource_id.slice(0, 8)}]</span>
                          {act.ip_address && (
                            <span> • IP: <span className="font-mono text-slate-400">{act.ip_address}</span></span>
                          )}
                        </div>
                      </div>

                      <div className="text-[10px] font-mono text-slate-500 shrink-0 self-end sm:self-center">
                        {new Date(act.created_at).toLocaleTimeString()}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-slate-500">
                  No administrative actions logged yet in this session.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
