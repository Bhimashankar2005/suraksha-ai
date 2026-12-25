"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Bell,
  PhoneCall,
  ChevronRight,
  Home,
  Shield,
} from "lucide-react";
import { ThemeToggle } from "@/lib/theme-context";
import { LanguageSelector } from "./language-selector";
import { UserMenu } from "./user-menu";
import { CommandSearch } from "./command-search";
import { CITIZEN_NAVIGATION_SECTIONS, ADMIN_NAVIGATION_SECTIONS } from "./sidebar";
import { cn } from "@/lib/utils";

export interface NavbarProps {
  mobileMenuOpen?: boolean;
  onToggleMobileMenu?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  unreadCount?: number;
  isAdmin?: boolean;
}

export function Navbar({
  mobileMenuOpen = false,
  onToggleMobileMenu,
  collapsed = false,
  onToggleCollapse,
  unreadCount = 0,
  isAdmin = false,
}: NavbarProps) {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);

  // Compute active page and section for breadcrumbs
  const sections = isAdmin ? ADMIN_NAVIGATION_SECTIONS : CITIZEN_NAVIGATION_SECTIONS;
  let activeSection = "";
  let activeItemName = "";

  for (const sec of sections) {
    const item = sec.items.find((i) => i.href === pathname);
    if (item) {
      activeSection = sec.title;
      activeItemName = item.name;
      break;
    }
  }

  return (
    <>
      <header className="sticky top-0 z-30 w-full h-16 border-b transition-colors bg-white/80 dark:bg-[#080D18]/80 backdrop-blur-md border-slate-200/80 dark:border-white/10 px-3 sm:px-6 flex items-center justify-between">
        {/* Left: Sidebar Toggle Buttons & Breadcrumbs */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {/* Mobile Drawer Trigger */}
          {onToggleMobileMenu && (
            <button
              type="button"
              onClick={onToggleMobileMenu}
              className="md:hidden p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
              aria-label="Open mobile menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          {/* Desktop Collapse Toggle */}
          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="hidden md:flex p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? <PanelLeftOpen className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
            </button>
          )}

          {/* Breadcrumbs Navigation */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
            <Link
              href={isAdmin ? "/admin/dashboard" : "/dashboard"}
              className="hidden sm:flex items-center gap-1 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              <span>{isAdmin ? "SOC Console" : "Home"}</span>
            </Link>

            {activeSection && (
              <>
                <ChevronRight className="hidden sm:inline-block w-3 h-3 text-slate-400 shrink-0" />
                <span className="hidden sm:inline-block text-[11px] font-semibold text-slate-400 uppercase tracking-wider truncate">
                  {activeSection}
                </span>
              </>
            )}

            {activeItemName && (
              <>
                <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="font-bold text-slate-900 dark:text-white truncate">
                  {activeItemName}
                </span>
              </>
            )}
          </nav>
        </div>

        {/* Center: Global Search Bar Trigger */}
        <div className="flex-1 max-w-md mx-3 hidden lg:block">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs bg-slate-100 hover:bg-slate-200/80 dark:bg-[#101827] dark:hover:bg-[#151F30] text-slate-400 dark:text-slate-400 border border-slate-200 dark:border-white/10 transition-all shadow-sm"
          >
            <div className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-emerald-500" />
              <span>Search threats, tools, or helplines...</span>
            </div>
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono text-slate-500 bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 rounded-md">
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* Right Actions Cluster */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Mobile Search Button */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            title="Search"
          >
            <Search className="w-4 h-4 text-emerald-500" />
          </button>

          {/* Statutory 1930 Cyber Helpline Pill */}
          <a
            href="tel:1930"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-bold transition-all"
            title="Direct 24x7 Cybercrime Emergency Helpline"
          >
            <PhoneCall className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
            <span className="hidden md:inline">Helpline</span>
            <span>1930</span>
          </a>

          {/* Language Selector */}
          <LanguageSelector />

          {/* Theme Switcher */}
          <ThemeToggle />

          {/* Notifications Icon (User mode only) */}
          {!isAdmin && (
            <Link
              href="/notifications"
              className="relative p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-[#080D18]" />
              )}
            </Link>
          )}

          {/* User Menu Dropdown */}
          <div className="pl-1 sm:pl-1.5 border-l border-slate-200 dark:border-white/10">
            <UserMenu isAdmin={isAdmin} />
          </div>
        </div>
      </header>

      {/* Global Command Search Dialog */}
      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
