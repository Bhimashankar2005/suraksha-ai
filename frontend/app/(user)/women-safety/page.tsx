"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  HeartHandshake,
  ShieldAlert,
  PhoneCall,
  Lock,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  Share2,
  UserPlus,
  Trash2,
  Copy,
  Info,
  LifeBuoy,
  FileCheck2,
  FileSpreadsheet,
  EyeOff,
  LogOut,
  Sparkles,
  Send,
  Check,
} from "lucide-react";
import {
  analyzeWomenSafetyThreat,
  HarassmentAnalysisResponse,
  fetchTrustedContacts,
  createTrustedContact,
  deleteTrustedContact,
  generateTrustedContactAlert,
  TrustedContactItem,
  TrustedContactAlertResponse,
} from "@/lib/api";
import {
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Badge,
  Dialog,
  useToast,
  EmptyState,
} from "@/components/ui";

const PRESET_SCENARIOS = [
  {
    title: "Morphing & Sextortion Threat",
    context: "Instagram DM / WhatsApp",
    sample: "I have morphed your photos with private pictures. If you do not pay 25,000 rupees to my UPI ID within 2 hours, I will send them to your father, college professors, and all your followers.",
  },
  {
    title: "Persistent Cyberstalking & Threat",
    context: "Telegram / SMS",
    sample: "I know you leave your office at 6:30 PM every day and take the metro from MG Road. Stop ignoring my messages or you will regret it. I am watching you right now.",
  },
  {
    title: "Fake Profile Impersonation",
    context: "Facebook / Instagram",
    sample: "Someone created a fake profile with my photos, sharing derogatory remarks and messaging my colleagues with vulgar requests.",
  },
];

export default function WomenSafetyPage() {
  const { success: toastSuccess, error: toastError } = useToast();

  const [content, setContent] = useState("");
  const [contextPlatform, setContextPlatform] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<HarassmentAnalysisResponse | null>(null);

  // Trusted Contacts state
  const [contacts, setContacts] = useState<TrustedContactItem[]>([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [showAddContactModal, setShowAddContactModal] = useState(false);
  const [newContact, setNewContact] = useState({
    name: "",
    relationship_type: "parent",
    phone_number: "",
    email: "",
    has_explicit_consent: false,
    notify_on_critical_scam: true,
  });
  const [contactError, setContactError] = useState<string | null>(null);
  const [generatedAlert, setGeneratedAlert] = useState<TrustedContactAlertResponse | null>(null);
  const [alertingContactId, setAlertingContactId] = useState<string | null>(null);
  const [copiedAlert, setCopiedAlert] = useState(false);

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    try {
      setContactsLoading(true);
      const data = await fetchTrustedContacts();
      setContacts(data);
    } catch {
      // User might be guest
    } finally {
      setContactsLoading(false);
    }
  };

  const handleQuickExit = () => {
    window.location.href = "https://www.google.com";
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const res = await analyzeWomenSafetyThreat(content, contextPlatform || undefined);
      setResult(res);
      toastSuccess("Safety assessment complete.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to analyze message.";
      setError(msg);
      toastError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError(null);
    if (!newContact.has_explicit_consent) {
      setContactError("Explicit consent is legally required before registering a trusted contact.");
      return;
    }

    try {
      await createTrustedContact({
        name: newContact.name,
        relationship_type: newContact.relationship_type,
        phone_number: newContact.phone_number,
        email: newContact.email || undefined,
        has_explicit_consent: newContact.has_explicit_consent,
        notify_on_critical_scam: newContact.notify_on_critical_scam,
      });
      setShowAddContactModal(false);
      setNewContact({
        name: "",
        relationship_type: "parent",
        phone_number: "",
        email: "",
        has_explicit_consent: false,
        notify_on_critical_scam: true,
      });
      toastSuccess("Trusted contact added.");
      loadContacts();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to register trusted contact.";
      setContactError(msg);
      toastError(msg);
    }
  };

  const handleDeleteContact = async (id: string) => {
    if (!confirm("Remove this trusted emergency contact?")) return;
    try {
      await deleteTrustedContact(id);
      setContacts(contacts.filter((c) => c.id !== id));
      if (generatedAlert && alertingContactId === id) {
        setGeneratedAlert(null);
      }
      toastSuccess("Contact removed.");
    } catch (err: unknown) {
      toastError(err instanceof Error ? err.message : "Failed to delete contact.");
    }
  };

  const handleGenerateAlert = async (contactId: string) => {
    try {
      setAlertingContactId(contactId);
      const res = await generateTrustedContactAlert({
        contact_id: contactId,
        incident_type:
          result?.threat_severity === "CRITICAL_EMERGENCY"
            ? "CYBER_BLACKMAIL_EMERGENCY"
            : "HARASSMENT_THREAT",
        incident_details:
          result?.detected_patterns.join(", ") || "Threatening messages received online",
      });
      setGeneratedAlert(res);
      toastSuccess("Emergency SOS text prepared.");
    } catch (err: unknown) {
      toastError(err instanceof Error ? err.message : "Failed to generate alert SOS.");
    }
  };

  const handleCopyAlert = () => {
    if (generatedAlert) {
      navigator.clipboard.writeText(generatedAlert.draft_sms_text);
      setCopiedAlert(true);
      setTimeout(() => setCopiedAlert(false), 3000);
      toastSuccess("SOS message copied to clipboard.");
    }
  };

  const maskPhone = (phone: string) => {
    if (phone.length <= 4) return phone;
    return phone.slice(0, 3) + "•••••" + phone.slice(-2);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto w-full">
      {/* Page Header */}
      <PageHeader
        category="PERSONAL SAFETY"
        categoryIcon={<HeartHandshake className="w-3.5 h-3.5 text-rose-500" />}
        title="Women's Digital Safety & Crisis Vault"
        description="Confidential cyberstalking, morphed photo blackmail, and harassment triage powered by local AI. Preserve court-ready evidence without exposing private personal data."
        breadcrumbs={[
          { label: "Personal Safety" },
          { label: "Women's Safety" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleQuickExit}
              title="Immediately close this page and redirect to Google"
              leftIcon={<LogOut className="w-3.5 h-3.5 text-rose-500" />}
            >
              Quick Exit
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setShowAddContactModal(true)}
              leftIcon={<UserPlus className="w-3.5 h-3.5" />}
            >
              Add Trusted Contact
            </Button>
          </div>
        }
      />

      {/* Emergency Crisis Hotline Strip */}
      <Card borderAccent="red" className="p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center shrink-0">
            <PhoneCall className="w-5 h-5 text-rose-500 animate-pulse" />
          </div>
          <div>
            <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <span>National Crisis Helplines</span>
              <Badge variant="danger" size="sm">
                24x7 Active
              </Badge>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Immediate police and legal crisis response for cyberstalking, blackmail, and abuse.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <a
            href="tel:1091"
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-colors shadow-sm"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            1091 Women Helpline
          </a>
          <a
            href="https://wa.me/917827170170"
            target="_blank"
            rel="noreferrer"
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors shadow-sm"
          >
            <span>NCW WhatsApp</span>
          </a>
          <a
            href="tel:112"
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            112 Police
          </a>
        </div>
      </Card>

      {/* Preset Scenarios */}
      <Card className="p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <Sparkles className="w-3.5 h-3.5 text-rose-500" />
          <span>Common Harassment Scenarios (Click to test evaluation)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {PRESET_SCENARIOS.map((p, idx) => (
            <button
              key={idx}
              onClick={() => {
                setContent(p.sample);
                setContextPlatform(p.context);
              }}
              className="p-3 rounded-xl text-left bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 hover:border-rose-500 transition-colors space-y-1"
            >
              <div className="font-bold text-xs text-slate-900 dark:text-white">
                {p.title}
              </div>
              <div className="text-[11px] text-slate-400">
                {p.context}
              </div>
            </button>
          ))}
        </div>
      </Card>

      {/* Main Grid: Threat Classifier & Evidence Protocol */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Threat Evaluation Form & Results */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 space-y-4">
            <CardHeader className="p-0">
              <CardTitle>Assess Harassment or Extortion Threat</CardTitle>
              <CardDescription>
                Paste threatening messages, blackmail demands, or stalking texts. Local AI determines threat severity and applicable legal sections.
              </CardDescription>
            </CardHeader>

            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleAnalyze} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Platform or Channel (Optional)
                </label>
                <input
                  type="text"
                  value={contextPlatform}
                  onChange={(e) => setContextPlatform(e.target.value)}
                  placeholder="e.g. Instagram DM, WhatsApp, Telegram, Anonymous SMS..."
                  className="w-full h-10 px-3.5 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-rose-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Message Text / Threats Received
                </label>
                <textarea
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Paste the received message content here..."
                  className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-rose-500 resize-none leading-relaxed"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                loading={loading}
                disabled={!content.trim()}
                className="w-full"
                leftIcon={<ShieldAlert className="w-4 h-4" />}
              >
                Analyze Threat Level &amp; Legal Rights
              </Button>
            </form>
          </Card>

          {/* Results Display */}
          {result && (
            <Card
              borderAccent={result.threat_severity === "CRITICAL_EMERGENCY" || result.threat_severity === "HIGH" ? "red" : "amber"}
              className="p-6 space-y-5 animate-fade-in"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-3">
                <div className="space-y-0.5">
                  <div className="text-[11px] font-semibold text-slate-400">Assessed Threat Severity</div>
                  <Badge
                    variant={
                      result.threat_severity === "CRITICAL_EMERGENCY" || result.threat_severity === "HIGH"
                        ? "danger"
                        : "warning"
                    }
                    size="md"
                    dot
                  >
                    {result.threat_severity.replace(/_/g, " ")} RISK
                  </Badge>
                </div>

                <Link
                  href="/evidence-vault"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                >
                  <FileCheck2 className="w-3.5 h-3.5" />
                  Preserve in Evidence Vault
                </Link>
              </div>

              {/* Detected Patterns */}
              {result.detected_patterns && result.detected_patterns.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-400">Identified Threat Factors:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.detected_patterns.map((pat, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400"
                      >
                        {pat}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Immediate Actions */}
              {result.immediate_actions && result.immediate_actions.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-white/5">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Recommended Immediate Protective Actions:
                  </div>
                  <ul className="space-y-1.5">
                    {result.immediate_actions.map((act, i) => (
                      <li key={i} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Evidence Checklist */}
              {result.evidence_checklist && result.evidence_checklist.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-white/5">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Evidence Preservation Checklist:
                  </div>
                  <ul className="space-y-1.5">
                    {result.evidence_checklist.map((item, i) => (
                      <li key={i} className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0 mt-1.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Right 1 Col: Trusted Contacts & Evidence Preservation Rules */}
        <div className="space-y-6">
          {/* Trusted Contacts Manager */}
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-rose-500" />
                Trusted Emergency Contacts
              </h3>
              <button
                onClick={() => setShowAddContactModal(true)}
                className="text-xs text-rose-500 hover:underline flex items-center gap-1 font-semibold"
              >
                + Add
              </button>
            </div>

            {contacts.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">
                No trusted contacts registered yet. Add close family or friends to generate 1-click SOS alerts.
              </div>
            ) : (
              <div className="space-y-2.5">
                {contacts.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 flex items-center justify-between text-xs"
                  >
                    <div className="truncate mr-2">
                      <div className="font-bold text-slate-900 dark:text-white truncate">
                        {c.name} ({c.relationship_type})
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {maskPhone(c.phone_number)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleGenerateAlert(c.id)}
                        className="text-[11px] h-7 px-2"
                      >
                        SOS Alert
                      </Button>
                      <button
                        onClick={() => handleDeleteContact(c.id)}
                        className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Generated SOS Alert Preview */}
            {generatedAlert && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 space-y-2 animate-fade-in text-xs">
                <div className="font-bold text-rose-600 dark:text-rose-400">
                  Ready-to-Send Emergency SOS SMS:
                </div>
                <div className="p-2.5 rounded-lg bg-white dark:bg-[#151F30] border border-slate-200 dark:border-white/10 font-mono text-[11px] text-slate-800 dark:text-slate-200 leading-relaxed">
                  {generatedAlert.draft_sms_text}
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleCopyAlert}
                  className="w-full text-xs"
                  leftIcon={copiedAlert ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                >
                  {copiedAlert ? "Copied SOS to Clipboard" : "Copy Draft SOS Message"}
                </Button>
              </div>
            )}
          </Card>

          {/* Evidence Preservation Rules */}
          <Card className="p-5 space-y-3">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-emerald-500" />
              Evidence Preservation Rules
            </h3>
            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              <p>
                <strong>1. Do NOT Delete Messages:</strong> Even if abusive or distressing, original chat threads prove continuous intent for police charges.
              </p>
              <p>
                <strong>2. Capture Full Header &amp; Profile URLs:</strong> Screenshot the sender&apos;s full phone number, username, and account profile link.
              </p>
              <p>
                <strong>3. Preserve Media Files in Original Format:</strong> Export audio notes and photos without compression so metadata (EXIF / timestamps) remains intact.
              </p>
            </div>
          </Card>
        </div>
      </div>

      {/* Add Trusted Contact Dialog */}
      <Dialog
        open={showAddContactModal}
        onClose={() => setShowAddContactModal(false)}
        title="Add Trusted Emergency Contact"
        description="Designate a trusted family member or emergency contact who can receive verified incident alert drafts."
        footer={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowAddContactModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleCreateContact}>
              Save Contact
            </Button>
          </div>
        }
      >
        <div className="space-y-3.5 text-xs">
          {contactError && (
            <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400">
              {contactError}
            </div>
          )}

          <div className="space-y-1">
            <label className="font-semibold text-slate-700 dark:text-slate-300">Contact Full Name</label>
            <input
              type="text"
              value={newContact.name}
              onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
              placeholder="e.g. Priya Sharma"
              className="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 outline-none focus:border-rose-500 text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Relationship</label>
              <select
                value={newContact.relationship_type}
                onChange={(e) => setNewContact({ ...newContact, relationship_type: e.target.value })}
                className="w-full h-9 px-2 rounded-lg bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 outline-none focus:border-rose-500 text-slate-900 dark:text-white"
              >
                <option value="parent">Parent</option>
                <option value="spouse">Spouse / Partner</option>
                <option value="sibling">Sibling</option>
                <option value="friend">Friend / Colleague</option>
                <option value="lawyer">Legal Counsel</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Phone Number</label>
              <input
                type="tel"
                value={newContact.phone_number}
                onChange={(e) => setNewContact({ ...newContact, phone_number: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 outline-none focus:border-rose-500 font-mono text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex items-start gap-2 pt-2">
            <input
              type="checkbox"
              id="consent"
              checked={newContact.has_explicit_consent}
              onChange={(e) => setNewContact({ ...newContact, has_explicit_consent: e.target.checked })}
              className="accent-rose-500 rounded mt-0.5"
            />
            <label htmlFor="consent" className="text-slate-600 dark:text-slate-400 cursor-pointer leading-tight">
              I certify that this contact has given explicit consent to receive emergency alerts.
            </label>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
