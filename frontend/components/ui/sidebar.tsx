"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Shield,
  PhoneCall,
  X,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  MessageSquareWarning,
  Link2,
  FileSearch,
  Mic,
  Video,
  EyeOff,
  Bot,
  Users,
  Radio,
  Lock,
  UserCheck,
  HeartHandshake,
  GraduationCap,
  Bell,
  User,
  Settings,
  LayoutGrid,
  ShieldAlert,
  ScrollText,
  Sliders,
  MapPin,
  WifiOff,
  Cpu,
  Activity,
} from "lucide-react";
import { Tooltip } from "./tooltip";
import { cn } from "@/lib/utils";

export interface NavSection {
  title: string;
  items: {
    name: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number | string;
  }[];
}

export const CITIZEN_NAVIGATION_SECTIONS: NavSection[] = [
  {
    title: "OVERVIEW",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "AI PROTECTION",
    items: [
      { name: "Scam Detection", href: "/scam-detection", icon: MessageSquareWarning },
      { name: "URL Scanner", href: "/url-scanner", icon: Link2 },
      { name: "Screenshot Scanner", href: "/screenshot-scanner", icon: FileSearch },
      { name: "Voice Analysis", href: "/voice-analysis", icon: Mic },
      { name: "Deepfake Analysis", href: "/deepfake-analysis", icon: Video },
      { name: "Privacy Protection", href: "/privacy-protection", icon: EyeOff },
    ],
  },
  {
    title: "INTELLIGENCE",
    items: [
      { name: "AI Cyber Assistant", href: "/assistant", icon: Bot },
      { name: "Community Reports", href: "/community-reports", icon: Users },
      { name: "Threat Intelligence", href: "/threat-map", icon: MapPin },
    ],
  },
  {
    title: "PERSONAL SAFETY",
    items: [
      { name: "Evidence Vault", href: "/evidence-vault", icon: Lock },
      { name: "Family Safety", href: "/family-safety", icon: PhoneCall },
      { name: "Senior Protection", href: "/senior-protection", icon: UserCheck },
      { name: "Women's Safety", href: "/women-safety", icon: HeartHandshake },
      { name: "Offline Safety", href: "/offline-safety", icon: WifiOff },
    ],
  },
  {
    title: "LEARNING",
    items: [
      { name: "Cyber Academy", href: "/cyber-awareness", icon: GraduationCap },
    ],
  },
  {
    title: "ACCOUNT",
    items: [
      { name: "Notifications", href: "/notifications", icon: Bell },
      { name: "My Profile", href: "/profile", icon: User },
      { name: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

export const ADMIN_NAVIGATION_SECTIONS: NavSection[] = [
  {
    title: "SOC COMMAND",
    items: [
      { name: "Overview", href: "/admin/dashboard", icon: LayoutGrid },
      { name: "Threat Intelligence", href: "/admin/intelligence", icon: Radio },
      { name: "Community Reports", href: "/admin/reports", icon: Users },
      { name: "User Management", href: "/admin/users", icon: UserCheck },
    ],
  },
  {
    title: "OPERATIONS & TELEMETRY",
    items: [
      { name: "Security Monitoring", href: "/admin/security", icon: ShieldAlert },
      { name: "Audit Logs", href: "/admin/audit-logs", icon: ScrollText },
      { name: "Model Performance", href: "/admin/models", icon: Cpu },
      { name: "System Health", href: "/admin/system-health", icon: Activity },
    ],
  },
  {
    title: "SWITCH VIEW",
    items: [
      { name: "Citizen View", href: "/dashboard", icon: Shield },
    ],
  },
];

export interface SidebarProps {
  sections?: NavSection[];
  mobileOpen: boolean;
  onCloseMobile: () => void;
  isAdmin?: boolean;
  unreadCount?: number;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function Sidebar({
  sections,
  mobileOpen,
  onCloseMobile,
  isAdmin = false,
  unreadCount = 0,
  collapsed = false,
  onToggleCollapse,
}: SidebarProps) {
  const pathname = usePathname();
  const navSections = sections || (isAdmin ? ADMIN_NAVIGATION_SECTIONS : CITIZEN_NAVIGATION_SECTIONS);

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 dark:bg-black/75 backdrop-blur-sm md:hidden animate-fade-in"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Root */}
      <aside
        className={cn(
          "fixed md:sticky top-0 left-0 z-40 h-screen flex flex-col justify-between transition-all duration-200 ease-in-out shrink-0 select-none",
          "bg-white dark:bg-[#080D18] border-r border-slate-200 dark:border-white/10",
          collapsed ? "md:w-20" : "md:w-64",
          mobileOpen ? "translate-x-0 w-64 shadow-2xl" : "-translate-x-full md:translate-x-0"
        )}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Brand Header */}
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-white/10 flex items-center justify-between">
            <Link
              href={isAdmin ? "/admin/dashboard" : "/"}
              onClick={onCloseMobile}
              className="flex items-center gap-3 overflow-hidden"
            >
              <div
                className={cn(
                  "w-9 h-9 rounded-xl flex items-center justify-center font-bold shadow-md shrink-0",
                  isAdmin
                    ? "bg-gradient-to-tr from-amber-600 to-amber-400 text-slate-950 shadow-amber-500/20"
                    : "bg-gradient-to-tr from-emerald-600 to-teal-500 text-[#080D18] shadow-emerald-500/20"
                )}
              >
                <Shield className="w-5 h-5" />
              </div>

              {(!collapsed || mobileOpen) && (
                <div className="truncate">
                  <div className="font-extrabold text-base tracking-wider text-slate-900 dark:text-white leading-tight truncate">
                    SURAKSHA
                    <span className={isAdmin ? "text-amber-500" : "text-emerald-500"}>
                      {isAdmin ? " SOC" : " AI"}
                    </span>
                  </div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 truncate">
                    {isAdmin ? "Restricted Console" : "Digital Safety Platform"}
                  </div>
                </div>
              )}
            </Link>

            {/* Mobile Close Button */}
            <button
              onClick={onCloseMobile}
              className="md:hidden p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Sections */}
          <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
            {navSections.map((section) => (
              <div key={section.title} className="space-y-1">
                {/* Section Header */}
                {!collapsed || mobileOpen ? (
                  <div className="px-3 pt-2 pb-1 text-[10px] font-extrabold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                    {section.title}
                  </div>
                ) : (
                  <div className="h-[1px] bg-slate-200 dark:bg-white/10 my-2 mx-2" />
                )}

                {/* Section Items */}
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  const isNotifications = item.href === "/notifications" && unreadCount > 0;

                  const linkContent = (
                    <Link
                      href={item.href}
                      onClick={onCloseMobile}
                      className={cn(
                        "flex items-center rounded-xl font-medium transition-all duration-150 text-xs sm:text-sm",
                        collapsed && !mobileOpen
                          ? "justify-center p-2.5"
                          : "justify-between px-3 py-2",
                        isActive
                          ? isAdmin
                            ? "bg-amber-500 text-slate-950 font-bold shadow-sm shadow-amber-500/20"
                            : "bg-emerald-500 text-[#080D18] font-bold shadow-sm shadow-emerald-500/20"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/5"
                      )}
                    >
                      <div className="flex items-center gap-3 truncate">
                        <Icon
                          className={cn(
                            "w-4 h-4 shrink-0",
                            isActive
                              ? (isAdmin ? "text-slate-950" : "text-[#080D18]")
                              : "text-slate-400"
                          )}
                        />
                        {(!collapsed || mobileOpen) && <span className="truncate">{item.name}</span>}
                      </div>

                      {(!collapsed || mobileOpen) && isNotifications && (
                        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-red-500 text-white shadow-sm">
                          {unreadCount}
                        </span>
                      )}

                      {collapsed && !mobileOpen && isNotifications && (
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-[#080D18]" />
                      )}
                    </Link>
                  );

                  if (collapsed && !mobileOpen) {
                    return (
                      <Tooltip key={item.name} content={`${item.name} (${section.title})`} position="right">
                        {linkContent}
                      </Tooltip>
                    );
                  }

                  return <React.Fragment key={item.name}>{linkContent}</React.Fragment>;
                })}
              </div>
            ))}
          </nav>

          {/* Desktop Collapse Button & Helpline Footer */}
          <div className="p-3 border-t border-slate-100 dark:border-white/10 bg-slate-50/50 dark:bg-[#101827]/40 space-y-2">
            {/* 1930 Statutory Quick Helpline */}
            {(!collapsed || mobileOpen) ? (
              <a
                href="tel:1930"
                className="flex items-center justify-between p-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold transition-all"
              >
                <div className="flex items-center gap-2">
                  <PhoneCall className="w-4 h-4 text-amber-500 animate-pulse" />
                  <span>Helpline 1930</span>
                </div>
                <span className="font-mono text-amber-500">24x7</span>
              </a>
            ) : (
              <Tooltip content="Emergency Cybercrime Helpline: 1930" position="right">
                <a
                  href="tel:1930"
                  className="flex items-center justify-center p-2.5 rounded-xl bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 transition-all"
                  aria-label="Call 1930"
                >
                  <PhoneCall className="w-4 h-4 animate-pulse" />
                </a>
              </Tooltip>
            )}

            {/* Desktop Expand / Collapse Trigger */}
            {onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="hidden md:flex w-full items-center justify-center p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/5 transition-colors text-xs font-medium"
                title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                {collapsed ? (
                  <ChevronRight className="w-4 h-4" />
                ) : (
                  <div className="flex items-center gap-2">
                    <ChevronLeft className="w-4 h-4" />
                    <span className="text-[11px] font-semibold text-slate-400">Collapse Sidebar</span>
                  </div>
                )}
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
