"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  ShieldAlert,
  FileText,
  Info,
  Trash2,
  ExternalLink,
  Check,
  Clock,
  Filter,
  Radio,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import {
  fetchNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  NotificationItem,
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
  EmptyState,
  useToast,
} from "@/components/ui";

export default function NotificationsPage() {
  const { success: toastSuccess, error: toastError } = useToast();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [filter, setFilter] = useState<"ALL" | "UNREAD" | "SECURITY_ALERT" | "REPORT_UPDATE">("ALL");

  useEffect(() => {
    loadNotifications();
  }, [filter]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const res = await fetchNotifications(filter === "UNREAD", 50, 0);
      setNotifications(res.items);
      setUnreadCount(res.unread_count);
    } catch {
      // User may be unauthenticated
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await markNotificationAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      toastSuccess("Marked as read.");
    } catch (err: unknown) {
      toastError(err instanceof Error ? err.message : "Failed to mark as read.");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
      toastSuccess("All notifications marked as read.");
    } catch (err: unknown) {
      toastError(err instanceof Error ? err.message : "Failed to mark all as read.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      toastSuccess("Notification removed.");
    } catch (err: unknown) {
      toastError(err instanceof Error ? err.message : "Failed to delete notification.");
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (filter === "SECURITY_ALERT") return n.category === "SECURITY_ALERT";
    if (filter === "REPORT_UPDATE") return n.category === "REPORT_UPDATE" || n.category === "THREAT_ADVISORY";
    return true;
  });

  return (
    <div className="space-y-8 max-w-4xl mx-auto w-full">
      {/* Page Header */}
      <PageHeader
        category="ACCOUNT"
        categoryIcon={<Bell className="w-3.5 h-3.5 text-emerald-400" />}
        title="Notifications & Advisories"
        description="Real-time security alerts, community threat notifications, and incident report verification updates."
        breadcrumbs={[
          { label: "Account" },
          { label: "Notifications" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={loadNotifications}
              loading={loading}
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Refresh
            </Button>
            {unreadCount > 0 && (
              <Button
                variant="primary"
                size="sm"
                onClick={handleMarkAllRead}
                leftIcon={<CheckCheck className="w-3.5 h-3.5" />}
              >
                Mark All Read ({unreadCount})
              </Button>
            )}
          </div>
        }
      />

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-3">
        <button
          onClick={() => setFilter("ALL")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            filter === "ALL"
              ? "bg-emerald-500 text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          All Notifications
        </button>
        <button
          onClick={() => setFilter("UNREAD")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
            filter === "UNREAD"
              ? "bg-emerald-500 text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <span>Unread</span>
          {unreadCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-bold">
              {unreadCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setFilter("SECURITY_ALERT")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            filter === "SECURITY_ALERT"
              ? "bg-emerald-500 text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          Security Alerts
        </button>
        <button
          onClick={() => setFilter("REPORT_UPDATE")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            filter === "REPORT_UPDATE"
              ? "bg-emerald-500 text-white shadow-sm"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          Report Updates
        </button>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {loading && notifications.length === 0 ? (
          <Card className="p-8 text-center text-xs text-slate-400 animate-pulse">
            Loading notification feed...
          </Card>
        ) : filteredNotifications.length === 0 ? (
          <EmptyState
            icon={<Bell className="w-8 h-8 text-slate-400" />}
            title="No Notifications"
            description="You are completely caught up! No active security advisories or unread alerts found."
          />
        ) : (
          filteredNotifications.map((item) => (
            <Card
              key={item.id}
              className={`p-4 sm:p-5 flex items-start justify-between gap-4 transition-all ${
                !item.is_read
                  ? "border-emerald-500/40 bg-emerald-500/[0.02]"
                  : "hover:border-slate-300 dark:hover:border-white/20"
              }`}
            >
              <div className="flex items-start gap-3.5 truncate">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                    item.category === "SECURITY_ALERT"
                      ? "bg-red-500/10 text-red-500"
                      : item.category === "REPORT_UPDATE"
                      ? "bg-blue-500/10 text-blue-500"
                      : "bg-emerald-500/10 text-emerald-500"
                  }`}
                >
                  {item.category === "SECURITY_ALERT" ? (
                    <ShieldAlert className="w-4 h-4" />
                  ) : item.category === "REPORT_UPDATE" ? (
                    <FileText className="w-4 h-4" />
                  ) : (
                    <Bell className="w-4 h-4" />
                  )}
                </div>

                <div className="space-y-1 truncate">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
                      {item.title}
                    </span>
                    {!item.is_read && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                    )}
                    <Badge variant="default" size="sm">
                      {item.category.replace(/_/g, " ")}
                    </Badge>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {item.message}
                  </p>

                  <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(item.created_at).toLocaleString()}
                    </span>

                    {item.action_url && (
                      <Link
                        href={item.action_url}
                        className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5 font-semibold"
                      >
                        <span>View Details</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {!item.is_read && (
                  <button
                    onClick={() => handleMarkAsRead(item.id)}
                    title="Mark as read"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-500 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => handleDelete(item.id)}
                  title="Delete notification"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
