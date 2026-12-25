"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { fetchUnreadNotificationCount } from "@/lib/api";
import { Sidebar, Navbar, CITIZEN_NAVIGATION_SECTIONS } from "@/components/ui";

export default function UserPortalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [unreadNotifs, setUnreadNotifs] = useState(0);

  // Load persistent sidebar collapsed preference
  useEffect(() => {
    try {
      const stored = localStorage.getItem("suraksha_sidebar_collapsed");
      if (stored) {
        setSidebarCollapsed(stored === "true");
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleToggleCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("suraksha_sidebar_collapsed", String(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
  };

  useEffect(() => {
    fetchUnreadNotificationCount()
      .then((res) => setUnreadNotifs(res.unread_count))
      .catch(() => {});
  }, [pathname]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row antialiased selection:bg-emerald-500 selection:text-[#080D18]">
      {/* Reusable Collapsible Citizen Sidebar */}
      <Sidebar
        sections={CITIZEN_NAVIGATION_SECTIONS}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleCollapse}
        unreadCount={unreadNotifs}
      />

      {/* Main Viewport Shell */}
      <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden min-w-0">
        {/* Sticky Top Navbar */}
        <Navbar
          mobileMenuOpen={mobileMenuOpen}
          onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
          collapsed={sidebarCollapsed}
          onToggleCollapse={handleToggleCollapse}
          unreadCount={unreadNotifs}
        />

        {/* Dynamic Page Content */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl mx-auto w-full animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
