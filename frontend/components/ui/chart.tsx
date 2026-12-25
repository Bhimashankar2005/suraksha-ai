"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "./card";
import { useTheme } from "@/lib/theme-context";
import { cn } from "@/lib/utils";

export interface ChartContainerProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  height?: number | string;
}

export function ChartContainer({
  title,
  description,
  action,
  children,
  className,
  height = 260,
}: ChartContainerProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <Card className={cn("overflow-hidden", className)}>
      {(title || description || action) && (
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div>
            {title && <CardTitle>{title}</CardTitle>}
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          {action && <div>{action}</div>}
        </CardHeader>
      )}

      <CardContent className="pt-0">
        <div style={{ height }} className="w-full relative">
          {children}
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Returns theme-aware color tokens for Recharts or SVG charts
 */
export function useChartTheme() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return {
    isDark,
    gridColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#E2E8F0",
    textColor: isDark ? "#94A3B8" : "#64748B",
    primary: isDark ? "#10B981" : "#059669",
    secondary: isDark ? "#34D399" : "#10B981",
    danger: "#EF4444",
    warning: "#F59E0B",
    info: "#06B6D4",
    tooltipBg: isDark ? "#101827" : "#FFFFFF",
    tooltipBorder: isDark ? "rgba(255, 255, 255, 0.1)" : "#E2E8F0",
  };
}

