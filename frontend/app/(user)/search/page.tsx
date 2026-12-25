"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { 
  Search, 
  ShieldAlert, 
  FileCheck, 
  Users, 
  GraduationCap, 
  ExternalLink, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Filter,
  Sparkles,
  ArrowRight
} from "lucide-react";
import { 
  Card, 
  Input, 
  Button, 
  Badge, 
  PageHeader 
} from "@/components/ui";
import { performUnifiedSearch, SearchResultItem, SearchResponse } from "@/lib/api";

const SECTION_TABS = [
  { id: "ALL", label: "All Results", icon: Search },
  { id: "SCANS", label: "Scans", icon: ShieldAlert },
  { id: "EVIDENCE", label: "Evidence Vault", icon: FileCheck },
  { id: "COMMUNITY", label: "Community Reports", icon: Users },
  { id: "ACADEMY", label: "Cyber Academy", icon: GraduationCap },
];

const SUGGESTED_QUERIES = [
  "digital arrest",
  "UPI fraud",
  "phishing link",
  "life certificate",
  "Telegram job scam",
  "evidence hash"
];

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialQuery = searchParams.get("q") || "";
  const initialSection = searchParams.get("section") || "ALL";

  const [query, setQuery] = useState(initialQuery);
  const [activeSection, setActiveSection] = useState(initialSection);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(Boolean(initialQuery.trim()));

  useEffect(() => {
    if (initialQuery.trim()) {
      executeSearch(initialQuery, initialSection);
    }
  }, [initialQuery, initialSection]);

  async function executeSearch(searchTerm: string, sectionFilter: string) {
    if (!searchTerm.trim()) return;
    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const data: SearchResponse = await performUnifiedSearch(searchTerm.trim(), sectionFilter, 40);
      setResults(data.results || []);
      setTotalCount(data.total_count || 0);
    } catch (err: any) {
      console.warn("Unified search failed:", err);
      setError(err.message || "Failed to fetch search results.");
      setResults([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;

    // Update URL query parameters
    const params = new URLSearchParams();
    params.set("q", query.trim());
    if (activeSection !== "ALL") params.set("section", activeSection);
    router.replace(`/search?${params.toString()}`);

    executeSearch(query.trim(), activeSection);
  }

  function handleSectionChange(newSection: string) {
    setActiveSection(newSection);
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (newSection !== "ALL") params.set("section", newSection);
    router.replace(`/search?${params.toString()}`);

    if (query.trim()) {
      executeSearch(query.trim(), newSection);
    }
  }

  function handleSuggestedClick(suggested: string) {
    setQuery(suggested);
    const params = new URLSearchParams();
    params.set("q", suggested);
    if (activeSection !== "ALL") params.set("section", activeSection);
    router.replace(`/search?${params.toString()}`);
    executeSearch(suggested, activeSection);
  }

  function getSectionBadge(section: string) {
    switch (section) {
      case "SCANS":
        return <Badge variant="danger" className="text-[10px]">Scan Result</Badge>;
      case "EVIDENCE":
        return <Badge variant="warning" className="text-[10px]">Evidence Vault</Badge>;
      case "COMMUNITY":
        return <Badge variant="info" className="text-[10px]">Community Report</Badge>;
      case "ACADEMY":
        return <Badge variant="success" className="text-[10px]">Cyber Academy</Badge>;
      default:
        return <Badge variant="default" className="text-[10px]">{section}</Badge>;
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Advanced Search"
        description="Search across previous scans, evidence vault files, verified community threat reports, and cyber academy lessons."
        category="INTELLIGENCE"
      />

      {/* Main Search Input Box */}
      <Card className="p-4 sm:p-5 border-slate-800 bg-[#151F30]">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <Input
              type="text"
              placeholder="Search by keywords, URLs, threat types, or evidence details..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10 h-11 text-sm bg-slate-900 border-slate-700"
            />
          </div>
          <Button type="submit" disabled={loading || !query.trim()} className="h-11 px-6 text-xs font-semibold flex items-center justify-center gap-1.5">
            <Search className="w-3.5 h-3.5" />
            {loading ? "Searching..." : "Search"}
          </Button>
        </form>

        {/* Suggested Quick Searches */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-400 text-[11px] mr-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-emerald-400" />
            Popular queries:
          </span>
          {SUGGESTED_QUERIES.map((sug) => (
            <button
              key={sug}
              type="button"
              onClick={() => handleSuggestedClick(sug)}
              className="px-2 py-0.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] transition"
            >
              {sug}
            </button>
          ))}
        </div>
      </Card>

      {/* Section Filter Tabs */}
      <div className="flex border-b border-slate-800 bg-[#101827] px-2 rounded-t-xl overflow-x-auto">
        {SECTION_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleSectionChange(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-medium border-b-2 transition whitespace-nowrap ${
                isActive
                  ? "border-emerald-400 text-emerald-300 bg-emerald-950/20"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {isActive && hasSearched && (
                <span className="ml-1 text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-400 font-mono">
                  {totalCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Search Results Display Area */}
      <div className="space-y-4">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            Searching across security records, evidence vault, and knowledge base...
          </div>
        ) : error ? (
          <Card className="p-8 text-center border-slate-800 bg-[#151F30]">
            <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-slate-200">Search Encountered an Issue</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">{error}</p>
          </Card>
        ) : hasSearched && results.length === 0 ? (
          <Card className="p-12 text-center border-slate-800 bg-[#151F30]">
            <Search className="w-10 h-10 text-slate-500 mx-auto mb-3 opacity-40" />
            <h3 className="text-sm font-semibold text-slate-200">No Matching Results Found</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
              We couldn't find any scans, evidence files, threat reports, or lessons matching <span className="text-slate-200 font-medium font-mono">"{query}"</span> in this section.
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <Button size="sm" variant="outline" onClick={() => handleSectionChange("ALL")}>
                Search in All Sections
              </Button>
            </div>
          </Card>
        ) : results.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400 px-1">
              <span>Found <strong>{totalCount}</strong> matching items for <span className="text-slate-200 font-medium">"{query}"</span>:</span>
              <span className="text-[11px] font-mono">Showing {results.length} items</span>
            </div>

            <div className="space-y-2.5">
              {results.map((item) => (
                <Card 
                  key={item.id} 
                  className="p-4 border-slate-800 bg-[#151F30] hover:border-slate-700 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {getSectionBadge(item.section)}
                      <h3 className="text-sm font-semibold text-slate-100 truncate">
                        {item.title}
                      </h3>
                      {item.risk_score !== undefined && item.risk_score !== null && (
                        <Badge 
                          variant={item.risk_score >= 70 ? "danger" : item.risk_score >= 40 ? "warning" : "success"}
                          className="text-[10px]"
                        >
                          Risk: {item.risk_score}/100
                        </Badge>
                      )}
                    </div>

                    <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                      {item.snippet}
                    </p>

                    <div className="flex items-center gap-3 text-[11px] text-slate-400 pt-1">
                      <span className="font-mono text-slate-500">Category: {item.category}</span>
                      {item.created_at && (
                        <span className="flex items-center gap-1 text-slate-500">
                          <Clock className="w-3 h-3" />
                          {new Date(item.created_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  <Link
                    href={item.url}
                    className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-medium border border-slate-700 transition"
                  >
                    <span>View Record</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <Card className="p-12 text-center border-slate-800 bg-[#151F30]">
            <Search className="w-12 h-12 text-slate-600 mx-auto mb-3 opacity-40" />
            <h3 className="text-base font-semibold text-slate-200">Search the Entire Suraksha AI Ecosystem</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto mt-1 mb-4">
              Enter any keyword, scam message excerpt, bank phone number, evidence hash, or cyber academy topic to search our unified defense database.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}

export default function AdvancedSearchPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-400 text-xs">Loading search...</div>}>
      <SearchContent />
    </Suspense>
  );
}
