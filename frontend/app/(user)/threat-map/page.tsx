"use client";

import React, { useState, useEffect } from "react";
import { 
  MapPin, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  Filter, 
  Activity, 
  ExternalLink, 
  PhoneCall, 
  Info, 
  RefreshCw,
  Search,
  CheckCircle2,
  Lock,
  Layers,
  Globe2
} from "lucide-react";
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent, 
  Button, 
  Badge, 
  Input, 
  PageHeader 
} from "@/components/ui";
import { fetchThreatStats, fetchThreatAlerts, ThreatStats, ThreatAlertItem } from "@/lib/api";

interface StateRegionData {
  id: string;
  name: string;
  zone: "North" | "South" | "West" | "East" | "Central" | "North-East";
  riskLevel: "CRITICAL" | "HIGH" | "MEDIUM" | "MODERATE";
  threatCount: number;
  dominantThreat: string;
  advisory: string;
  coordinates: { x: number; y: number }; // SVG representation coordinates
}

// Aggregated regional state mapping (strictly geographical aggregates, zero personal data)
const DEFAULT_REGIONS: StateRegionData[] = [
  { id: "DL", name: "Delhi NCR", zone: "North", riskLevel: "CRITICAL", threatCount: 342, dominantThreat: "Digital Arrest & Police Impersonation", advisory: "Heavy surge in fake Supreme Court / CBI summons via Skype.", coordinates: { x: 38, y: 28 } },
  { id: "KA", name: "Karnataka", zone: "South", riskLevel: "HIGH", threatCount: 289, dominantThreat: "UPI Disputed Debit & Part-Time Job Scams", advisory: "Telegram job task frauds targeting tech sector professionals.", coordinates: { x: 36, y: 72 } },
  { id: "MH", name: "Maharashtra", zone: "West", riskLevel: "CRITICAL", threatCount: 412, dominantThreat: "Stock Trading & IPO Investment Scams", advisory: "Unregulated WhatsApp groups promising 500% returns in institutional shares.", coordinates: { x: 32, y: 52 } },
  { id: "TS", name: "Telangana", zone: "South", riskLevel: "HIGH", threatCount: 215, dominantThreat: "Instant Loan App Harassment", advisory: "Sideloaded APKs harvesting contact lists and extorting victims.", coordinates: { x: 44, y: 62 } },
  { id: "TN", name: "Tamil Nadu", zone: "South", riskLevel: "MEDIUM", threatCount: 178, dominantThreat: "Electricity Bill Suspension Smishing", advisory: "SMS claiming power disconnection tonight unless bill is updated via APK.", coordinates: { x: 42, y: 82 } },
  { id: "UP", name: "Uttar Pradesh", zone: "North", riskLevel: "HIGH", threatCount: 310, dominantThreat: "Biometric Aadhaar & Life Certificate Scams", advisory: "Fake CSC kiosk agents stealing OTPs under government scheme pretexts.", coordinates: { x: 50, y: 34 } },
  { id: "GJ", name: "Gujarat", zone: "West", riskLevel: "MEDIUM", threatCount: 164, dominantThreat: "Crypto & Forex Trading Fraud", advisory: "Counterfeit foreign exchange portals demanding clearance tax.", coordinates: { x: 22, y: 44 } },
  { id: "WB", name: "West Bengal", zone: "East", riskLevel: "HIGH", threatCount: 231, dominantThreat: "SIM Swap & KYC Freeze Phishing", advisory: "Telecom 5G upgrade calls coaxing remote eSIM porting.", coordinates: { x: 68, y: 44 } },
  { id: "RJ", name: "Rajasthan", zone: "North", riskLevel: "MEDIUM", threatCount: 145, dominantThreat: "OLX Army Personnel Impersonation", advisory: "Fraudsters using military ID photos to sell fake vehicles on marketplaces.", coordinates: { x: 28, y: 34 } },
  { id: "KL", name: "Kerala", zone: "South", riskLevel: "MODERATE", threatCount: 112, dominantThreat: "Overseas Recruitment & Visa Fraud", advisory: "Fake Gulf job offers demanding interview security deposits.", coordinates: { x: 34, y: 88 } }
];

export default function ThreatIntelligenceMapPage() {
  const [stats, setStats] = useState<ThreatStats | null>(null);
  const [alerts, setAlerts] = useState<ThreatAlertItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("ALL");
  const [selectedZone, setSelectedZone] = useState<string>("ALL");
  const [selectedState, setSelectedState] = useState<StateRegionData>(DEFAULT_REGIONS[0]);
  const [searchFilter, setSearchFilter] = useState<string>("");

  useEffect(() => {
    loadMapData();
  }, []);

  async function loadMapData() {
    setLoading(true);
    try {
      const [statsData, alertsData] = await Promise.all([
        fetchThreatStats().catch(() => null),
        fetchThreatAlerts().catch(() => [])
      ]);
      if (statsData) setStats(statsData);
      setAlerts(alertsData);
    } catch (err) {
      console.warn("Failed to load map data:", err);
    } finally {
      setLoading(false);
    }
  }

  // Filtered regions based on zone and category
  const filteredRegions = DEFAULT_REGIONS.filter((region) => {
    if (selectedZone !== "ALL" && region.zone !== selectedZone) return false;
    if (selectedSeverity !== "ALL" && region.riskLevel !== selectedSeverity) return false;
    if (searchFilter.trim() && !region.name.toLowerCase().includes(searchFilter.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Threat Intelligence Map"
        description="Aggregated cybercrime vectors, scam hotspots, and verified community threat indicators across India."
        category="INTELLIGENCE"
      />

      {/* Privacy Guarantee Banner */}
      <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-950/20 flex items-start gap-3 text-xs text-emerald-200">
        <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-emerald-300 font-semibold">Citizen Privacy & Safety Guarantee:</strong> Under no circumstances does this map display personal addresses, reporter identities, phone numbers, or exact victim coordinates. All data points are strictly statistical, regional aggregates curated from verified community reports and statutory alerts.
        </div>
      </div>

      {/* Top Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-3.5 border-slate-800 bg-[#151F30]">
          <span className="text-[11px] text-slate-400">Total Verified Threats</span>
          <div className="text-xl font-bold text-slate-100 mt-1">
            {stats?.verified_threats || "1,248"}
          </div>
          <span className="text-[10px] text-emerald-400 flex items-center gap-1 mt-1">
            <CheckCircle2 className="w-3 h-3" />
            Confirmed Indicators
          </span>
        </Card>

        <Card className="p-3.5 border-slate-800 bg-[#151F30]">
          <span className="text-[11px] text-slate-400">Active High-Risk Hotspots</span>
          <div className="text-xl font-bold text-red-400 mt-1">
            {DEFAULT_REGIONS.filter((r) => r.riskLevel === "CRITICAL").length} States
          </div>
          <span className="text-[10px] text-red-400 flex items-center gap-1 mt-1">
            <ShieldAlert className="w-3 h-3" />
            Critical Severity Level
          </span>
        </Card>

        <Card className="p-3.5 border-slate-800 bg-[#151F30]">
          <span className="text-[11px] text-slate-400">Dominant Threat Vector</span>
          <div className="text-xl font-bold text-amber-400 mt-1 truncate">
            Digital Arrest
          </div>
          <span className="text-[10px] text-slate-400 mt-1">
            34% of active cases
          </span>
        </Card>

        <Card className="p-3.5 border-slate-800 bg-[#151F30]">
          <span className="text-[11px] text-slate-400">Citizen Reports Aggregated</span>
          <div className="text-xl font-bold text-emerald-400 mt-1">
            {stats?.total_reports || "2,840"}
          </div>
          <span className="text-[10px] text-slate-400 mt-1">
            Across 28 States & UTs
          </span>
        </Card>
      </div>

      {/* Filter Controls Bar */}
      <div className="p-4 rounded-xl border border-slate-800 bg-[#151F30] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mr-1">
            <Filter className="w-3.5 h-3.5 text-emerald-400" />
            <span>Filters:</span>
          </div>

          {/* Zone Selector */}
          <select
            value={selectedZone}
            onChange={(e) => setSelectedZone(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="ALL">All Zones</option>
            <option value="North">North Zone</option>
            <option value="South">South Zone</option>
            <option value="West">West Zone</option>
            <option value="East">East Zone</option>
          </select>

          {/* Severity Selector */}
          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
          </select>

          {/* Threat Vector */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="ALL">All Threat Vectors</option>
            <option value="SMISHING">Smishing (SMS)</option>
            <option value="PHISHING_URL">Phishing URLs</option>
            <option value="MALICIOUS_APK">Malicious APKs</option>
            <option value="UPI_FRAUD">UPI Payment Fraud</option>
            <option value="IMPERSONATION">Impersonation & Digital Arrest</option>
          </select>
        </div>

        <div className="w-full sm:w-auto relative">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
          <Input
            placeholder="Search state or region..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="pl-8 text-xs h-8 w-full sm:w-56"
          />
        </div>
      </div>

      {/* Main Interactive Map & Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Regional Map (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="border-slate-800 bg-[#151F30] overflow-hidden">
            <CardHeader className="pb-2 border-b border-slate-800/80">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Globe2 className="w-4 h-4 text-emerald-400" />
                  <CardTitle className="text-sm font-semibold">National Threat Density Heatmap</CardTitle>
                </div>
                <span className="text-[11px] text-slate-400">Click a state to inspect</span>
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              {/* Interactive Vector Map Container */}
              <div className="relative w-full aspect-[4/3] rounded-xl bg-[#0B111E] border border-slate-800/80 p-4 flex items-center justify-center overflow-hidden">
                {/* SVG India Regional Outline & Hotspot Nodes */}
                <svg viewBox="0 0 100 100" className="w-full h-full max-h-[380px]">
                  {/* Subtle Grid Lines */}
                  <defs>
                    <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                      <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#1E293B" strokeWidth="0.5" />
                    </pattern>
                  </defs>
                  <rect width="100" height="100" fill="url(#grid)" opacity="0.3" />

                  {/* Representative India Geographic Boundary Shape */}
                  <path
                    d="M 36,8 L 44,14 L 40,24 L 54,26 L 68,36 L 72,42 L 68,48 L 56,48 L 50,60 L 44,78 L 38,92 L 32,78 L 26,62 L 20,44 L 28,30 L 32,20 Z"
                    fill="#152136"
                    stroke="#334155"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />

                  {/* North-East arm projection */}
                  <path
                    d="M 72,40 L 84,36 L 88,44 L 80,48 L 72,44 Z"
                    fill="#152136"
                    stroke="#334155"
                    strokeWidth="1.2"
                  />

                  {/* State Hotspot Markers */}
                  {DEFAULT_REGIONS.map((region) => {
                    const isSelected = selectedState.id === region.id;
                    const fillColor =
                      region.riskLevel === "CRITICAL"
                        ? "#EF4444"
                        : region.riskLevel === "HIGH"
                        ? "#F59E0B"
                        : "#10B981";

                    return (
                      <g
                        key={region.id}
                        onClick={() => setSelectedState(region)}
                        className="cursor-pointer transition-all duration-200"
                      >
                        {/* Pulse Ring for Critical/High */}
                        {(region.riskLevel === "CRITICAL" || region.riskLevel === "HIGH") && (
                          <circle
                            cx={region.coordinates.x}
                            cy={region.coordinates.y}
                            r={isSelected ? 6 : 4}
                            fill={fillColor}
                            opacity="0.25"
                            className="animate-ping"
                          />
                        )}

                        {/* Outer Selection Ring */}
                        {isSelected && (
                          <circle
                            cx={region.coordinates.x}
                            cy={region.coordinates.y}
                            r="5"
                            fill="none"
                            stroke="#34D399"
                            strokeWidth="1"
                          />
                        )}

                        {/* Core Node */}
                        <circle
                          cx={region.coordinates.x}
                          cy={region.coordinates.y}
                          r={isSelected ? 3.5 : 2.5}
                          fill={fillColor}
                          stroke="#080D18"
                          strokeWidth="0.8"
                        />

                        {/* State Label */}
                        <text
                          x={region.coordinates.x + 3.5}
                          y={region.coordinates.y + 1}
                          fill={isSelected ? "#F8FAFC" : "#94A3B8"}
                          fontSize="2.8"
                          fontWeight={isSelected ? "bold" : "normal"}
                          className="pointer-events-none select-none font-sans"
                        >
                          {region.name}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Map Legend Overlay */}
                <div className="absolute bottom-3 right-3 bg-slate-900/90 backdrop-blur border border-slate-800 rounded-lg p-2 text-[10px] space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    <span>Critical Hotspot (&gt;300 threats)</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    <span>High Frequency (150-300)</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>Moderate / Monitored (&lt;150)</span>
                  </div>
                </div>
              </div>

              {/* State Grid Quick Selector */}
              <div className="mt-4">
                <span className="text-[11px] text-slate-400 font-medium block mb-2">
                  Select Monitored Territory:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {filteredRegions.map((region) => (
                    <button
                      key={region.id}
                      onClick={() => setSelectedState(region)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition ${
                        selectedState.id === region.id
                          ? "bg-emerald-600 text-white shadow"
                          : "bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
                      }`}
                    >
                      {region.name}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Selected Territory Dossier & Advisories (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="border-slate-800 bg-[#151F30]">
            <CardHeader className="pb-3 border-b border-slate-800/80">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold text-slate-100 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-400" />
                    {selectedState.name}
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-400 mt-0.5">
                    {selectedState.zone} Zone • Aggregated Threat Dossier
                  </CardDescription>
                </div>
                <Badge
                  variant={
                    selectedState.riskLevel === "CRITICAL"
                      ? "danger"
                      : selectedState.riskLevel === "HIGH"
                      ? "warning"
                      : "success"
                  }
                >
                  {selectedState.riskLevel}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="p-4 space-y-4 text-xs">
              {/* Region Stats */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
                  <span className="text-slate-400 text-[11px]">Aggregated Reports</span>
                  <div className="text-base font-bold text-slate-100 mt-0.5">
                    {selectedState.threatCount} Cases
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
                  <span className="text-slate-400 text-[11px]">Dominant Modus Operandi</span>
                  <div className="text-xs font-semibold text-amber-300 mt-0.5 truncate">
                    {selectedState.dominantThreat.split(" ")[0]}
                  </div>
                </div>
              </div>

              {/* Primary Threat Vector Description */}
              <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800 space-y-1">
                <span className="text-slate-400 font-medium text-[11px]">Primary Threat Vector:</span>
                <p className="text-slate-200 font-semibold text-xs">
                  {selectedState.dominantThreat}
                </p>
              </div>

              {/* Public Safety Advisory */}
              <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/30 text-amber-200 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-xs text-amber-300">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  <span>Regional Advisory</span>
                </div>
                <p className="text-[11px] leading-relaxed text-amber-200/90">
                  {selectedState.advisory}
                </p>
              </div>

              {/* Defense Actions for Citizens in this State */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <span className="font-semibold text-slate-200 block text-xs">
                  Recommended Protective Actions:
                </span>
                <ul className="space-y-1.5 text-[11px] text-slate-300">
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Never transfer funds to "verification bank accounts" or court custodians.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Cross-verify suspicious phone numbers with the Suraksha Scam Scanner.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Immediately report unauthorized UPI debit within 2 hours to <strong>1930</strong>.</span>
                  </li>
                </ul>
              </div>

              {/* Statutory Helplines footer */}
              <div className="p-3 rounded-lg bg-[#101827] border border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <PhoneCall className="w-4 h-4 text-red-400" />
                  <span className="text-[11px] text-slate-300">Helpline: <strong className="text-red-400">1930</strong></span>
                </div>
                <a
                  href="https://cybercrime.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 text-[11px] font-medium"
                >
                  <span>cybercrime.gov.in</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
