"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, Settings, Bell, LogOut, ShieldCheck, ChevronDown } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export function UserMenu({ isAdmin = false }: { isAdmin?: boolean }) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    if (isAdmin) {
      router.push("/admin/login");
    } else {
      router.push("/login");
    }
  };

  const initial = user?.full_name ? user.full_name.charAt(0).toUpperCase() : "U";

  return (
    <div className="relative inline-block" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        <div
          className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
            isAdmin
              ? "bg-amber-500/20 text-amber-500 border border-amber-500/30"
              : "bg-emerald-500/20 text-emerald-500 border border-emerald-500/30"
          }`}
        >
          {initial}
        </div>
        <div className="hidden lg:flex flex-col text-left">
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[110px] leading-tight">
            {user?.full_name || (isAdmin ? "SOC Officer" : "Citizen")}
          </span>
          <span className="text-[10px] text-slate-400 leading-tight">
            {isAdmin ? "Admin Console" : "Verified Account"}
          </span>
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 mt-2 z-50 w-56 py-2 rounded-2xl shadow-2xl border bg-white dark:bg-[#151F30] border-slate-200 dark:border-white/10 animate-scale-in"
        >
          {/* User Summary Header */}
          <div className="px-4 py-2.5 border-b border-slate-100 dark:border-white/5">
            <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
              {user?.full_name || "Citizen Defender"}
            </div>
            <div className="text-[11px] text-slate-500 truncate mt-0.5">
              {user?.email || "citizen@suraksha.local"}
            </div>
            <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              <ShieldCheck className="w-3 h-3" />
              <span>Role: {user?.role || (isAdmin ? "ADMIN" : "USER")}</span>
            </div>
          </div>

          {/* Links */}
          <div className="py-1">
            <Link
              href="/profile"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              <User className="w-4 h-4 text-slate-400" />
              <span>My Profile</span>
            </Link>

            <Link
              href="/settings"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              <Settings className="w-4 h-4 text-slate-400" />
              <span>Settings & Accessibility</span>
            </Link>

            <Link
              href="/notifications"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              <Bell className="w-4 h-4 text-slate-400" />
              <span>Notifications</span>
            </Link>
          </div>

          {/* Sign Out */}
          <div className="pt-1 border-t border-slate-100 dark:border-white/5">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors text-left"
            >
              <LogOut className="w-4 h-4 text-red-500" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

