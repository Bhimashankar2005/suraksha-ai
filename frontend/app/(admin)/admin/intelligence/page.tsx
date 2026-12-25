"use client";

import React, { useState, useEffect } from "react";
import {
  Radio,
  Search,
  Filter,
  RefreshCw,
  Megaphone,
  CheckCircle2,
  AlertTriangle,
  Edit2,
  Clock,
  Shield,
  ShieldAlert,
  Send,
  Lock,
  ExternalLink
} from "lucide-react";
import {
  fetchAdminThreats,
  updateAdminThreat,
  broadcastThreatAlert,
  AdminThreatItem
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

export default function AdminThreatIntelligencePage() {
  const { toast } = useToast();
  const [threats, setThreats] = useState<AdminThreatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeOnly, setActiveOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState("ALL");

  // Edit threat modal state
  const [editingThreat, setEditingThreat] = useState<AdminThreatItem | null>(null);
  const [editLevel, setEditLevel] = useState<string>("HIGH");
  const [editActive, setEditActive] = useState<boolean>(true);
  const [editDesc, setEditDesc] = useState<string>("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadThreats();
  }, [activeOnly]);

  const loadThreats = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminThreats(activeOnly);
      setThreats(data || []);
    } catch (err: any) {
      console.warn("Error loading threats:", err);
      setThreats([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEdit = (t: AdminThreatItem) => {
    setEditingThreat(t);
    setEditLevel(t.threat_level);
    setEditActive(t.is_active);
    setEditDesc(t.description || "");
  };

  const handleSaveThreat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingThreat) return;

    setSaving(true);
    try {
      const updated = await updateAdminThreat(editingThreat.id, {
        threat_level: editLevel,
        is_active: editActive,
        description: editDesc.trim() || undefined
      });

      setThreats((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      toast({ type: "success", title: "Threat Updated", message: `Indicator ${updated.indicator_value} saved.` });
      setEditingThreat(null);
    } catch (err: any) {
      toast({ type: "error", title: "Update Failed", message: err.message || "Failed to save threat." });
    } finally {
      setSaving(false);
    }
  };

  const handleBroadcast = async (threat: AdminThreatItem) => {
    if (!confirm(`Broadcast emergency alert for ${threat.indicator_value} to all active citizens?`)) return;

    try {
      const res = await broadcastThreatAlert(threat.id);
      toast({
        type: "success",
        title: "Threat Broadcasted",
        message: `Alert sent to ${res.recipient_count} citizens.`
      });
    } catch (err: any) {
      toast({
        type: "error",
        title: "Broadcast Failed",
        message: err.message || "Could not broadcast alert."
      });
    }
  };

  const filteredThreats = threats.filter((t) => {
    if (severityFilter !== "ALL" && t.threat_level !== severityFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        t.indicator_value.toLowerCase().includes(q) ||
        t.indicator_type.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  function getSeverityBadge(level: string) {
    switch (level) {
      case "CRITICAL":
        return <Badge variant="danger" className="text-[10px]">CRITICAL</Badge>;
      case "HIGH":
        return <Badge variant="warning" className="text-[10px]">HIGH</Badge>;
      case "MEDIUM":
        return <Badge variant="info" className="text-[10px]">MEDIUM</Badge>;
      default:
        return <Badge variant="default" className="text-[10px]">{level}</Badge>;
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Threat Intelligence Operations"
        description="Curate verified threat indicators, calibrate severity classifications, and dispatch high-priority advisories."
        category="SOC COMMAND"
        actions={
          <Button
            size="sm"
            variant="outline"
            onClick={loadThreats}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs border-slate-700 bg-slate-900 text-slate-200"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-emerald-400" : ""}`} />
            <span>Sync Indicators</span>
          </Button>
        }
      />

      {/* Filter and Search Bar */}
      <Card className="p-4 border-slate-800 bg-[#151F30]">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveOnly(!activeOnly)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeOnly
                  ? "bg-emerald-600 text-white shadow"
                  : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              {activeOnly ? "Showing Active Only" : "Show Active & Retired"}
            </button>

            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          <div className="relative md:w-64">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
            <Input
              placeholder="Search indicators, domain, hash..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 text-xs h-8"
            />
          </div>
        </div>
      </Card>

      {/* Threat Indicators List */}
      <div className="space-y-3">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            Loading threat intelligence repository...
          </div>
        ) : filteredThreats.length === 0 ? (
          <Card className="p-12 text-center border-slate-800 bg-[#151F30]">
            <Radio className="w-12 h-12 text-slate-600 mx-auto mb-3 opacity-50" />
            <h3 className="text-sm font-semibold text-slate-100">No Indicators Found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
              No threat indicators match the selected filters. Verify reports in the moderation queue to promote new threats.
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredThreats.map((threat) => (
              <Card
                key={threat.id}
                className="p-4 border-slate-800 bg-[#151F30] hover:border-slate-700 transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="info" className="text-[10px] font-mono">
                      {threat.indicator_type}
                    </Badge>
                    {getSeverityBadge(threat.threat_level)}
                    <span className="text-[11px] text-slate-400 font-mono">
                      {threat.incident_count} reports linked
                    </span>
                    {threat.is_active ? (
                      <Badge variant="success" className="text-[10px]">ACTIVE INTEL</Badge>
                    ) : (
                      <Badge variant="default" className="text-[10px]">RETIRED</Badge>
                    )}
                  </div>

                  <div className="font-mono text-sm font-bold text-emerald-400 truncate">
                    {threat.indicator_value}
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                    {threat.description}
                  </p>

                  <div className="text-[10px] text-slate-500 flex items-center gap-3">
                    <span>Registered: {new Date(threat.created_at).toLocaleDateString()}</span>
                    <span>Updated: {new Date(threat.updated_at).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="shrink-0 self-end md:self-center flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleOpenEdit(threat)}
                    className="text-xs border-slate-700 bg-slate-900 text-slate-200"
                  >
                    <Edit2 className="w-3.5 h-3.5 mr-1" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleBroadcast(threat)}
                    className="text-xs flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white font-semibold"
                  >
                    <Megaphone className="w-3.5 h-3.5" />
                    Broadcast
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* DIALOG: Edit Threat Indicator */}
      <Dialog
        open={Boolean(editingThreat)}
        onClose={() => setEditingThreat(null)}
        title={
          <div className="flex items-center gap-2">
            <Radio className="w-5 h-5 text-emerald-400" />
            <span>Modify Threat Indicator</span>
          </div>
        }
        description="Update severity classification, active advisory status, or public threat description."
        maxWidth="md"
      >
        {editingThreat && (
          <form onSubmit={handleSaveThreat} className="space-y-4 py-2">
            <div>
              <label className="text-xs font-medium text-slate-300">Indicator Value</label>
              <div className="mt-1 p-2 rounded bg-slate-900 border border-slate-800 font-mono text-xs text-emerald-300">
                {editingThreat.indicator_value} ({editingThreat.indicator_type})
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-300">Threat Severity</label>
                <select
                  value={editLevel}
                  onChange={(e) => setEditLevel(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold"
                >
                  <option value="CRITICAL">CRITICAL</option>
                  <option value="HIGH">HIGH</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="LOW">LOW</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300">Active Status</label>
                <select
                  value={String(editActive)}
                  onChange={(e) => setEditActive(e.target.value === "true")}
                  className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold"
                >
                  <option value="true">ACTIVE (Broadcastable)</option>
                  <option value="false">RETIRED / INACTIVE</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300">Threat Advisory Description</label>
              <textarea
                rows={3}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                placeholder="Description of attack patterns and recommended defense..."
                className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <Button type="button" variant="ghost" onClick={() => setEditingThreat(null)} className="text-xs">
                Cancel
              </Button>
              <Button type="submit" disabled={saving} className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white">
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
}
