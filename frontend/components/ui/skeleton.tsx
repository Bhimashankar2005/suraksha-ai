import React from "react";
import { cn } from "@/lib/utils";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "rect" | "circle" | "text" | "card";
  width?: string | number;
  height?: string | number;
}

export function Skeleton({ className, variant = "rect", width, height, style, ...props }: SkeletonProps) {
  const customStyle: React.CSSProperties = {
    ...style,
    ...(width ? { width } : {}),
    ...(height ? { height } : {}),
  };

  return (
    <div
      aria-hidden="true"
      style={customStyle}
      className={cn(
        "animate-pulse bg-slate-200/80 dark:bg-white/5",
        variant === "circle" && "rounded-full shrink-0",
        variant === "rect" && "rounded-xl",
        variant === "text" && "h-4 rounded-md my-1",
        variant === "card" && "h-36 rounded-2xl border border-slate-200 dark:border-white/5",
        className
      )}
      {...props}
    />
  );
}

