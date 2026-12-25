"use client";

import React, { useState, useEffect } from "react";
import { 
  WifiOff, 
  PhoneCall, 
  ShieldAlert, 
  ShieldCheck, 
  Download, 
  CheckCircle2, 
  AlertTriangle, 
  Lock, 
  Smartphone, 
  Search, 
  ChevronDown, 
  ChevronUp, 
  Info,
  Clock,
  HelpCircle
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
  PageHeader,
  useToast
} from "@/components/ui";

interface PlaybookGuide {
  id: string;
  title: string;
  subtitle: string;
  severity: "CRITICAL" | "HIGH" | "IMPORTANT";
  steps: string[];
  keyAdvice: string;
}

const PLAYBOOKS: PlaybookGuide[] = [
  {
    id: "golden-hour",
    title: "Golden Hour Cyber Fraud Recovery Protocol",
    subtitle: "Immediate steps to freeze funds within 2 hours of unauthorized bank or UPI debit.",
    severity: "CRITICAL",
    steps: [
      "Record the 12-digit UTR (Unique Transaction Reference) number and transaction timestamp from your bank SMS.",
      "Immediately dial 1930 (National Cyber Financial Fraud Helpline). An operator will log the complaint on the Indian Cyber Crime Coordination Centre (I4C) portal.",
      "The 1930 operator triggers automated API freeze requests to the recipient banks, preventing the fraudster from withdrawing funds at ATMs.",
      "Call your bank's 24x7 customer care to permanently block netbanking credentials and disputed cards.",
      "Save all SMS, transaction receipts, and chat logs for evidence submission at cybercrime.gov.in."
    ],
    keyAdvice: "Act within 120 minutes. The faster 1930 is alerted, the higher the chance of successful bank account lien freezes."
  },
  {
    id: "digital-arrest",
    title: "Digital Arrest & Police Impersonation Defense",
    subtitle: "What to do when scammers impersonate CBI, Mumbai Police, or Customs over Skype/WhatsApp.",
    severity: "CRITICAL",
    steps: [
      "DISCONNECT IMMEDIATELY: Indian Police, CBI, ED, and courts NEVER conduct 'digital arrests' or trials over video calls.",
      "NEVER TRANSFER FUNDS: Legitimate law enforcement will never ask you to transfer funds to 'RBI safety verification accounts' or 'court security deposits'.",
      "Do not isolate yourself: Immediately notify a trusted family member or visit your local police station in person.",
      "Take screenshots of the caller's Skype ID, WhatsApp number, and fake arrest warrants before blocking.",
      "Report the incident to National Cybercrime Helpline 1930 or local police."
    ],
    keyAdvice: "There is no legal concept called 'Digital Arrest' under the Bharatiya Nagarik Suraksha Sanhita (BNSS) or Indian law."
  },
  {
    id: "upi-compromise",
    title: "Unauthorized UPI Debit & Account Freeze",
    subtitle: "Immediate actions if money was debited without your knowledge or via scam QR codes.",
    severity: "HIGH",
    steps: [
      "Open your UPI app (PhonePe / Google Pay / Paytm) and immediately change or reset your UPI PIN.",
      "De-link the affected bank account inside the UPI application.",
      "Report the specific transaction within the UPI app under 'Dispute Transaction / Report Fraud'.",
      "Contact your bank's fraud desk to request an immediate stop-payment or debit freeze on that account.",
      "Remember: Entering your UPI PIN is ONLY for SENDING money, never for receiving money or cashback."
    ],
    keyAdvice: "Never scan a QR code to 'receive funds'. QR codes and PINs always debit money from your account."
  },
  {
    id: "lost-phone",
    title: "Lost or Stolen Smartphone Incident Response",
    subtitle: "Containment protocol to protect mobile banking, UPI, and Aadhaar-linked identity.",
    severity: "HIGH",
    steps: [
      "Block your SIM Card immediately by contacting your telecom operator (Jio: 199, Airtel: 121, Vi: 199). This prevents OTP interception.",
      "Block the handset IMEI on the official Central Equipment Identity Register portal (ceir.gov.in). This blacklists the handset across all Indian networks.",
      "Trigger Remote Erase: Use Google Find My Device (android.com/find) or Apple iCloud (icloud.com/find) to wipe all local data.",
      "Call your bank to suspend mobile banking apps associated with that phone number.",
      "File an online lost property report (e-FIR) with your state police portal."
    ],
    keyAdvice: "Blocking the SIM card within the first 30 minutes prevents scammers from resetting banking passwords via SMS OTP."
  }
];

export default function OfflineSafetyPage() {
  const { toast } = useToast();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string>("golden-hour");

  useEffect(() => {
    // Listen for PWA beforeinstallprompt event
    const handleBeforeInstall = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
  }, []);

  async function handleInstallPwa() {
    if (!deferredPrompt) {
      toast({
        type: "info",
        title: "PWA Installation",
        message: "To install, tap your browser's share or options menu and select 'Add to Home Screen'.",
      });
      return;
    }

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setIsInstallable(false);
      toast({ type: "success", title: "Installed", message: "SURAKSHA AI is now available on your home screen." });
    }
    setDeferredPrompt(null);
  }

  const filteredPlaybooks = PLAYBOOKS.filter((pb) => {
    if (!searchQuery.trim()) return true;
    const term = searchQuery.toLowerCase();
    return (
      pb.title.toLowerCase().includes(term) ||
      pb.subtitle.toLowerCase().includes(term) ||
      pb.steps.some((s) => s.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Offline Safety Center"
        description="Critical emergency hotlines and survival playbooks accessible offline when network connectivity is disrupted."
        category="PERSONAL SAFETY"
      />

      {/* Honest Capability Disclaimer */}
      <div className="p-3.5 rounded-xl border border-blue-500/30 bg-blue-950/20 flex items-start gap-3 text-xs text-blue-200">
        <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-blue-300 font-semibold">Offline Availability Notice:</strong> All emergency contact hotlines, Golden Hour survival protocols, and containment checklists on this page are cached locally on your device for immediate offline access. Live AI heuristic scans and OCR processing require an active internet connection to our local-first defense engine.
        </div>
      </div>

      {/* PWA Install Banner */}
      <div className="p-4 rounded-xl border border-slate-800 bg-[#151F30] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Download className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Install SURAKSHA AI on Your Device</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Launch directly from your home screen or desktop with instantaneous access to emergency safety guides.
            </p>
          </div>
        </div>
        <Button onClick={handleInstallPwa} className="flex items-center gap-1.5 text-xs shrink-0 w-full sm:w-auto">
          <Download className="w-4 h-4" />
          {isInstallable ? "Install App Now" : "Install / Add to Home Screen"}
        </Button>
      </div>

      {/* Emergency Helpline Directory (Direct 1-Click Dials) */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <PhoneCall className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-slate-100">National Emergency Helpline Directory</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* 1930 */}
          <div className="p-4 rounded-xl border border-red-500/40 bg-red-950/20 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <Badge variant="danger" className="text-[10px]">Toll-Free 24x7</Badge>
                <span className="text-xs font-mono font-bold text-red-400">PRIORITY 1</span>
              </div>
              <div className="text-2xl font-black text-slate-100 mt-2">1930</div>
              <h4 className="text-xs font-semibold text-red-300 mt-1">National Cyber Financial Fraud Helpline</h4>
              <p className="text-[11px] text-slate-300 mt-1">
                For immediate Golden Hour fund freeze following unauthorized UPI, card, or netbanking debit.
              </p>
            </div>
            <a
              href="tel:1930"
              className="mt-4 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold shadow transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              Dial 1930 Now
            </a>
          </div>

          {/* 112 */}
          <div className="p-4 rounded-xl border border-slate-800 bg-[#151F30] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <Badge variant="default" className="text-[10px]">National Helpline</Badge>
                <span className="text-xs font-mono text-slate-400">All Emergencies</span>
              </div>
              <div className="text-2xl font-black text-slate-100 mt-2">112</div>
              <h4 className="text-xs font-semibold text-slate-200 mt-1">Emergency Response Support System (ERSS)</h4>
              <p className="text-[11px] text-slate-400 mt-1">
                Police, fire, and medical assistance during active extortion, physical threat, or intimidation.
              </p>
            </div>
            <a
              href="tel:112"
              className="mt-4 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              Dial 112
            </a>
          </div>

          {/* 1091 */}
          <div className="p-4 rounded-xl border border-slate-800 bg-[#151F30] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <Badge variant="default" className="text-[10px]">24x7 Assistance</Badge>
                <span className="text-xs font-mono text-slate-400">Women Protection</span>
              </div>
              <div className="text-2xl font-black text-slate-100 mt-2">1091</div>
              <h4 className="text-xs font-semibold text-slate-200 mt-1">Women Cyber & Personal Safety Helpline</h4>
              <p className="text-[11px] text-slate-400 mt-1">
                Confidential reporting for cyber stalking, blackmail, morphing, and online harassment.
              </p>
            </div>
            <a
              href="tel:1091"
              className="mt-4 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              Dial 1091
            </a>
          </div>

          {/* 7827170170 */}
          <div className="p-4 rounded-xl border border-slate-800 bg-[#151F30] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <Badge variant="info" className="text-[10px]">WhatsApp Support</Badge>
                <span className="text-xs font-mono text-slate-400">NCW Cyber Cell</span>
              </div>
              <div className="text-xl font-bold font-mono text-slate-100 mt-2">+91 7827170170</div>
              <h4 className="text-xs font-semibold text-slate-200 mt-1">NCW WhatsApp Grievance Helpline</h4>
              <p className="text-[11px] text-slate-400 mt-1">
                National Commission for Women dedicated WhatsApp line for digital violence and photo blackmail.
              </p>
            </div>
            <a
              href="https://wa.me/917827170170"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
            >
              Message on WhatsApp
            </a>
          </div>

          {/* 14440 */}
          <div className="p-4 rounded-xl border border-slate-800 bg-[#151F30] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <Badge variant="info" className="text-[10px]">RBI Helpline</Badge>
                <span className="text-xs font-mono text-slate-400">Banking Redressal</span>
              </div>
              <div className="text-2xl font-black text-slate-100 mt-2">14440</div>
              <h4 className="text-xs font-semibold text-slate-200 mt-1">RBI Financial Fraud Awareness</h4>
              <p className="text-[11px] text-slate-400 mt-1">
                Guidance on unauthorized electronic banking transactions and Banking Ombudsman complaints.
              </p>
            </div>
            <a
              href="tel:14440"
              className="mt-4 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              Dial 14440
            </a>
          </div>

          {/* 1905 */}
          <div className="p-4 rounded-xl border border-slate-800 bg-[#151F30] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <Badge variant="info" className="text-[10px]">Consumer Affairs</Badge>
                <span className="text-xs font-mono text-slate-400">E-Commerce</span>
              </div>
              <div className="text-2xl font-black text-slate-100 mt-2">1905</div>
              <h4 className="text-xs font-semibold text-slate-200 mt-1">National Consumer Helpline</h4>
              <p className="text-[11px] text-slate-400 mt-1">
                Disputes involving counterfeit e-commerce deliveries, non-refunds, and misleading advertisements.
              </p>
            </div>
            <a
              href="tel:1905"
              className="mt-4 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              Dial 1905
            </a>
          </div>
        </div>
      </div>

      {/* Offline Incident Containment Playbooks */}
      <div className="space-y-4 pt-4 border-t border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-emerald-400" />
              Offline Cyber Incident Playbooks
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Step-by-step procedures to contain damage immediately without waiting for an internet connection.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
            <Input
              placeholder="Filter playbooks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 text-xs h-8"
            />
          </div>
        </div>

        <div className="space-y-3">
          {filteredPlaybooks.map((pb) => {
            const isExpanded = expandedId === pb.id;
            return (
              <Card key={pb.id} className="border-slate-800 bg-[#151F30] overflow-hidden">
                <button
                  onClick={() => setExpandedId(isExpanded ? "" : pb.id)}
                  className="w-full p-4 flex items-start justify-between gap-4 text-left hover:bg-slate-800/40 transition"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={pb.severity === "CRITICAL" ? "danger" : "warning"}
                        className="text-[10px]"
                      >
                        {pb.severity}
                      </Badge>
                      <h3 className="text-sm font-semibold text-slate-100">{pb.title}</h3>
                    </div>
                    <p className="text-xs text-slate-400">{pb.subtitle}</p>
                  </div>
                  <div className="p-1 rounded-md text-slate-400 mt-1">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-slate-800/80 space-y-3 text-xs">
                    <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/30 text-amber-200">
                      <strong className="text-amber-300 font-semibold block mb-0.5">Golden Rule:</strong>
                      {pb.keyAdvice}
                    </div>

                    <div className="space-y-2">
                      <span className="font-semibold text-slate-200 block">Execution Checklist:</span>
                      <ol className="space-y-2">
                        {pb.steps.map((step, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                            <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 font-bold text-[10px]">
                              {idx + 1}
                            </span>
                            <span className="text-slate-300 leading-relaxed text-[11px]">{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
