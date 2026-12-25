import React from "react";
import { ShieldCheck, AlertTriangle, ShieldAlert } from "lucide-react";
import { Badge } from "./badge";
import { cn } from "@/lib/utils";

export interface RiskGaugeProps {
  score: number; // 0 to 100
  size?: "sm" | "md" | "lg";
  variant?: "radial" | "linear";
  showLabel?: boolean;
  showIcon?: boolean;
  className?: string;
}

export function RiskGauge({
  score,
  size = "md",
  variant = "radial",
  showLabel = true,
  showIcon = true,
  className,
}: RiskGaugeProps) {
  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));

  const getTier = (s: number) => {
    if (s >= 70) {
      return {
        level: "CRITICAL THREAT",
        colorClass: "text-red-500 dark:text-red-400",
        strokeColor: "#EF4444",
        badgeVariant: "danger" as const,
        icon: <ShieldAlert className="w-5 h-5 text-red-500 shrink-0" />,
      };
    }
    if (s >= 30) {
      return {
        level: "SUSPICIOUS THREAT",
        colorClass: "text-amber-500 dark:text-amber-400",
        strokeColor: "#F59E0B",
        badgeVariant: "warning" as const,
        icon: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />,
      };
    }
    return {
      level: "SAFE / LOW RISK",
      colorClass: "text-emerald-500 dark:text-emerald-400",
      strokeColor: "#10B981",
      badgeVariant: "success" as const,
      icon: <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />,
    };
  };

  const tier = getTier(clampedScore);

  if (variant === "linear") {
    return (
      <div className={cn("w-full space-y-2", className)}>
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-bold">
            {showIcon && tier.icon}
            <span className={tier.colorClass}>{tier.level}</span>
          </div>
          <span className="font-mono font-extrabold text-sm text-slate-900 dark:text-white">
            {clampedScore}/100
          </span>
        </div>

        <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${clampedScore}%`,
              backgroundColor: tier.strokeColor,
            }}
          />
        </div>
      </div>
    );
  }

  // Radial / Circular Gauge
  const dimensions = {
    sm: { diameter: 72, strokeWidth: 6, textSize: "text-base", subSize: "text-[9px]" },
    md: { diameter: 104, strokeWidth: 8, textSize: "text-2xl", subSize: "text-[11px]" },
    lg: { diameter: 140, strokeWidth: 10, textSize: "text-3xl", subSize: "text-xs" },
  }[size];

  const radius = (dimensions.diameter - dimensions.strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;

  return (
    <div className={cn("flex flex-col items-center justify-center space-y-2 select-none", className)}>
      <div className="relative inline-flex items-center justify-center">
        <svg
          width={dimensions.diameter}
          height={dimensions.diameter}
          className="rotate-[-90deg] transition-all duration-500"
        >
          {/* Background Track */}
          <circle
            cx={dimensions.diameter / 2}
            cy={dimensions.diameter / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={dimensions.strokeWidth}
            fill="transparent"
            className="text-slate-200 dark:text-white/10"
          />
          {/* Active Meter */}
          <circle
            cx={dimensions.diameter / 2}
            cy={dimensions.diameter / 2}
            r={radius}
            stroke={tier.strokeColor}
            strokeWidth={dimensions.strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={cn("font-mono font-black tracking-tight", dimensions.textSize, tier.colorClass)}>
            {clampedScore}
          </span>
          <span className={cn("font-semibold text-slate-400 dark:text-slate-500 uppercase", dimensions.subSize)}>
            / 100
          </span>
        </div>
      </div>

      {showLabel && (
        <Badge variant={tier.badgeVariant} size="sm" dot>
          {tier.level}
        </Badge>
      )}
    </div>
  );
}

