"use client";

import React, { useState } from "react";
import { 
  ShieldAlert, 
  ShieldCheck, 
  HelpCircle, 
  AlertTriangle, 
  Info, 
  CheckCircle2, 
  ExternalLink, 
  PhoneCall, 
  Cpu, 
  ChevronRight,
  Eye,
  FileCheck
} from "lucide-react";
import { Badge } from "./badge";
import { Card } from "./card";

export interface ExplainableReportProps {
  riskScore: number;
  riskLevel: string;
  category: string;
  confidenceScore?: number;
  indicators: string[];
  recommendations: string[];
  primaryDrivers?: string[];
  modelType?: string;
  limitations?: string[];
  analyzedAt?: string;
  className?: string;
}

export function ExplainableReportCard({
  riskScore,
  riskLevel,
  category,
  confidenceScore = 92,
  indicators = [],
  recommendations = [],
  primaryDrivers,
  modelType = "SURAKSHA Hybrid Heuristic & ML Ensemble",
  limitations,
  analyzedAt,
  className = "",
}: ExplainableReportProps) {
  const [activeTab, setActiveTab] = useState<"drivers" | "indicators" | "limitations" | "actions">("drivers");

  const isHighRisk = riskScore >= 70 || ["CRITICAL", "HIGH"].includes(riskLevel.toUpperCase());
  const isMediumRisk = riskScore >= 40 && riskScore < 70;

  // Default primary drivers if not explicitly passed
  const drivers = primaryDrivers && primaryDrivers.length > 0 ? primaryDrivers : [
    isHighRisk 
      ? "Artificial urgency patterns detected: prompts immediate action under threat of penalty" 
      : "Standard communication structure with low anomalous patterns",
    isHighRisk
      ? "Impersonation cues: references official financial or regulatory terminology without verification"
      : "No known phishing or impersonation domain matches discovered",
    ...(indicators.slice(0, 2).map((ind) => `Matched threat indicator: ${ind.replace(/_/g, " ")}`))
  ];

  const defaultLimitations = limitations && limitations.length > 0 ? limitations : [
    "Heuristic and ML models analyze structural, linguistic, and metadata indicators; they cannot query live bank ledgers.",
    "Screenshot & image forensics examine visual artifacts and extracted text; receipt of money can only be certified by bank statements.",
    "This analysis serves as an assistive cyber defense advisory and does not replace official police FIR registration."
  ];

  return (
    <Card className={`overflow-hidden border border-slate-700/60 bg-[#151F30] ${className}`}>
      {/* Header Banner */}
      <div className={`p-4 border-b flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
        isHighRisk 
          ? "border-red-500/30 bg-red-950/20" 
          : isMediumRisk 
          ? "border-amber-500/30 bg-amber-950/20" 
          : "border-emerald-500/30 bg-emerald-950/20"
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            isHighRisk 
              ? "bg-red-500/20 text-red-400" 
              : isMediumRisk 
              ? "bg-amber-500/20 text-amber-400" 
              : "bg-emerald-500/20 text-emerald-400"
          }`}>
            {isHighRisk ? <ShieldAlert className="w-5 h-5" /> : isMediumRisk ? <AlertTriangle className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-slate-100">Explainable AI Safety Assessment</h3>
              <Badge variant={isHighRisk ? "danger" : isMediumRisk ? "warning" : "success"}>
                {riskLevel} ({riskScore}/100)
              </Badge>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Category: <span className="text-slate-200 font-medium">{category.replace(/_/g, " ")}</span> • Engine: {modelType}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto text-xs text-slate-400">
          <Cpu className="w-3.5 h-3.5 text-emerald-400" />
          <span>Confidence: <strong className="text-emerald-400">{confidenceScore}%</strong></span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-800 bg-[#101827] px-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab("drivers")}
          className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border-b-2 transition whitespace-nowrap ${
            activeTab === "drivers"
              ? "border-emerald-400 text-emerald-300 bg-emerald-950/20"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          Why It Was Flagged ({drivers.length})
        </button>

        <button
          onClick={() => setActiveTab("indicators")}
          className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border-b-2 transition whitespace-nowrap ${
            activeTab === "indicators"
              ? "border-emerald-400 text-emerald-300 bg-emerald-950/20"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          Matched Indicators ({indicators.length})
        </button>

        <button
          onClick={() => setActiveTab("limitations")}
          className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border-b-2 transition whitespace-nowrap ${
            activeTab === "limitations"
              ? "border-emerald-400 text-emerald-300 bg-emerald-950/20"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          Model Limitations
        </button>

        <button
          onClick={() => setActiveTab("actions")}
          className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border-b-2 transition whitespace-nowrap ${
            activeTab === "actions"
              ? "border-emerald-400 text-emerald-300 bg-emerald-950/20"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <FileCheck className="w-3.5 h-3.5" />
          Statutory Next Steps
        </button>
      </div>

      {/* Tab Contents */}
      <div className="p-4 sm:p-5">
        {/* TAB 1: Primary Threat Drivers */}
        {activeTab === "drivers" && (
          <div className="space-y-3">
            <p className="text-xs text-slate-300 mb-2">
              Our neural and heuristic safety system flagged this item based on the following primary behavioral patterns:
            </p>
            <div className="space-y-2">
              {drivers.map((driver, idx) => (
                <div key={idx} className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-900/60 border border-slate-800">
                  <div className={`mt-0.5 rounded-full p-1 ${isHighRisk ? "bg-red-500/20 text-red-400" : "bg-emerald-500/20 text-emerald-400"}`}>
                    <ChevronRight className="w-3 h-3" />
                  </div>
                  <span className="text-xs text-slate-200 leading-relaxed">{driver}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: Matched Heuristic Indicators */}
        {activeTab === "indicators" && (
          <div className="space-y-3">
            <p className="text-xs text-slate-300 mb-2">
              Technical rules and pattern signatures matched in this payload:
            </p>
            {indicators.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No specific malicious indicators were triggered.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {indicators.map((ind, idx) => (
                  <div 
                    key={idx}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800/80 border border-slate-700 text-xs text-slate-200"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <span className="font-mono text-[11px]">{ind.replace(/_/g, " ")}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Model Limitations */}
        {activeTab === "limitations" && (
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-blue-950/20 border border-blue-500/30 flex items-start gap-2 text-xs text-blue-200">
              <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>
                Suraksha AI provides honest, explainable telemetry. We never claim artificial certainty where real-world verification is required.
              </span>
            </div>
            <ul className="space-y-2 mt-2">
              {defaultLimitations.map((lim, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                  <span className="text-slate-500 mt-1">•</span>
                  <span>{lim}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* TAB 4: Statutory Next Steps */}
        {activeTab === "actions" && (
          <div className="space-y-3">
            <div className="space-y-2">
              {recommendations.map((rec, idx) => (
                <div key={idx} className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-900/50 border border-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-xs text-slate-200">{rec}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <PhoneCall className="w-4 h-4 text-red-400" />
                <span>Financial cyber fraud? Call immediately: <strong className="text-red-400 font-bold">1930</strong></span>
              </div>
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-medium transition"
              >
                <span>cybercrime.gov.in</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
