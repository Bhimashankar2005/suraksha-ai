import React from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { Badge } from "./badge";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface PageHeaderProps {
  category?: string;
  categoryIcon?: React.ReactNode;
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  category,
  categoryIcon,
  title,
  description,
  breadcrumbs,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn("space-y-3 pb-2", className)}>
      {/* Breadcrumbs */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <Link
            href="/dashboard"
            className="flex items-center gap-1 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          {breadcrumbs.map((b, i) => (
            <React.Fragment key={b.label}>
              <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
              {b.href ? (
                <Link
                  href={b.href}
                  className="hover:text-slate-800 dark:hover:text-slate-200 transition-colors truncate"
                >
                  {b.label}
                </Link>
              ) : (
                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {b.label}
                </span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}

      {/* Title & Actions Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          {category && (
            <div className="inline-flex items-center gap-1.5">
              <Badge variant="cyber" size="sm">
                {categoryIcon}
                <span>{category}</span>
              </Badge>
            </div>
          )}
          <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            {title}
          </h1>
          {description && (
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {actions && <div className="flex items-center gap-2.5 shrink-0 pt-1 sm:pt-0">{actions}</div>}
      </div>
    </div>
  );
}

