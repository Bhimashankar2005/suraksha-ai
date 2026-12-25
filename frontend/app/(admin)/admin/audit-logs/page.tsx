"use client";

import React, { useState, useEffect } from "react";
import {
  ScrollText,
  Filter,
  RefreshCw,
  Search,
  ShieldCheck,
  User,
  Clock,
  Eye,
  Info,
  Copy,
  Lock,
  Calendar,
  Layers
} from "lucide-react";
import { fetchAdminAuditLogs, AuditLogListItem } from "@/lib/api";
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

export default function AdminAuditLogsPage() {
  const { toast } = useToast();
  const [logs, setLogs] = useState<AuditLogListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState<string>("");
  const [resourceFilter, setResourceFilter] = useState<string>("");
  const [selectedLog, setSelectedLog] = useState<AuditLogListItem | null>(null);

  useEffect(() => {
    loadLogs();
  }, [actionFilter, resourceFilter]);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminAuditLogs(
        actionFilter || undefined,
        resourceFilter || undefined,
        80
      );
      setLogs(data || []);
    } catch (err: any) {
      console.warn("Audit logs load error:", err);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const copyLogPayload = (details: Record<string, any>) => {
    navigator.clipboard.writeText(JSON.stringify(details, null, 2));
    toast({ type: "success", title: "Copied", message: "Audit details copied to clipboard." });
  };

  const getActionBadge = (action: string) => {
    if (action.includes("LOGIN") || action.includes("AUTH")) {
      return <Badge variant="info" className="text-[10px] font-mono">{action}</Badge>;
    }
    if (action.includes("DEACTIVATE") || action.includes("FAILED") || action.includes("REJECT")) {
      return <Badge variant="danger" className="text-[10px] font-mono">{action}</Badge>;
    }
    if (action.includes("ROLE") || action.includes("BROADCAST")) {
      return <Badge variant="warning" className="text-[10px] font-mono">{action}</Badge>;
    }
    if (action.includes("VERIFY") || action.includes("APPROVE") || action.includes("ACTIVATE")) {
      return <Badge variant="success" className="text-[10px] font-mono">{action}</Badge>;
    }
    return <Badge variant="default" className="text-[10px] font-mono">{action}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Security Audit Logs & Compliance Trail"
        description="Append-only immutable record of all administrative verifications, role adjustments, and security state modifications."
        category="OPERATIONS & TELEMETRY"
        actions={
          <Button
            size="sm"
            variant="outline"
            onClick={loadLogs}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs border-slate-700 bg-slate-900 text-slate-200"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-emerald-400" : ""}`} />
            <span>Refresh Trail</span>
          </Button>
        }
      />

      {/* Filter Bar */}
      <Card className="p-4 border-slate-800 bg-[#151F30]">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
            >
              <option value="">All Audit Actions</option>
              <option value="ADMIN_LOGIN">ADMIN_LOGIN</option>
              <option value="UPDATE_USER_ROLE">UPDATE_USER_ROLE</option>
              <option value="ACCOUNT_ACTIVATED">ACCOUNT_ACTIVATED</option>
              <option value="ACCOUNT_DEACTIVATED">ACCOUNT_DEACTIVATED</option>
              <option value="VERIFY_REPORT">VERIFY_REPORT</option>
              <option value="REJECT_REPORT">REJECT_REPORT</option>
              <option value="UPDATE_THREAT_INDICATOR">UPDATE_THREAT_INDICATOR</option>
              <option value="BROADCAST_THREAT_ALERT">BROADCAST_THREAT_ALERT</option>
            </select>

            <select
              value={resourceFilter}
              onChange={(e) => setResourceFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
            >
              <option value="">All Resource Types</option>
              <option value="USER">USER</option>
              <option value="REPORT">REPORT</option>
              <option value="THREAT">THREAT</option>
              <option value="EVIDENCE">EVIDENCE</option>
              <option value="SYSTEM">SYSTEM</option>
            </select>
          </div>

          <Badge variant="info" className="text-xs self-start md:self-auto font-mono">
            {logs.length} Entries Logged
          </Badge>
        </div>
      </Card>

      {/* Audit Log Stream */}
      <div className="space-y-2.5">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            Loading audit logs from immutable table...
          </div>
        ) : logs.length === 0 ? (
          <Card className="p-12 text-center border-slate-800 bg-[#151F30]">
            <ScrollText className="w-12 h-12 text-slate-600 mx-auto mb-3 opacity-50" />
            <h3 className="text-sm font-semibold text-slate-100">No Audit Events Found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
              No audit log entries match the selected filters.
            </p>
          </Card>
        ) : (
          logs.map((log) => (
            <Card
              key={log.id}
              className="p-3.5 border-slate-800 bg-[#151F30] hover:border-slate-700 transition flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs"
            >
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {getActionBadge(log.action)}
                  <span className="font-semibold text-slate-200 truncate">
                    {log.user_email || "System Service"}
                  </span>
                  <span className="font-mono text-slate-400 text-[11px]">
                    Target: {log.resource_type} [{log.resource_id.slice(0, 8)}]
                  </span>
                </div>

                <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-3">
                  <span>IP: <strong className="font-mono text-slate-300">{log.ip_address || "127.0.0.1"}</strong></span>
                  <span className="flex items-center gap-1 text-slate-500">
                    <Clock className="w-3 h-3" />
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="shrink-0 self-end md:self-center">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedLog(log)}
                  className="text-xs h-7 border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
                >
                  <Eye className="w-3 h-3 mr-1" />
                  Inspect Payload
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* DIALOG: Inspect Audit Event Payload */}
      <Dialog
        open={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        title={
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-emerald-400" />
            <span>Audit Log Event Inspector</span>
          </div>
        }
        description={`Audit ID: ${selectedLog?.id}`}
        maxWidth="lg"
      >
        {selectedLog && (
          <div className="space-y-4 py-2 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-slate-900 border border-slate-800">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Action Name</span>
                <span className="font-mono font-bold text-emerald-400 text-sm">{selectedLog.action}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Actor Email</span>
                <span className="font-semibold text-slate-200">{selectedLog.user_email || "System"}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Resource Type & Target</span>
                <span className="font-mono text-slate-300">{selectedLog.resource_type} / {selectedLog.resource_id}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Origin IP Address</span>
                <span className="font-mono text-slate-300">{selectedLog.ip_address || "127.0.0.1"}</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>Structured Audit Details Payload (JSON):</span>
                <button
                  type="button"
                  onClick={() => copyLogPayload(selectedLog.details)}
                  className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 text-[11px]"
                >
                  <Copy className="w-3 h-3" />
                  Copy JSON
                </button>
              </div>
              <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px] text-emerald-300/90 overflow-x-auto max-h-60">
                {JSON.stringify(selectedLog.details, null, 2)}
              </pre>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-800">
              <Button size="sm" variant="ghost" onClick={() => setSelectedLog(null)} className="text-xs">
                Close
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
