"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  Search,
  Shield,
  ShieldAlert,
  UserCheck,
  UserX,
  Filter,
  RefreshCw,
  Edit2,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Phone,
  Mail,
  Calendar
} from "lucide-react";
import {
  fetchAdminUsers,
  updateAdminUserRole,
  toggleAdminUserStatus,
  AdminUserListItem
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

export default function AdminUserManagementPage() {
  const { toast } = useToast();
  const [users, setUsers] = useState<AdminUserListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [activeFilter, setActiveFilter] = useState<string>("");

  // Edit role dialog state
  const [editingUser, setEditingUser] = useState<AdminUserListItem | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>("USER");
  const [savingRole, setSavingRole] = useState(false);

  useEffect(() => {
    loadUsers();
  }, [roleFilter, activeFilter]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const isActiveParam = activeFilter === "true" ? true : activeFilter === "false" ? false : undefined;
      const data = await fetchAdminUsers(
        searchTerm || undefined,
        roleFilter || undefined,
        isActiveParam
      );
      setUsers(data || []);
    } catch (err: any) {
      console.warn("User load error:", err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadUsers();
  };

  const handleOpenEditRole = (user: AdminUserListItem) => {
    setEditingUser(user);
    setSelectedRole(user.role);
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setSavingRole(true);
    try {
      await updateAdminUserRole(editingUser.id, selectedRole);
      toast({
        type: "success",
        title: "Role Updated",
        message: `${editingUser.email} role updated to ${selectedRole}.`
      });
      setEditingUser(null);
      loadUsers();
    } catch (err: any) {
      toast({
        type: "error",
        title: "Role Update Failed",
        message: err.message || "Could not update user role."
      });
    } finally {
      setSavingRole(false);
    }
  };

  const handleToggleStatus = async (user: AdminUserListItem) => {
    const nextStatus = !user.is_active;
    const actionText = nextStatus ? "activate" : "suspend";
    if (!confirm(`Are you sure you want to ${actionText} ${user.email}?`)) return;

    try {
      await toggleAdminUserStatus(user.id, nextStatus);
      toast({
        type: "success",
        title: "Account Status Updated",
        message: `${user.email} is now ${nextStatus ? "Active" : "Suspended"}.`
      });
      loadUsers();
    } catch (err: any) {
      toast({
        type: "error",
        title: "Status Toggle Failed",
        message: err.message || "Could not change user status."
      });
    }
  };

  function getRoleBadge(role: string) {
    switch (role.toUpperCase()) {
      case "ADMIN":
        return <Badge variant="warning" className="text-[10px] font-mono">ADMINISTRATOR</Badge>;
      case "COMMUNITY_MODERATOR":
        return <Badge variant="info" className="text-[10px] font-mono">MODERATOR</Badge>;
      default:
        return <Badge variant="default" className="text-[10px] font-mono">CITIZEN</Badge>;
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="User Directory & RBAC Governance"
        description="Manage user credentials, assign role-based access controls, and audit citizen activity telemetry."
        category="SOC COMMAND"
        actions={
          <Button
            size="sm"
            variant="outline"
            onClick={loadUsers}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs border-slate-700 bg-slate-900 text-slate-200"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-emerald-400" : ""}`} />
            <span>Refresh Users</span>
          </Button>
        }
      />

      {/* Filter and Search Bar */}
      <Card className="p-4 border-slate-800 bg-[#151F30]">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
            >
              <option value="">All Roles</option>
              <option value="ADMIN">Administrators</option>
              <option value="COMMUNITY_MODERATOR">Moderators</option>
              <option value="USER">Citizens</option>
            </select>

            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
            >
              <option value="">All Account Statuses</option>
              <option value="true">Active Only</option>
              <option value="false">Suspended Only</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 md:w-64">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
              <Input
                placeholder="Search email, name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 text-xs h-8"
              />
            </div>
            <Button type="submit" size="sm" className="h-8 text-xs">
              Filter
            </Button>
          </div>
        </form>
      </Card>

      {/* Users List */}
      <div className="space-y-3">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            Loading user directory...
          </div>
        ) : users.length === 0 ? (
          <Card className="p-12 text-center border-slate-800 bg-[#151F30]">
            <Users className="w-12 h-12 text-slate-600 mx-auto mb-3 opacity-50" />
            <h3 className="text-sm font-semibold text-slate-100">No Users Match Query</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
              No registered user accounts match the selected role or search parameters.
            </p>
          </Card>
        ) : (
          <div className="space-y-2.5">
            {users.map((u) => (
              <Card
                key={u.id}
                className="p-4 border-slate-800 bg-[#151F30] hover:border-slate-700 transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {getRoleBadge(u.role)}
                    <Badge variant={u.is_active ? "success" : "danger"} className="text-[10px]">
                      {u.is_active ? "ACTIVE" : "SUSPENDED"}
                    </Badge>
                    {u.is_verified && (
                      <Badge variant="info" className="text-[10px]">
                        VERIFIED
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-100 text-sm truncate">
                      {u.email}
                    </span>
                    {u.full_name && (
                      <span className="text-xs text-slate-400 font-medium">
                        ({u.full_name})
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
                    {u.phone_number && (
                      <span className="flex items-center gap-1 font-mono">
                        <Phone className="w-3 h-3 text-slate-500" />
                        {u.phone_number}
                      </span>
                    )}
                    <span>Total Scans: <strong className="text-slate-200 font-mono">{u.scans_count}</strong></span>
                    <span>Reports: <strong className="text-slate-200 font-mono">{u.reports_count}</strong></span>
                    <span className="flex items-center gap-1 text-slate-500">
                      <Calendar className="w-3 h-3" />
                      Joined {new Date(u.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="shrink-0 self-end md:self-center flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleOpenEditRole(u)}
                    className="text-xs border-slate-700 bg-slate-900 text-slate-200"
                  >
                    <Edit2 className="w-3 h-3 mr-1" />
                    Change Role
                  </Button>

                  <Button
                    size="sm"
                    variant={u.is_active ? "outline" : "primary"}
                    onClick={() => handleToggleStatus(u)}
                    className={`text-xs ${
                      u.is_active
                        ? "border-red-500/40 text-red-400 hover:bg-red-950/30"
                        : "bg-emerald-600 hover:bg-emerald-500 text-white"
                    }`}
                  >
                    {u.is_active ? "Suspend" : "Activate"}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* DIALOG: Edit User Role */}
      <Dialog
        open={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        title={
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-emerald-400" />
            <span>Update User Authorization Role</span>
          </div>
        }
        description={`Modify role-based access control permissions for ${editingUser?.email}.`}
        maxWidth="md"
      >
        {editingUser && (
          <form onSubmit={handleSaveRole} className="space-y-4 py-2">
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1 text-xs">
              <span className="text-slate-400 block">User Account:</span>
              <strong className="text-slate-200 block text-sm font-mono">{editingUser.email}</strong>
              <span className="text-slate-400 block text-[11px] pt-1">
                Current Role: <span className="font-semibold text-emerald-400">{editingUser.role}</span>
              </span>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300">Target Role *</label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold"
              >
                <option value="USER">USER (Citizen - Standard Scanning & Education)</option>
                <option value="COMMUNITY_MODERATOR">COMMUNITY_MODERATOR (Queue Triage & Moderation)</option>
                <option value="ADMIN">ADMIN (Full SOC Control, RBAC & Broadcast Access)</option>
              </select>
            </div>

            <div className="p-3 rounded-lg bg-blue-950/20 border border-blue-500/30 text-xs text-blue-200 flex items-start gap-2">
              <Shield className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>
                <strong>Safeguard Enforced:</strong> The backend strictly prevents demoting the last active Administrator on the platform.
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <Button type="button" variant="ghost" onClick={() => setEditingUser(null)} className="text-xs">
                Cancel
              </Button>
              <Button type="submit" disabled={savingRole} className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white">
                {savingRole ? "Updating..." : "Commit Role Assignment"}
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
}
