"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Bot,
  User,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Copy,
  Check,
  ShieldAlert,
  ShieldCheck,
  PhoneCall,
  ExternalLink,
  Sparkles,
  AlertTriangle,
  RotateCcw,
  Clock,
  Globe,
  Trash2,
  Plus,
  MessageSquare,
  History,
  Lock,
  Info,
  ChevronRight,
  HelpCircle,
  Radio,
  Flame,
} from "lucide-react";
import {
  sendChatMessage,
  fetchAssistantStatus,
  fetchChatResources,
  ChatMessageItem,
  ChatResponse,
  AssistantStatus,
  HelplineContact,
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
  Alert,
  Dialog,
  useToast,
} from "@/components/ui";

type SupportedLang = "en" | "kn" | "hi";

interface Message {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
  provider?: "ollama" | "deterministic_fallback";
  detectedTopic?: string;
  safetyWarning?: string | null;
  quickActions?: string[];
}

interface ChatSession {
  id: string;
  title: string;
  language: SupportedLang;
  createdAt: string;
  messages: Message[];
}

const QUICK_PROMPTS: Record<
  SupportedLang,
  { label: string; query: string; icon: string }[]
> = {
  en: [
    {
      label: "Is this message a scam?",
      query:
        "Someone sent me an urgent SMS saying my electricity bill is unpaid and power will be disconnected tonight at 9:30 PM. Is this a scam?",
      icon: "⚡",
    },
    {
      label: "How do I report online fraud?",
      query:
        "I was tricked into transferring money online! How do I report this fraud immediately to freeze the transaction?",
      icon: "🚨",
    },
    {
      label: "Someone sent me a suspicious link.",
      query:
        "I received a lucky draw link on WhatsApp asking me to enter my bank account details to claim ₹25,000. How can I verify it?",
      icon: "🔗",
    },
    {
      label: "I think I am being digitally arrested.",
      query:
        "Someone called on Skype in police uniform claiming a digital arrest warrant for a drug parcel in my name. What should I do?",
      icon: "👮",
    },
    {
      label: "How can I protect my UPI account?",
      query:
        "What safety steps should I follow to prevent unauthorized UPI auto-debits on PhonePe, GPay, and Paytm?",
      icon: "🛡️",
    },
  ],
  kn: [
    {
      label: "ಈ ಸಂದೇಶ ನಕಲಿ ಅಥವಾ ವಂಚನೆಯೇ?",
      query:
        "ವಿದ್ಯುತ್ ಬಿಲ್ ಕಟ್ಟಿಲ್ಲ, ಇಂದು ರಾತ್ರಿಯೇ ವಿದ್ಯುತ್ ಸಂಪರ್ಕ ಕಡಿತಗೊಳಿಸಲಾಗುವುದು ಎಂದು ಸಂದೇಶ ಬಂದಿದೆ. ಇದು ವಂಚನೆಯೇ?",
      icon: "⚡",
    },
    {
      label: "ಆನ್‌ಲೈನ್‌ ವಂಚನೆ ದೂರು ನೀಡುವುದು ಹೇಗೆ?",
      query:
        "ಆನ್‌ಲೈನ್ ಹಣ ವರ್ಗಾವಣೆಯಲ್ಲಿ ಮೋಸ ಹೋಗಿದ್ದೇನೆ. ತಕ್ಷಣ ದೂರು ನೀಡಿ ಹಣ ಫ್ರೀಜ್ ಮಾಡುವುದು ಹೇಗೆ?",
      icon: "🚨",
    },
    {
      label: "ಅನುಮಾನಾಸ್ಪದ ಲಿಂಕ್ ಬಂದಿದೆ.",
      query:
        "ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಲಾಟರಿ ಬಹುಮಾನದ ಲಿಂಕ್ ಬಂದಿದ್ದು ಬ್ಯಾಂಕ್ ಮಾಹಿತಿ ಕೇಳುತ್ತಿದ್ದಾರೆ. ಇದನ್ನು ಹೇಗೆ ಪರಿಶೀಲಿಸುವುದು?",
      icon: "🔗",
    },
    {
      label: "ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್ ಬೆದರಿಕೆ ಬರುತ್ತಿದೆ.",
      query:
        "ಪೊಲೀಸ್ ಸಮವಸ್ತ್ರ ಧರಿಸಿದ ವ್ಯಕ್ತಿ ವಿಡಿಯೋ ಕರೆಯಲ್ಲಿ ಡ್ರಗ್ ಪಾರ್ಸೆಲ್ ನೆಪದಲ್ಲಿ ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್ ಮಾಡುವುದಾಗಿ ಬೆದರಿಸುತ್ತಿದ್ದಾನೆ. ಇದು ನಿಜವೇ?",
      icon: "👮",
    },
    {
      label: "ಯುಪಿಐ ಖಾತೆ ಸುರಕ್ಷಿತವಾಗಿಡುವುದು ಹೇಗೆ?",
      query:
        "ಫೋನ್‌ಪೇ/ಜಿಪೇ ಆಟೋ-ಡೆಬಿಟ್ ವಂಚನೆ ತಡೆಯಲು ಯಾವ ಸುರಕ್ಷತಾ ಕ್ರಮಗಳನ್ನು ಅನುಸರಿಸಬೇಕು?",
      icon: "🛡️",
    },
  ],
  hi: [
    {
      label: "क्या यह संदेश कोई धोखाधड़ी है?",
      query:
        "मुझे बिजली बिल बकाया होने और आज रात बिजली कटने का धमकी भरा मैसेज आया है। क्या यह फ्रॉड है?",
      icon: "⚡",
    },
    {
      label: "ऑनलाइन धोखाधड़ी की रिपोर्ट कैसे करें?",
      query:
        "मेरे साथ ऑनलाइन फ्रॉड हुआ है। पैसे फ्रीज कराने के लिए तुरंत कैसे और कहां शिकायत दर्ज करूं?",
      icon: "🚨",
    },
    {
      label: "किसी ने संदिग्ध लिंक भेजा है।",
      query:
        "व्हाट्सएप पर लॉटरी का लिंक आया है जिसमें बैंक डिटेल्स मांगी जा रही हैं। इसकी जांच कैसे करें?",
      icon: "🔗",
    },
    {
      label: "क्या डिजिटल अरेस्ट सच होता है?",
      query:
        "पुलिस की वर्दी में वीडियो कॉल करके पार्सल में ड्रग्स का आरोप लगाकर डिजिटल अरेस्ट की धमकी दी जा रही है। क्या यह सच है?",
      icon: "👮",
    },
    {
      label: "यूपीआई खाता सुरक्षित कैसे रखें?",
      query:
        "गूगल पे या फोनपे पर अनधिकृत ऑटो-डेबिट से बचने के लिए क्या सुरक्षा सावधानियां बरतें?",
      icon: "🛡️",
    },
  ],
};

const WELCOME_MESSAGES: Record<SupportedLang, string> = {
  en: "Hello! I am **SURAKSHA AI**, your multilingual digital safety assistant. How can I protect you today? Ask about UPI fraud, fake bank KYC messages, digital arrest calls, or identity theft.\n\n*Important Safety Guardrail: Never share OTPs, PINs, passwords, or CVVs with anyone.*",
  kn: "ನಮಸ್ಕಾರ! ನಾನು **ಸುರಕ್ಷಾ ಎಐ (SURAKSHA AI)**, ನಿಮ್ಮ ಡಿಜಿಟಲ್ ರಕ್ಷಣಾ ಸಹಾಯಕ. ಯುಪಿಐ ವಂಚನೆ, ನಕಲಿ ಬ್ಯಾಂಕ್ ಸಂದೇಶ, ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್ ಅಥವಾ ಸೈಬರ್ ಕಿರುಕುಳದ ಬಗ್ಗೆ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಿ.\n\n*ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆ: ನಿಮ್ಮ ಒಟಿಪಿ, ಯುಪಿಐ ಪಿನ್ ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಅನ್ನು ಯಾರೊಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.*",
  hi: "नमस्ते! मैं **सुरक्षा एआई (SURAKSHA AI)**, आपका डिजिटल सुरक्षा सहायक हूं। यूपीआई फ्रॉड, फर्जी बैंक संदेश, डिजिटल अरेस्ट या ऑनलाइन उत्पीड़न से संबंधित कोई भी सहायता मांग सकते हैं।\n\n*महत्वपूर्ण सुरक्षा नियम: कभी भी अपना ओटीपी, यूपीआई पिन, पासवर्ड या सीवीवी किसी के साथ साझा न करें।*",
};

const SESSIONS_STORAGE_KEY = "suraksha_chat_sessions_v1";

export default function AssistantPage() {
  const { success: toastSuccess, error: toastError } = useToast();

  const [language, setLanguage] = useState<SupportedLang>("en");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-root",
      sender: "assistant",
      text: WELCOME_MESSAGES.en,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      provider: "deterministic_fallback",
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<AssistantStatus | null>(null);
  const [resources, setResources] = useState<HelplineContact[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sensitiveWarning, setSensitiveWarning] = useState<string | null>(null);

  // History & Session Management
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>(() => `session-${Date.now()}`);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Load Assistant Status & Resources on mount
  useEffect(() => {
    fetchAssistantStatus()
      .then(setStatus)
      .catch((err) => console.error("Assistant status error:", err));

    fetchChatResources()
      .then(setResources)
      .catch((err) => console.error("Resources fetch error:", err));

    // Load saved sessions from localStorage
    try {
      const stored = localStorage.getItem(SESSIONS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as ChatSession[];
        setSessions(parsed);
      }
    } catch {
      // Ignore parse errors
    }
  }, []);

  // Save current session to sessions state and localStorage whenever messages update
  useEffect(() => {
    if (messages.length <= 1) return;

    setSessions((prev) => {
      const userMsg = messages.find((m) => m.sender === "user");
      const title = userMsg ? userMsg.text.slice(0, 36) + "..." : "Cyber Safety Inquiry";

      const existingIndex = prev.findIndex((s) => s.id === currentSessionId);
      const updatedSession: ChatSession = {
        id: currentSessionId,
        title,
        language,
        createdAt: new Date().toISOString(),
        messages,
      };

      let newSessions: ChatSession[];
      if (existingIndex >= 0) {
        newSessions = [...prev];
        newSessions[existingIndex] = updatedSession;
      } else {
        newSessions = [updatedSession, ...prev].slice(0, 10); // keep last 10
      }

      try {
        localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(newSessions));
      } catch {
        // storage quota fallback
      }
      return newSessions;
    });
  }, [messages, currentSessionId, language]);

  // Real-time Credential Guardrail: Check for OTP, PIN, Passwords, Card numbers
  useEffect(() => {
    const sensitiveRegex =
      /\b(otp|one[- ]?time[- ]?pass(word)?|pin|cvv|cvc|password|passcode)\b.*\b\d{3,6}\b|\b\d{4}[ -]?\d{4}[ -]?\d{4}[ -]?\d{4}\b/i;
    if (sensitiveRegex.test(inputMessage)) {
      setSensitiveWarning(
        "⚠️ CRITICAL PRIVACY GUARD: You seem to be entering an OTP, PIN, password, or card number. SURAKSHA AI will NEVER ask for private credentials! Please erase it before sending."
      );
    } else {
      setSensitiveWarning(null);
    }
  }, [inputMessage]);

  // Language Change Handler
  const handleLanguageChange = (newLang: SupportedLang) => {
    setLanguage(newLang);
    setMessages((prev) => [
      ...prev,
      {
        id: `lang-change-${Date.now()}`,
        sender: "assistant",
        text: WELCOME_MESSAGES[newLang],
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        provider: status?.ollama_available ? "ollama" : "deterministic_fallback",
      },
    ]);
  };

  // Start a fresh conversation
  const handleNewConversation = () => {
    const newId = `session-${Date.now()}`;
    setCurrentSessionId(newId);
    setMessages([
      {
        id: `welcome-${newId}`,
        sender: "assistant",
        text: WELCOME_MESSAGES[language],
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        provider: status?.ollama_available ? "ollama" : "deterministic_fallback",
      },
    ]);
    setInputMessage("");
    setSensitiveWarning(null);
    setShowHistoryDrawer(false);
    toastSuccess("Started new conversation.");
  };

  // Clear current conversation
  const handleConfirmClear = () => {
    setMessages([
      {
        id: `welcome-cleared-${Date.now()}`,
        sender: "assistant",
        text: WELCOME_MESSAGES[language],
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        provider: status?.ollama_available ? "ollama" : "deterministic_fallback",
      },
    ]);
    setClearDialogOpen(false);
    toastSuccess("Conversation cleared.");
  };

  // Load a past session
  const handleLoadSession = (session: ChatSession) => {
    setCurrentSessionId(session.id);
    setLanguage(session.language);
    setMessages(session.messages);
    setShowHistoryDrawer(false);
    toastSuccess(`Loaded "${session.title}"`);
  };

  // Delete a session
  const handleDeleteSession = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = sessions.filter((s) => s.id !== sessionId);
    setSessions(updated);
    try {
      localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(updated));
    } catch {}
    toastSuccess("Session removed.");
  };

  // Send message
  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputMessage).trim();
    if (!query || loading) return;

    if (sensitiveWarning) {
      toastError("Please erase private credentials before sending.");
      return;
    }

    const userMessageId = `user-${Date.now()}`;
    const userMsg: Message = {
      id: userMessageId,
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage("");
    setSensitiveWarning(null);
    setLoading(true);

    try {
      const historyItems: ChatMessageItem[] = messages.slice(-6).map((m) => ({
        role: m.sender === "user" ? "user" : "assistant",
        content: m.text,
      }));

      const res: ChatResponse = await sendChatMessage(query, language, historyItems);

      const assistantMsg: Message = {
        id: `assistant-${Date.now()}`,
        sender: "assistant",
        text: res.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        provider: res.provider,
        detectedTopic: res.detected_topic,
        safetyWarning: res.safety_warning,
        quickActions: res.quick_actions,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "assistant",
          text: "⚠️ Connection error: Unable to reach the assistant server. If this is an active financial emergency, please dial **1930** immediately or visit **https://cybercrime.gov.in**.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          provider: "deterministic_fallback",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Regenerate Response (resends the last user message)
  const handleRegenerate = () => {
    const lastUserMsg = [...messages].reverse().find((m) => m.sender === "user");
    if (!lastUserMsg) return;
    handleSendMessage(lastUserMsg.text);
  };

  // Web Speech API: Voice-to-Text
  const toggleSpeechRecognition = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toastError("Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = language === "kn" ? "kn-IN" : language === "hi" ? "hi-IN" : "en-IN";

      recognition.onstart = () => setIsRecording(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsRecording(false);
      };
      recognition.onerror = (err: any) => {
        console.error("Speech recognition error:", err);
        setIsRecording(false);
      };
      recognition.onend = () => setIsRecording(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error("Voice input error:", err);
      setIsRecording(false);
    }
  };

  // Web Speech API: Text-to-Speech Readout
  const handleReadAloud = (msg: Message) => {
    if (speakingId === msg.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    // Clean markdown hashes/stars for natural audible voice
    const cleanText = msg.text.replace(/[#*`>_]/g, "");
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = language === "kn" ? "kn-IN" : language === "hi" ? "hi-IN" : "en-IN";
    utterance.rate = 0.95;

    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(msg.id);
    window.speechSynthesis.speak(utterance);
  };

  // Copy to clipboard
  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toastSuccess("Response copied to clipboard.");
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto w-full">
      {/* Page Header */}
      <PageHeader
        category="INTELLIGENCE"
        categoryIcon={<Bot className="w-3.5 h-3.5 text-emerald-400" />}
        title="AI Cyber Assistant"
        description="Authoritative, trilingual cybersecurity guidance powered by local LLM intelligence, zero-cost deterministic safety trees, and verified emergency helplines."
        breadcrumbs={[
          { label: "Intelligence" },
          { label: "AI Cyber Assistant" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowHistoryDrawer(!showHistoryDrawer)}
              leftIcon={<History className="w-3.5 h-3.5" />}
            >
              History ({sessions.length})
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleNewConversation}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
            >
              New Chat
            </Button>
          </div>
        }
      />

      {/* Top Banner: Language Selector & Engine Telemetry */}
      <Card className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5 text-emerald-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-slate-900 dark:text-white">
                SURAKSHA AI Intelligence
              </span>
              <Badge variant="success" size="sm" dot>
                {status?.ollama_available ? "Ollama LLM" : "Deterministic Rulebook"}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select response language: English, ಕನ್ನಡ, or हिन्दी
            </p>
          </div>
        </div>

        {/* Trilingual Switcher */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#101827] border border-slate-200 dark:border-white/10 self-start md:self-auto">
          <button
            onClick={() => handleLanguageChange("en")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              language === "en"
                ? "bg-emerald-500 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            English
          </button>
          <button
            onClick={() => handleLanguageChange("kn")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              language === "kn"
                ? "bg-emerald-500 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            ಕನ್ನಡ
          </button>
          <button
            onClick={() => handleLanguageChange("hi")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              language === "hi"
                ? "bg-emerald-500 text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            हिन्दी
          </button>
        </div>
      </Card>

      {/* Main Grid: Chat Workspace & Emergency Guidance Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Conversational Interface */}
        <div className="lg:col-span-2 flex flex-col h-[700px] rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151F30] overflow-hidden shadow-sm">
          {/* Chat Stream Header */}
          <div className="px-5 py-3.5 border-b border-slate-100 dark:border-white/5 flex items-center justify-between bg-slate-50/50 dark:bg-[#101827]/50">
            <div className="flex items-center gap-2 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Active Session
              </span>
              <span className="text-slate-400 font-mono text-[11px]">
                ({messages.length} messages)
              </span>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setClearDialogOpen(true)}
                title="Clear current conversation"
                className="text-xs h-7 px-2 text-slate-500 hover:text-red-500"
              >
                Clear
              </Button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            {messages.map((msg, index) => {
              const isAssistant = msg.sender === "assistant";
              const isLastAssistant =
                isAssistant && index === messages.length - 1 && !loading;

              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 animate-fade-in ${
                    isAssistant ? "justify-start" : "justify-end"
                  }`}
                >
                  {/* Assistant Avatar */}
                  {isAssistant && (
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-4 h-4 text-emerald-500" />
                    </div>
                  )}

                  {/* Message Bubble Container */}
                  <div
                    className={`max-w-[85%] sm:max-w-[80%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                      isAssistant
                        ? "bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200 rounded-tl-sm shadow-sm"
                        : "bg-emerald-600 text-white rounded-tr-sm shadow-md shadow-emerald-600/10"
                    }`}
                  >
                    {/* Assistant Metadata Bar */}
                    {isAssistant && (
                      <div className="mb-2.5 pb-2 border-b border-slate-200/60 dark:border-white/5 flex flex-wrap items-center justify-between gap-1 text-[11px]">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">
                            SURAKSHA AI
                          </span>
                          {msg.detectedTopic && (
                            <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-400 font-mono text-[10px]">
                              {msg.detectedTopic.replace(/_/g, " ")}
                            </span>
                          )}
                        </div>

                        <span className="text-slate-400 text-[10px]">
                          {msg.timestamp}
                        </span>
                      </div>
                    )}

                    {/* Critical Safety Alert Box */}
                    {msg.safetyWarning && (
                      <div className="mb-3 p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs flex items-start gap-2">
                        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                        <span className="font-medium">{msg.safetyWarning}</span>
                      </div>
                    )}

                    {/* Message Body Content */}
                    <div className="space-y-2 whitespace-pre-wrap font-sans">
                      {msg.text}
                    </div>

                    {/* Action Chips for Assistant */}
                    {msg.quickActions && msg.quickActions.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-slate-200/60 dark:border-white/5 space-y-1.5">
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          Recommended Actions:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.quickActions.map((action, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-medium"
                            >
                              ✓ {action}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Bubble Action Footer */}
                    <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
                      {!isAssistant && <span>{msg.timestamp}</span>}

                      {isAssistant && (
                        <div className="flex items-center gap-1 ml-auto">
                          {/* Voice Readout */}
                          <button
                            onClick={() => handleReadAloud(msg)}
                            title={speakingId === msg.id ? "Stop voice" : "Read aloud"}
                            className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 hover:text-emerald-500 transition-colors"
                          >
                            {speakingId === msg.id ? (
                              <VolumeX className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* Copy Response */}
                          <button
                            onClick={() => copyToClipboard(msg.id, msg.text)}
                            title="Copy reply"
                            className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 hover:text-emerald-500 transition-colors"
                          >
                            {copiedId === msg.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* Regenerate Response */}
                          {isLastAssistant && (
                            <button
                              onClick={handleRegenerate}
                              title="Regenerate response"
                              className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 hover:text-emerald-500 transition-colors"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* User Avatar */}
                  {!isAssistant && (
                    <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Typing Indicator / Evaluating Protocols */}
            {loading && (
              <div className="flex gap-3 justify-start animate-fade-in">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-emerald-500 animate-pulse" />
                </div>
                <div className="bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 rounded-2xl rounded-tl-sm p-4 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                  <span>SURAKSHA AI is evaluating cybersecurity safety protocols...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggested Prompts Pills */}
          <div className="px-4 py-2 bg-slate-50/80 dark:bg-[#101827]/80 border-t border-slate-100 dark:border-white/5 overflow-x-auto flex gap-2 no-scrollbar">
            {QUICK_PROMPTS[language].map((prompt, idx) => (
              <button
                key={idx}
                disabled={loading}
                onClick={() => handleSendMessage(prompt.query)}
                className="shrink-0 px-3 py-1.5 rounded-full bg-white dark:bg-[#151F30] border border-slate-200 dark:border-white/10 hover:border-emerald-500 text-slate-700 dark:text-slate-300 hover:text-emerald-500 dark:hover:text-emerald-400 text-xs transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <span>{prompt.icon}</span>
                <span className="font-medium">{prompt.label}</span>
              </button>
            ))}
          </div>

          {/* Input & Voice Controls */}
          <div className="p-4 bg-white dark:bg-[#151F30] border-t border-slate-200 dark:border-white/10 space-y-2">
            {/* Real-time Sensitive Data Alert */}
            {sensitiveWarning && (
              <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs flex items-center gap-2 animate-fade-in">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span className="font-medium">{sensitiveWarning}</span>
              </div>
            )}

            <div className="flex items-center gap-2">
              {/* Mic Input Button */}
              <button
                type="button"
                onClick={toggleSpeechRecognition}
                title={isRecording ? "Stop voice recording" : "Voice input"}
                className={`p-3 rounded-xl border transition-all ${
                  isRecording
                    ? "bg-red-500 text-white border-red-600 animate-pulse shadow-md"
                    : "bg-slate-100 dark:bg-[#101827] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-emerald-500 hover:text-emerald-500"
                }`}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={
                  language === "kn"
                    ? "ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ (ಉದಾ: ಯುಪಿಐ ವಂಚನೆ, ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್)..."
                    : language === "hi"
                    ? "अपना प्रश्न यहां लिखें (उदा: यूपीआई से पैसे कट गए, डिजिटल अरेस्ट)..."
                    : "Describe what happened (e.g., lost money in UPI scam, received threat)..."
                }
                className="flex-1 bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 focus:border-emerald-500 rounded-xl px-4 py-3 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none transition-all"
              />

              <Button
                variant="primary"
                onClick={() => handleSendMessage()}
                disabled={!inputMessage.trim() || loading || !!sensitiveWarning}
                loading={loading}
                leftIcon={<Send className="w-3.5 h-3.5" />}
              >
                <span className="hidden sm:inline">Send</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Golden Hour Protocol & Emergency Helplines Hub */}
        <div className="space-y-6">
          {/* Golden Hour Urgency Protocol */}
          <Card borderAccent="amber" className="p-5 space-y-3.5">
            <div className="flex items-center gap-2 text-amber-500 font-bold text-xs uppercase tracking-wider">
              <Clock className="w-4 h-4 animate-pulse" />
              <span>The Golden Hour Protocol</span>
            </div>

            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              If money was transferred in a cyber fraud, the <strong>first 2 to 3 hours</strong> are the statutory legal window under the Indian citizen cybercrime framework (CFCFRMS) to freeze money in the perpetrator's account before cash-out.
            </p>

            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-2">
              <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                Statutory Financial Emergency Hotline:
              </div>
              <a
                href="tel:1930"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs transition-colors w-full shadow-sm"
              >
                <PhoneCall className="w-4 h-4" />
                DIAL 1930 IMMEDIATELY
              </a>
            </div>
          </Card>

          {/* Verified Official Helplines Hub */}
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                Verified Indian Helplines
              </h2>
              <Badge variant="success" size="sm">
                Govt. Verified
              </Badge>
            </div>

            <div className="space-y-3">
              {resources.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#101827] border border-slate-200 dark:border-white/10 hover:border-emerald-500/50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {item.name}
                    </span>
                    <a
                      href={`tel:${item.number.split(" ")[0]}`}
                      className="text-xs font-black text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 font-mono"
                    >
                      <PhoneCall className="w-3 h-3" />
                      {item.number}
                    </a>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mb-2">
                    {item.description}
                  </p>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>{item.operating_hours}</span>
                    {item.portal && (
                      <a
                        href={item.portal}
                        target="_blank"
                        rel="noreferrer"
                        className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5"
                      >
                        Portal <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Official Legal Guardrail Disclaimer */}
            <div className="pt-3 border-t border-slate-100 dark:border-white/5 text-[11px] text-slate-400 leading-relaxed flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span>
                <strong>Statutory Notice:</strong> SURAKSHA AI provides educational triage and threat intelligence guidance. Interacting with this assistant does <strong>NOT</strong> constitute an official police First Information Report (FIR) or bank chargeback. Complete official filing at{" "}
                <a
                  href="https://cybercrime.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-500 hover:underline"
                >
                  cybercrime.gov.in
                </a>{" "}
                or dial 1930.
              </span>
            </div>
          </Card>
        </div>
      </div>

      {/* History Drawer Modal */}
      <Dialog
        open={showHistoryDrawer}
        onClose={() => setShowHistoryDrawer(false)}
        title="Saved Conversation History"
        description="Access and resume prior cybersecurity inquiry sessions stored locally on this browser."
        footer={
          <div className="flex items-center justify-between w-full">
            <span className="text-xs text-slate-400">
              {sessions.length} recorded session(s)
            </span>
            <Button variant="ghost" size="sm" onClick={() => setShowHistoryDrawer(false)}>
              Close
            </Button>
          </div>
        }
      >
        <div className="space-y-2 max-h-[350px] overflow-y-auto">
          {sessions.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No previous conversation sessions saved on this device.
            </div>
          ) : (
            sessions.map((session) => (
              <div
                key={session.id}
                onClick={() => handleLoadSession(session)}
                className={`p-3 rounded-xl border text-xs flex items-center justify-between cursor-pointer transition-colors ${
                  session.id === currentSessionId
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                    : "bg-slate-50 dark:bg-[#101827] border-slate-200 dark:border-white/10 hover:border-emerald-500/40 text-slate-700 dark:text-slate-300"
                }`}
              >
                <div className="space-y-0.5 truncate mr-3">
                  <div className="font-semibold truncate">{session.title}</div>
                  <div className="text-[10px] text-slate-400">
                    {new Date(session.createdAt).toLocaleDateString()} • {session.messages.length} messages • Lang: {session.language.toUpperCase()}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={(e) => handleDeleteSession(session.id, e)}
                    className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                    title="Delete session"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </div>
            ))
          )}
        </div>
      </Dialog>

      {/* Clear Conversation Confirmation Dialog */}
      <Dialog
        open={clearDialogOpen}
        onClose={() => setClearDialogOpen(false)}
        title="Clear Current Conversation?"
        description="Are you sure you want to clear the active conversation stream? This action cannot be undone."
        footer={
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setClearDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" size="sm" onClick={handleConfirmClear}>
              Clear Messages
            </Button>
          </div>
        }
      >
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          The chat will be reset to the initial greeting in your selected language. If this conversation was saved in history, it will remain accessible via the History panel.
        </p>
      </Dialog>
    </div>
  );
}
