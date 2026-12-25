"use client";

import React, { useState, useEffect } from "react";
import { 
  Users, 
  UserPlus, 
  ShieldAlert, 
  PhoneCall, 
  HeartHandshake, 
  AlertTriangle, 
  CheckCircle2, 
  Copy, 
  Trash2, 
  Send, 
  ShieldCheck, 
  ExternalLink, 
  Lock, 
  Smartphone,
  Info,
  LifeBuoy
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
  Dialog, 
  Alert,
  PageHeader,
  useToast
} from "@/components/ui";
import { 
  fetchTrustedContacts, 
  createTrustedContact, 
  deleteTrustedContact, 
  generateTrustedContactAlert, 
  TrustedContactItem, 
  TrustedContactAlertResponse 
} from "@/lib/api";

export default function FamilySafetyPage() {
  const { toast } = useToast();
  const [contacts, setContacts] = useState<TrustedContactItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // New Contact Dialog State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newRelationship, setNewRelationship] = useState("Parent");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [hasConsent, setHasConsent] = useState(false);
  const [notifyCritical, setNotifyCritical] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // SOS Alert Dialog State
  const [selectedContact, setSelectedContact] = useState<TrustedContactItem | null>(null);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [incidentType, setIncidentType] = useState("CYBER_FRAUD");
  const [incidentDetails, setIncidentDetails] = useState("");
  const [alertResult, setAlertResult] = useState<TrustedContactAlertResponse | null>(null);
  const [isGeneratingAlert, setIsGeneratingAlert] = useState(false);

  // Active Guide Tab
  const [activeGuide, setActiveGuide] = useState<"elders" | "students" | "women">("elders");

  useEffect(() => {
    loadContacts();
  }, []);

  async function loadContacts() {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTrustedContacts();
      setContacts(data);
    } catch (err: any) {
      console.warn("Could not load contacts:", err);
      // Fallback mock contacts for offline / unauthenticated preview
      setContacts([
        {
          id: "tc-sample-1",
          name: "Rajesh Sharma",
          relationship_type: "Parent",
          phone_number: "+91 9876543210",
          email: "rajesh@example.com",
          has_explicit_consent: true,
          notify_on_critical_scam: true,
          created_at: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddContact(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) {
      toast({ type: "warning", title: "Missing fields", message: "Name and phone number are required." });
      return;
    }
    if (!hasConsent) {
      toast({ type: "warning", title: "Consent required", message: "You must confirm explicit consent from this individual." });
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createTrustedContact({
        name: newName.trim(),
        relationship_type: newRelationship,
        phone_number: newPhone.trim(),
        email: newEmail.trim() || undefined,
        has_explicit_consent: true,
        notify_on_critical_scam: notifyCritical,
      });
      setContacts((prev) => [created, ...prev]);
      toast({ type: "success", title: "Contact added", message: `${created.name} added to Family Circle.` });
      setIsAddOpen(false);
      resetAddForm();
    } catch (err: any) {
      toast({ type: "error", title: "Error adding contact", message: err.message || "Failed to add contact" });
    } finally {
      setIsSubmitting(false);
    }
  }

  function resetAddForm() {
    setNewName("");
    setNewRelationship("Parent");
    setNewPhone("");
    setNewEmail("");
    setHasConsent(false);
    setNotifyCritical(true);
  }

  async function handleDelete(contactId: string, name: string) {
    if (!confirm(`Remove ${name} from your trusted circle?`)) return;
    try {
      await deleteTrustedContact(contactId);
      setContacts((prev) => prev.filter((c) => c.id !== contactId));
      toast({ type: "success", title: "Contact removed", message: `${name} has been removed.` });
    } catch (err: any) {
      toast({ type: "error", title: "Error removing", message: err.message || "Failed to delete contact" });
    }
  }

  async function handleTriggerAlert(contact: TrustedContactItem) {
    setSelectedContact(contact);
    setAlertResult(null);
    setSosModalOpen(true);
  }

  async function handleSendSOS() {
    if (!selectedContact) return;
    setIsGeneratingAlert(true);
    try {
      const res = await generateTrustedContactAlert({
        contact_id: selectedContact.id,
        incident_type: incidentType,
        incident_details: incidentDetails || undefined,
      });
      setAlertResult(res);
      toast({ type: "success", title: "Emergency alert drafted", message: "You can now share via SMS or WhatsApp." });
    } catch (err: any) {
      toast({ type: "error", title: "Alert generation failed", message: err.message || "Could not generate alert" });
    } finally {
      setIsGeneratingAlert(false);
    }
  }

  function maskPhone(phone: string) {
    if (!phone) return "";
    const clean = phone.replace(/\s+/g, "");
    if (clean.length < 8) return clean;
    return clean.slice(0, 4) + "•••••" + clean.slice(-2);
  }

  function copyText(text: string) {
    navigator.clipboard.writeText(text);
    toast({ type: "success", title: "Copied to clipboard", message: "Draft copied." });
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Family Safety Center"
        description="Manage your family circle, configure trusted contacts, and prepare instant emergency alerts with explicit consent."
        category="PERSONAL SAFETY"
      />

      {/* Emergency Rapid Response Banner */}
      <div className="p-4 rounded-xl border border-red-500/30 bg-red-950/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center shrink-0">
            <PhoneCall className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              National Emergency Helplines (24x7 Direct Toll-Free)
            </h4>
            <p className="text-xs text-slate-300 mt-0.5">
              Instant contact for financial cyber fraud, life-threatening extortion, and public emergency.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <a
            href="tel:1930"
            className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold shadow transition"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            1930 (Cyber Fraud)
          </a>
          <a
            href="tel:112"
            className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold transition"
          >
            112 (National Police)
          </a>
          <a
            href="tel:1091"
            className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold transition"
          >
            1091 (Women Helpline)
          </a>
        </div>
      </div>

      {/* Main Grid: Trusted Contacts & Circle Guidance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Trusted Contacts (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-semibold text-slate-100">Trusted Circle Contacts</h2>
              <Badge variant="info" className="text-xs">
                {contacts.length} Registered
              </Badge>
            </div>
            <Button onClick={() => setIsAddOpen(true)} className="flex items-center gap-1.5 text-xs">
              <UserPlus className="w-4 h-4" />
              Add Contact
            </Button>
          </div>

          <p className="text-xs text-slate-400">
            Contacts in your circle can receive fast SOS alerts during ongoing fraud or extortion attempts. All telephone numbers are masked for privacy.
          </p>

          {loading ? (
            <div className="p-8 text-center text-slate-400 text-xs">Loading trusted contacts...</div>
          ) : contacts.length === 0 ? (
            <Card className="p-8 text-center border-slate-800 bg-[#151F30]">
              <Users className="w-10 h-10 text-slate-500 mx-auto mb-2 opacity-50" />
              <h3 className="text-sm font-semibold text-slate-200">No Trusted Contacts Added</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-4">
                Add a family member, parent, or trusted guardian so you can dispatch instant SOS alerts if you encounter digital extortion or urgent scams.
              </p>
              <Button onClick={() => setIsAddOpen(true)} size="sm">
                Add First Contact
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {contacts.map((contact) => (
                <Card key={contact.id} className="p-4 border-slate-800 bg-[#151F30] flex flex-col justify-between hover:border-slate-700 transition">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-100">{contact.name}</h3>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <Badge variant="default" className="text-[10px] py-0 px-1.5">
                            {contact.relationship_type}
                          </Badge>
                          {contact.has_explicit_consent && (
                            <Badge variant="success" className="text-[10px] py-0 px-1.5 flex items-center gap-1">
                              <CheckCircle2 className="w-2.5 h-2.5" />
                              Consent Verified
                            </Badge>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleDelete(contact.id, contact.name)}
                        className="text-slate-500 hover:text-red-400 p-1 transition"
                        title="Delete contact"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="text-xs text-slate-300 font-mono flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-slate-400" />
                      {maskPhone(contact.phone_number)}
                    </div>

                    {contact.email && (
                      <div className="text-xs text-slate-400 truncate">
                        {contact.email}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 mt-3 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      {contact.notify_on_critical_scam ? "Auto-alert eligible" : "Manual alert only"}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleTriggerAlert(contact)}
                      className="text-xs h-7 flex items-center gap-1 border-emerald-500/40 text-emerald-300 hover:bg-emerald-950/30"
                    >
                      <Send className="w-3 h-3" />
                      Draft SOS
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Explicit Consent Guarantee Note */}
          <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800 flex items-start gap-2.5 text-xs text-slate-400">
            <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong>Zero Spam Policy:</strong> Suraksha AI strictly adheres to consent-based notifications. Emergency messages are drafted on your client device for your confirmation before dispatch.
            </span>
          </div>
        </div>

        {/* Right Column: Tailored Protection Playbooks */}
        <div className="space-y-4">
          <Card className="border-slate-800 bg-[#151F30]">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-emerald-400" />
                <CardTitle className="text-sm font-semibold">Family Protection Playbooks</CardTitle>
              </div>
              <CardDescription className="text-xs text-slate-400">
                Actionable digital hygiene checklists for your household.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Selector Tabs */}
              <div className="flex rounded-lg bg-[#101827] p-1 text-xs">
                <button
                  onClick={() => setActiveGuide("elders")}
                  className={`flex-1 py-1.5 rounded-md font-medium transition ${
                    activeGuide === "elders" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Elders
                </button>
                <button
                  onClick={() => setActiveGuide("students")}
                  className={`flex-1 py-1.5 rounded-md font-medium transition ${
                    activeGuide === "students" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Students
                </button>
                <button
                  onClick={() => setActiveGuide("women")}
                  className={`flex-1 py-1.5 rounded-md font-medium transition ${
                    activeGuide === "women" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Women
                </button>
              </div>

              {/* Guide Contents */}
              {activeGuide === "elders" && (
                <div className="space-y-2.5 text-xs text-slate-300">
                  <div className="p-2.5 rounded-md bg-slate-900/60 border border-slate-800">
                    <h5 className="font-semibold text-slate-200 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                      "Digital Arrest" Scam Defense
                    </h5>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Indian police, CBI, and courts NEVER place citizens under "digital arrest" via Skype or WhatsApp video calls. Hang up immediately.
                    </p>
                  </div>

                  <div className="p-2.5 rounded-md bg-slate-900/60 border border-slate-800">
                    <h5 className="font-semibold text-slate-200 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      Pension & Life Certificate Rule
                    </h5>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Never submit biometric OTPs or bank details over SMS links. Use the official Jeevan Pramaan app or visit a bank branch directly.
                    </p>
                  </div>
                </div>
              )}

              {activeGuide === "students" && (
                <div className="space-y-2.5 text-xs text-slate-300">
                  <div className="p-2.5 rounded-md bg-slate-900/60 border border-slate-800">
                    <h5 className="font-semibold text-slate-200 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                      Part-Time Telegram Job Traps
                    </h5>
                    <p className="text-[11px] text-slate-400 mt-1">
                      "Like YouTube videos for ₹5,000/day" or crypto tasks will lure victims with small initial payouts before demanding lakhs. Legitimate jobs never ask for deposits.
                    </p>
                  </div>

                  <div className="p-2.5 rounded-md bg-slate-900/60 border border-slate-800">
                    <h5 className="font-semibold text-slate-200 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      Exam Paper & Sideload APKs
                    </h5>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Do not install APKs outside Google Play/Apple App Store claiming "leaked papers" or "modded games". They install remote banking trojans.
                    </p>
                  </div>
                </div>
              )}

              {activeGuide === "women" && (
                <div className="space-y-2.5 text-xs text-slate-300">
                  <div className="p-2.5 rounded-md bg-slate-900/60 border border-slate-800">
                    <h5 className="font-semibold text-slate-200 flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                      Cyber Blackmail & Non-Consensual Media
                    </h5>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Never pay ransom or extortionists. Report deepfakes or stolen media to <strong>cybercrime.gov.in</strong> and NCW helpline WhatsApp <strong>7827170170</strong>.
                    </p>
                  </div>

                  <div className="p-2.5 rounded-md bg-slate-900/60 border border-slate-800">
                    <h5 className="font-semibold text-slate-200 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      Matrimonial Profile Verification
                    </h5>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Perform reverse image searches on overseas profiles. Beware of suitors claiming "stuck at customs with foreign gifts" demanding payment.
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick SOS Card */}
          <div className="p-4 rounded-xl border border-slate-800 bg-[#101827] text-xs space-y-2">
            <div className="flex items-center gap-2 text-slate-200 font-semibold">
              <LifeBuoy className="w-4 h-4 text-emerald-400" />
              <span>Offline Emergency Center</span>
            </div>
            <p className="text-slate-400 text-[11px]">
              Access full offline playbooks and instant hotline dials even without network connectivity.
            </p>
            <a
              href="/offline-safety"
              className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-medium transition pt-1"
            >
              <span>Open Offline Safety Center</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* DIALOG: Add Trusted Contact */}
      <Dialog 
        open={isAddOpen} 
        onClose={() => setIsAddOpen(false)}
        title={
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-emerald-400" />
            <span>Add Trusted Contact</span>
          </div>
        }
        description="Register a family member or guardian for rapid security SOS alerts."
        maxWidth="md"
      >
        <form onSubmit={handleAddContact} className="space-y-3.5 py-2">
          <div>
            <label className="text-xs font-medium text-slate-300">Full Name *</label>
            <Input
              placeholder="e.g. Rajesh Sharma"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
              className="mt-1 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-300">Relationship *</label>
              <select
                value={newRelationship}
                onChange={(e) => setNewRelationship(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="Parent">Parent</option>
                <option value="Spouse">Spouse</option>
                <option value="Child">Child</option>
                <option value="Elderly Relative">Elderly Relative</option>
                <option value="Sibling">Sibling</option>
                <option value="Guardian">Guardian</option>
                <option value="Friend">Friend</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300">Phone Number *</label>
              <Input
                placeholder="+91 9876543210"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                required
                className="mt-1 text-xs font-mono"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300">Email Address (Optional)</label>
            <Input
              type="email"
              placeholder="rajesh@example.com"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="mt-1 text-xs"
            />
          </div>

          <div className="pt-2 border-t border-slate-800 space-y-2.5">
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={hasConsent}
                onChange={(e) => setHasConsent(e.target.checked)}
                className="mt-0.5 rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-0"
                required
              />
              <span className="text-xs text-slate-300">
                I confirm that this person has given <strong>explicit consent</strong> to be listed as an emergency security contact.
              </span>
            </label>

            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyCritical}
                onChange={(e) => setNotifyCritical(e.target.checked)}
                className="mt-0.5 rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-0"
              />
              <span className="text-xs text-slate-400">
                Allow drafting rapid SOS alerts during critical scam incidents.
              </span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="ghost" onClick={() => setIsAddOpen(false)} className="text-xs">
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || !hasConsent} className="text-xs">
              {isSubmitting ? "Adding..." : "Add to Circle"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* DIALOG: Generate SOS Alert */}
      <Dialog 
        open={sosModalOpen} 
        onClose={() => setSosModalOpen(false)}
        title={
          <div className="flex items-center gap-2">
            <Send className="w-5 h-5 text-emerald-400" />
            <span>Emergency SOS Alert Draft</span>
          </div>
        }
        description={`Draft an urgent security alert for ${selectedContact?.name || "contact"} (${selectedContact?.relationship_type || ""}).`}
        maxWidth="lg"
      >
        {!alertResult ? (
          <div className="space-y-3.5 py-2">
            <div>
              <label className="text-xs font-medium text-slate-300">Incident Type</label>
              <select
                value={incidentType}
                onChange={(e) => setIncidentType(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="CYBER_FRAUD">Financial Fraud / Unauthorized Debit</option>
                <option value="DIGITAL_ARREST">Digital Arrest / Police Impersonation Threat</option>
                <option value="HARASSMENT_EXTORTION">Cyber Blackmail / Deepfake Extortion</option>
                <option value="SIM_SWAP">Suspicious SIM Deactivation / OTP Hijack</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300">Context Details (Optional)</label>
              <textarea
                rows={2}
                placeholder="e.g. Received call from fake police demanding ₹50,000 via UPI."
                value={incidentDetails}
                onChange={(e) => setIncidentDetails(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                This will generate a pre-formatted emergency template containing official helpline numbers (1930 / 112) for immediate dispatch.
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={() => setSosModalOpen(false)} className="text-xs">
                Cancel
              </Button>
              <Button onClick={handleSendSOS} disabled={isGeneratingAlert} className="text-xs flex items-center gap-1.5">
                <Send className="w-3.5 h-3.5" />
                {isGeneratingAlert ? "Drafting..." : "Generate SOS Draft"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            <Alert variant="info" title="Draft Ready for Dispatch">
              Review the drafted emergency alert below before sharing with {selectedContact?.name}.
            </Alert>

            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-300 mb-1">
                <span>Pre-formatted SMS Draft</span>
                <button
                  onClick={() => copyText(alertResult.draft_sms_text)}
                  className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 text-[11px]"
                >
                  <Copy className="w-3 h-3" />
                  Copy
                </button>
              </div>
              <div className="p-3 rounded-md bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200 whitespace-pre-wrap">
                {alertResult.draft_sms_text}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <a
                href={alertResult.whatsapp_share_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
              >
                <Send className="w-3.5 h-3.5" />
                Dispatch via WhatsApp
              </a>
              <Button
                variant="outline"
                onClick={() => setAlertResult(null)}
                className="text-xs"
              >
                Edit Incident
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
