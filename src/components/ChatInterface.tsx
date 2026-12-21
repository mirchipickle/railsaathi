"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  compareAlternatives,
  type MatchStatus,
  type TravelConstraints,
} from "@/lib/decisionEngine";
import {
  AUTHORIZED_PLATFORMS,
  getDemoAlternatives,
  type DataMode,
  type TicketInfo,
  type TrainClass,
} from "@/lib/railwayData";
import {
  clearSessionState,
  createInitialMetrics,
  loadSessionState,
  saveSessionState,
  type UsabilityMetrics,
} from "@/lib/usabilityMetrics";
import {
  BILINGUAL_WELCOME_MESSAGE,
  hydrateChatStateFromSession,
  LANGUAGE_PROMPT_QUICK_REPLIES,
  processChatInput,
  runChatAction,
  type ChatActionType,
  type ChatState,
  type ChatTurnResult,
  type JourneyStep,
  type QuickReplyOption,
} from "@/lib/webChatEngine";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  timestamp: string;
}

function formatCurrentTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function explainTicketStatus(status: string, isHindi: boolean): string {
  const s = status.toUpperCase();
  if (s.includes("CNF")) {
    return isHindi
      ? "CNF (Confirmed): आपकी सीट कन्फर्म है, आप सामान्य रूप से यात्रा कर सकते हैं।"
      : "CNF (Confirmed): Your seat/berth is confirmed; you can board and travel normally.";
  }
  if (s.includes("RAC")) {
    return isHindi
      ? "RAC (Reservation Against Cancellation): आप ट्रेन में चढ़ सकते हैं और बैठने की सीट मिलेगी; अन्य यात्रियों के रद्द करने पर पूरा बर्थ मिल सकता है।"
      : "RAC (Reservation Against Cancellation): You can board with a guaranteed sitting seat; it may upgrade to a full berth if others cancel.";
  }
  if (s.includes("RLWL")) {
    return isHindi
      ? `RLWL (Remote Location Waitlist — ${status}): यह मध्यवर्ती स्टेशनों के लिए अलग कोटा प्रतीक्षा सूची है। अंतिम सीट आवंटन चार्ट तैयार होने पर तय होता है।`
      : `RLWL (Remote Location Waitlist — ${status}): A separate waitlist quota for intermediate stations. Final allotment is decided at chart preparation.`;
  }
  if (s.includes("PQWL")) {
    return isHindi
      ? `PQWL (Pooled Quota Waitlist — ${status}): यह कई छोटे स्टेशनों के साझा कोटे की प्रतीक्षा सूची है।`
      : `PQWL (Pooled Quota Waitlist — ${status}): A shared waitlist quota across intermediate stations.`;
  }
  if (s.includes("TQWL")) {
    return isHindi
      ? `TQWL (Tatkal Waitlist — ${status}): यह तत्काल कोटा प्रतीक्षा सूची है; यह सीधे CNF होती है (RAC नहीं)।`
      : `TQWL (Tatkal Waitlist — ${status}): Tatkal quota waitlist; it upgrades directly to CNF (no RAC).`;
  }
  if (s.includes("RQWL")) {
    return isHindi
      ? `RQWL (Roadside Quota Waitlist — ${status}): यह रोडसाइड कोटा प्रतीक्षा सूची है।`
      : `RQWL (Roadside Quota Waitlist — ${status}): A roadside quota waitlist.`;
  }
  if (s.includes("WL")) {
    return isHindi
      ? "WL (Waitlisted): आपकी सीट अभी कन्फर्म नहीं है। अन्य यात्रियों के रद्द करने पर ही यह RAC या CNF हो सकती है।"
      : "WL (Waitlisted): You do not have a confirmed seat yet; it moves to RAC/CNF only if other passengers cancel.";
  }
  return isHindi
    ? `दर्ज स्थिति (${status}): कृपया चार्ट तैयार होने से पहले IRCTC या NTES पर लाइव स्थिति जांचें।`
    : `Entered status (${status}): Please verify live status on IRCTC or NTES before chart preparation.`;
}

function createWelcomeMessages(id: string, timestamp: string): ChatMessage[] {
  return [
    {
      id,
      sender: "bot",
      text: BILINGUAL_WELCOME_MESSAGE,
      timestamp,
    },
  ];
}

const JOURNEY_STEPS: { id: JourneyStep; en: string; hi: string }[] = [
  { id: "status", en: "1. Status", hi: "1. स्थिति" },
  { id: "constraints", en: "2. Constraints", hi: "2. शर्तें" },
  { id: "alternatives", en: "3. Alternatives", hi: "3. विकल्प" },
  { id: "compare", en: "4. Compare", hi: "4. तुलना" },
  { id: "verify", en: "5. Verify", hi: "5. सत्यापन" },
];

export function ChatInterface() {
  const [chatState, setChatState] = useState<ChatState>(() =>
    hydrateChatStateFromSession(loadSessionState())
  );
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    createWelcomeMessages("welcome-1", "Just now")
  );
  const [quickReplies, setQuickReplies] = useState<QuickReplyOption[]>(
    LANGUAGE_PROMPT_QUICK_REPLIES
  );
  const [inputValue, setInputValue] = useState("");
  const [metrics, setMetrics] = useState<UsabilityMetrics>(() => {
    const saved = loadSessionState();
    return saved?.metrics ?? createInitialMetrics();
  });
  const [showDecisionPanel, setShowDecisionPanel] = useState(
    () => chatState.mode === "real_verified" || chatState.journeyStep !== "status"
  );

  // Real Journey Mode form states
  const [realTrainNum, setRealTrainNum] = useState("");
  const [realTrainName, setRealTrainName] = useState("");
  const [realStatus, setRealStatus] = useState("");
  const [realSource, setRealSource] = useState("IRCTC");
  const [trainSuggestions, setTrainSuggestions] = useState<
    { no: string; n: string; fc: string; tc: string; dep: string; arr: string; dh: number; dm: number }[]
  >([]);
  const [routeSuggestions, setRouteSuggestions] = useState<
    { no: string; n: string; fc: string; tc: string; dep: string; arr: string; dh: number; dm: number }[]
  >([]);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const nextIdRef = useRef<number>(2);

  // Persist privacy-safe session state (never stores raw PNR)
  useEffect(() => {
    if (chatState.language) {
      saveSessionState({
        language: chatState.language,
        mode: chatState.mode,
        journeyStep: chatState.journeyStep,
        constraints: chatState.constraints,
        metrics,
      });
    }
  }, [chatState.language, chatState.mode, chatState.journeyStep, chatState.constraints, metrics]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Autocomplete trains from data/processed/trains.min.json
  useEffect(() => {
    if (chatState.mode !== "real_verified" || realTrainNum.trim().length < 2) {
      return;
    }
    const controller = new AbortController();
    fetch(`/api/trains?q=${encodeURIComponent(realTrainNum.trim())}`, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.trains)) {
          setTrainSuggestions(data.trains);
          const exact = data.trains.find(
            (t: { no: string }) => t.no === realTrainNum.trim()
          );
          if (exact) {
            setRealTrainName(exact.n);
            updateConstraint("origin", exact.fc);
            updateConstraint("destination", exact.tc);
          }
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [realTrainNum, chatState.mode]);

  // Fetch candidate route schedules in Real Journey Mode
  useEffect(() => {
    if (
      chatState.mode !== "real_verified" ||
      !chatState.constraints.origin ||
      !chatState.constraints.destination
    ) {
      return;
    }
    const controller = new AbortController();
    fetch(
      `/api/trains?from=${encodeURIComponent(chatState.constraints.origin)}&to=${encodeURIComponent(chatState.constraints.destination)}`,
      { signal: controller.signal }
    )
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.trains)) {
          setRouteSuggestions(data.trains);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [chatState.mode, chatState.constraints.origin, chatState.constraints.destination]);

  const activeLang = chatState.language;
  const isHindi = activeLang === "hi";

  const evaluatedAlternatives = useMemo(
    () => compareAlternatives(chatState.alternatives, chatState.constraints),
    [chatState.alternatives, chatState.constraints]
  );

  const applyTurnResult = (
    userText: string,
    result: ChatTurnResult,
    timestamp: string
  ) => {
    const userId = `msg-${nextIdRef.current++}`;
    const botId = `msg-${nextIdRef.current++}`;

    if (result.resetHistory) {
      clearSessionState();
      setChatState(result.nextState);
      setMessages([
        {
          id: botId,
          sender: "bot",
          text: result.replyText,
          timestamp,
        },
      ]);
      setQuickReplies(result.quickReplies.slice(0, 3));
      setMetrics(createInitialMetrics());
      setShowDecisionPanel(false);
      return;
    }

    // Track error if invalid PNR or unrecognized input
    if (
      result.nextState.step === chatState.step &&
      result.replyText.toLowerCase().includes("valid 10-digit")
    ) {
      setMetrics((m) => ({ ...m, errorCount: m.errorCount + 1 }));
    }

    setChatState(result.nextState);
    setMessages((prev) => [
      ...prev,
      { id: userId, sender: "user", text: userText, timestamp },
      { id: botId, sender: "bot", text: result.replyText, timestamp },
    ]);
    setQuickReplies(result.quickReplies.slice(0, 3));

    if (
      result.nextState.journeyStep === "constraints" ||
      result.nextState.journeyStep === "compare" ||
      result.nextState.mode === "real_verified"
    ) {
      setShowDecisionPanel(true);
    }
  };

  function handleSendMessage(rawText: string, displayLabel?: string) {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const result = processChatInput(chatState, trimmed);
    applyTurnResult(displayLabel ?? trimmed, result, formatCurrentTime());
    setInputValue("");
    inputRef.current?.focus();
  }

  function handleActionClick(action: ChatActionType, userLabel: string) {
    const result = runChatAction(chatState, action);
    applyTurnResult(userLabel, result, formatCurrentTime());
    inputRef.current?.focus();
  }

  function handleModeSwitch(newMode: DataMode) {
    setChatState((prev) => ({
      ...prev,
      mode: newMode,
      alternatives: newMode === "demo" ? getDemoAlternatives() : [],
      ticket: newMode === "demo" ? prev.ticket : null,
      journeyStep: "status",
    }));
    setShowDecisionPanel(newMode === "real_verified");
  }

  function handleSaveRealTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!realTrainNum.trim() || !realStatus.trim()) return;
    const ticket: TicketInfo = {
      pnrDisplay: isHindi ? "गोपनीय (सेव नहीं)" : "Private (Not Stored)",
      trainNumber: realTrainNum.trim(),
      trainName: realTrainName.trim() || "User-Verified Train",
      origin: chatState.constraints.origin,
      destination: chatState.constraints.destination,
      travelDate: chatState.constraints.travelDate,
      travelClass:
        chatState.constraints.preferredClass === "any"
          ? "3A"
          : chatState.constraints.preferredClass,
      currentStatus: realStatus.trim(),
      passengers: chatState.constraints.passengers,
      provenance: {
        mode: "real_verified",
        source: realSource,
        verificationStatus: "verified",
        lastUpdated: new Date().toISOString(),
      },
    };
    setChatState((prev) => ({
      ...prev,
      ticket,
      journeyStep: "constraints",
    }));

    const botId = `msg-${nextIdRef.current++}`;
    setMessages((prev) => [
      ...prev,
      {
        id: botId,
        sender: "bot",
        timestamp: formatCurrentTime(),
        text: isHindi
          ? `✅ टिकट विवरण सेव हो गया: ${ticket.trainNumber} ${ticket.trainName} (${ticket.currentStatus})।\n\n📋 स्थिति का अर्थ:\n${explainTicketStatus(ticket.currentStatus, true)}\n\nअगला कदम:\n• अपनी यात्रा शर्तें (बजट, यात्री संख्या, समय-सीमा) जांचें।\n• नीचे दी गई ट्रेन समय-सारणी देखें और लाइव सीट/किराया जांचने के लिए IRCTC Official या NTES पर क्लिक करें।`
          : `✅ Verified ticket saved: ${ticket.trainNumber} ${ticket.trainName} (${ticket.currentStatus}).\n\n📋 What this status means:\n${explainTicketStatus(ticket.currentStatus, false)}\n\nNext steps:\n• Review or adjust your travel constraints above.\n• Check the matching train schedules below and click IRCTC Official or NTES to verify live seats & fares.`,
      },
    ]);
  }

  function updateConstraint<K extends keyof TravelConstraints>(
    key: K,
    value: TravelConstraints[K]
  ) {
    setChatState((prev) => ({
      ...prev,
      constraints: { ...prev.constraints, [key]: value },
    }));
  }

  function markDecisionComplete(outcome: "selected_alternative" | "kept_original") {
    setMetrics((m) => ({
      ...m,
      taskCompletedAt: Date.now(),
      decisionOutcome: outcome,
    }));
    setChatState((prev) => ({ ...prev, journeyStep: "verify" }));
  }

  const badgeColor = (status: MatchStatus) => {
    if (status === "viable") return "bg-emerald-100 text-emerald-900 border-emerald-300";
    if (status === "tradeoff") return "bg-amber-100 text-amber-900 border-amber-300";
    if (status === "unverified") return "bg-slate-100 text-slate-800 border-slate-300";
    return "bg-rose-100 text-rose-900 border-rose-300";
  };

  const inputPlaceholder =
    chatState.step === "awaiting_language"
      ? "Type 1 for English or 2 for हिंदी..."
      : isHindi
        ? "10-अंकों का PNR दर्ज करें (जैसे 0000000001)..."
        : "Enter 10-digit PNR (e.g. 0000000001)...";

  return (
    <div className="min-h-dvh bg-[#EDE5D4] md:flex md:items-center md:justify-center md:p-4">
      <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#FAF6EE] md:h-[min(900px,calc(100dvh-2rem))] md:max-w-4xl md:rounded-2xl md:border md:border-[#123524]/20 md:shadow-xl">
        {/* Chat Header */}
        <header className="shrink-0 bg-[#123524] px-4 py-3 text-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Link
                href="/"
                aria-label="Back to RailSaathi home page"
                className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-[#FAF6EE] transition hover:bg-white/20"
              >
                <span aria-hidden="true">←</span>
                <span>{isHindi ? "होम" : "Home"}</span>
              </Link>
              <div>
                <h1 className="text-sm font-bold leading-tight text-white">
                  RailSaathi <span className="font-normal text-[#FAF6EE]/80">| रेलसाथी</span>
                </h1>
                <p className="text-[11px] text-[#FAF6EE]/80">
                  {isHindi ? "रेलवे निर्णय सहायक" : "Railway Decision Assistant"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleActionClick("help", isHindi ? "सहायता" : "Help")}
                className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
              >
                {isHindi ? "सहायता" : "Help"}
              </button>
              <button
                type="button"
                onClick={() =>
                  handleActionClick("change_language", isHindi ? "भाषा बदलें" : "Change Language")
                }
                className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
              >
                {isHindi ? "भाषा" : "Language"}
              </button>
              <button
                type="button"
                onClick={() =>
                  handleActionClick("restart", isHindi ? "फिर से शुरू करें" : "Restart")
                }
                className="rounded-lg border border-[#D97706]/60 bg-[#D97706] px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#B45309]"
              >
                {isHindi ? "रीस्टार्ट" : "Restart"}
              </button>
            </div>
          </div>
        </header>

        {/* Mode & 5-Step Progress Banner */}
        <div className="shrink-0 border-b border-[#123524]/15 bg-[#FFFBEB] px-4 py-2 text-xs text-[#92400E]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-medium">
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  chatState.mode === "demo" ? "bg-[#D97706]" : "bg-emerald-600"
                }`}
              />
              <span>
                {chatState.mode === "demo"
                  ? isHindi
                    ? "Demo Mode — केवल सिम्युलेटेड डेटा"
                    : "Demo Mode — Simulated Railway Data"
                  : isHindi
                    ? "Real Journey Mode — उपयोगकर्ता-सत्यापित डेटा"
                    : "Real Journey Mode — User-Verified Data"}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  handleModeSwitch(chatState.mode === "demo" ? "real_verified" : "demo")
                }
                className="rounded-md border border-[#123524]/30 bg-white px-2 py-0.5 text-[11px] font-semibold text-[#123524] hover:bg-[#123524]/5"
              >
                {chatState.mode === "demo"
                  ? isHindi
                    ? "रियल मोड में बदलें"
                    : "Switch to Real Mode"
                  : isHindi
                    ? "डेमो मोड में बदलें"
                    : "Switch to Demo Mode"}
              </button>
              <button
                type="button"
                onClick={() => setShowDecisionPanel((v) => !v)}
                className="rounded-md bg-[#123524] px-2 py-0.5 text-[11px] font-semibold text-white"
              >
                {showDecisionPanel
                  ? isHindi
                    ? "चैट देखें"
                    : "Hide Decision Panel"
                  : isHindi
                    ? "तुलना और शर्तें"
                    : "Constraints & Compare"}
              </button>
            </div>
          </div>

          {/* 5-Step Journey Indicator */}
          <nav aria-label="Decision journey steps" className="mt-2 flex gap-1 overflow-x-auto pb-0.5">
            {JOURNEY_STEPS.map((s) => {
              const active = chatState.journeyStep === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setChatState((prev) => ({ ...prev, journeyStep: s.id }));
                    setShowDecisionPanel(true);
                  }}
                  className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                    active
                      ? "bg-[#123524] text-white"
                      : "bg-white/80 text-[#123524]/70 hover:bg-white"
                  }`}
                >
                  {isHindi ? s.hi : s.en}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Main Content Area: Chat + Optional Decision Panel */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {/* Structured Decision Support Panel */}
          {showDecisionPanel && (
            <section
              aria-label="Decision support workspace"
              className="rounded-xl border border-[#123524]/20 bg-white p-4 shadow-sm space-y-4"
            >
              {/* Real Mode Ticket Entry */}
              {chatState.mode === "real_verified" && (
                <form onSubmit={handleSaveRealTicket} className="space-y-2 border-b border-slate-200 pb-3">
                  <h2 className="text-xs font-bold uppercase tracking-wide text-[#123524]">
                    {isHindi ? "वास्तविक टिकट विवरण (IRCTC से)" : "1. Enter Verified Ticket Status (from IRCTC)"}
                  </h2>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <input
                      type="text"
                      list="train-suggestions"
                      placeholder={isHindi ? "ट्रेन नं. (जैसे 12952)" : "Train No (e.g. 12952)"}
                      value={realTrainNum}
                      onChange={(e) => setRealTrainNum(e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                      required
                    />
                    <datalist id="train-suggestions">
                      {trainSuggestions.map((t) => (
                        <option key={t.no} value={t.no}>
                          {t.no} — {t.n} ({t.fc} → {t.tc})
                        </option>
                      ))}
                    </datalist>
                    <input
                      type="text"
                      placeholder={isHindi ? "ट्रेन का नाम" : "Train Name"}
                      value={realTrainName}
                      onChange={(e) => setRealTrainName(e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder={isHindi ? "स्थिति (जैसे WL 12)" : "Status (e.g. WL 12)"}
                      value={realStatus}
                      onChange={(e) => setRealStatus(e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                      required
                    />
                    <select
                      value={realSource}
                      onChange={(e) => setRealSource(e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    >
                      <option value="IRCTC">IRCTC Official</option>
                      <option value="RailOne">RailOne</option>
                      <option value="NTES">NTES</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#123524] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    {isHindi ? "टिकट स्थिति सेव करें" : "Save Verified Ticket"}
                  </button>
                </form>
              )}

              {/* 8 Travel Constraints */}
              <div className="space-y-2 border-b border-slate-200 pb-3">
                <h2 className="text-xs font-bold uppercase tracking-wide text-[#123524]">
                  {isHindi ? "2. आपकी यात्रा शर्तें" : "2. Travel Constraints"}
                </h2>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-xs">
                  <label className="flex flex-col gap-1">
                    <span className="text-slate-600">{isHindi ? "प्रस्थान (Origin)" : "Origin"}</span>
                    <input
                      type="text"
                      value={chatState.constraints.origin}
                      onChange={(e) => updateConstraint("origin", e.target.value.toUpperCase())}
                      className="rounded-lg border border-slate-300 px-2 py-1"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-slate-600">{isHindi ? "गंतव्य (Dest)" : "Destination"}</span>
                    <input
                      type="text"
                      value={chatState.constraints.destination}
                      onChange={(e) => updateConstraint("destination", e.target.value.toUpperCase())}
                      className="rounded-lg border border-slate-300 px-2 py-1"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-slate-600">{isHindi ? "यात्री संख्या" : "Passengers"}</span>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={chatState.constraints.passengers}
                      onChange={(e) => updateConstraint("passengers", Math.max(1, Number(e.target.value) || 1))}
                      className="rounded-lg border border-slate-300 px-2 py-1"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-slate-600">{isHindi ? "अधिकतम बजट (₹)" : "Max Budget (₹)"}</span>
                    <input
                      type="number"
                      placeholder="No limit"
                      value={chatState.constraints.maxBudget ?? ""}
                      onChange={(e) =>
                        updateConstraint("maxBudget", e.target.value ? Number(e.target.value) : null)
                      }
                      className="rounded-lg border border-slate-300 px-2 py-1"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-slate-600">{isHindi ? "अंतिम आगमन समय" : "Latest Arrival"}</span>
                    <input
                      type="text"
                      placeholder="any or HH:MM"
                      value={chatState.constraints.latestArrivalTime}
                      onChange={(e) => updateConstraint("latestArrivalTime", e.target.value)}
                      className="rounded-lg border border-slate-300 px-2 py-1"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-slate-600">{isHindi ? "श्रेणी (Class)" : "Preferred Class"}</span>
                    <select
                      value={chatState.constraints.preferredClass}
                      onChange={(e) => updateConstraint("preferredClass", e.target.value as TrainClass)}
                      className="rounded-lg border border-slate-300 px-2 py-1"
                    >
                      <option value="any">Any</option>
                      <option value="1A">1A</option>
                      <option value="2A">2A</option>
                      <option value="3A">3A</option>
                      <option value="SL">SL</option>
                      <option value="CC">CC</option>
                    </select>
                  </label>
                </div>
                <div className="flex flex-wrap gap-3 pt-1 text-xs text-slate-700">
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={chatState.constraints.dateFlexible}
                      onChange={(e) => updateConstraint("dateFlexible", e.target.checked)}
                    />
                    <span>{isHindi ? "तिथि लचीली है" : "Date flexible"}</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={chatState.constraints.stationFlexible}
                      onChange={(e) => updateConstraint("stationFlexible", e.target.checked)}
                    />
                    <span>{isHindi ? "नज़दीकी स्टेशन स्वीकार्य" : "Nearby stations OK"}</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={chatState.constraints.allowSplitOrConnecting}
                      onChange={(e) => updateConstraint("allowSplitOrConnecting", e.target.checked)}
                    />
                    <span>{isHindi ? "समूह विभाजन / कनेक्टिंग ट्रेन" : "Split group / connecting OK"}</span>
                  </label>
                </div>
              </div>

              {/* Side-by-Side Comparison (Demo Mode) or Real Mode Guidance */}
              {chatState.mode === "demo" ? (
                <div className="space-y-2">
                  <h2 className="text-xs font-bold uppercase tracking-wide text-[#123524]">
                    {isHindi ? "4. विकल्पों की तुलना (Demo)" : "4. Side-by-Side Comparison (Demo)"}
                  </h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {evaluatedAlternatives.map((item) => {
                      const alt = item.alternative;
                      const reasons = isHindi ? item.reasonsHi : item.reasonsEn;
                      const tradeoffs = isHindi ? item.tradeOffsHi : item.tradeOffsEn;
                      return (
                        <div
                          key={alt.id}
                          className="rounded-xl border border-slate-200 bg-[#FAF6EE]/60 p-3 text-xs space-y-1.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-bold text-[#123524]">
                                {alt.trainNumber} {alt.trainName}
                              </p>
                              <p className="text-[11px] text-slate-600">
                                {alt.boardingStation} ({alt.departureTime}) → {alt.destinationStation} ({alt.arrivalTime}) • {alt.duration}
                              </p>
                            </div>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${badgeColor(
                                item.matchStatus
                              )}`}
                            >
                              {item.matchStatus.replace("_", " ")}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-2 text-[11px] font-medium text-slate-700">
                            <span>Class: {alt.travelClass}</span>
                            <span>• {alt.availabilityText}</span>
                            <span>
                              •{" "}
                              {alt.farePerPassenger !== null
                                ? `₹${alt.farePerPassenger}/pax (Total ₹${item.totalGroupFare})`
                                : "Fare Unverified"}
                            </span>
                          </div>

                          <p className="text-[10px] text-slate-500">
                            Source: {alt.provenance.source} ({alt.provenance.verificationStatus})
                          </p>

                          <ul className="list-disc pl-4 text-[11px] text-slate-700 space-y-0.5">
                            {reasons.map((r, i) => (
                              <li key={i}>{r}</li>
                            ))}
                            {tradeoffs.map((t, i) => (
                              <li key={`t-${i}`} className="text-amber-800">
                                Trade-off: {t}
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs space-y-2">
                  <p className="font-bold text-[#123524]">
                    {isHindi
                      ? "वास्तविक यात्रा मार्गदर्शन (Real Journey Mode)"
                      : "Real Journey Guidance & Route Schedules"}
                  </p>
                  {chatState.ticket && (
                    <div className="rounded-lg border border-emerald-300 bg-white p-2 text-[11px] text-slate-700">
                      <span className="font-semibold text-[#123524]">
                        {chatState.ticket.trainNumber} {chatState.ticket.trainName} ({chatState.ticket.currentStatus}):{" "}
                      </span>
                      <span>{explainTicketStatus(chatState.ticket.currentStatus, isHindi)}</span>
                    </div>
                  )}
                  <p className="text-slate-700">
                    {isHindi
                      ? `आपकी शर्तें (${chatState.constraints.origin} → ${chatState.constraints.destination}, ${chatState.constraints.passengers} यात्री${chatState.constraints.maxBudget ? `, अधिकतम ₹${chatState.constraints.maxBudget}` : ""}) तैयार हैं।`
                      : `Your constraints (${chatState.constraints.origin} → ${chatState.constraints.destination}, ${chatState.constraints.passengers} passenger(s)${chatState.constraints.maxBudget ? `, max ₹${chatState.constraints.maxBudget}` : ""}) are ready.`}
                  </p>
                  {routeSuggestions.length > 0 ? (
                    <div className="space-y-1.5 pt-1">
                      <p className="text-[11px] font-semibold text-[#123524]">
                        {isHindi
                          ? "उपलब्ध ट्रेन समय-सारणी (उपलब्धता और किराया असत्यापित):"
                          : "Matching Train Schedules (Availability & Fare Unverified):"}
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {routeSuggestions.slice(0, 6).map((t) => (
                          <div
                            key={t.no}
                            className="rounded-lg border border-slate-200 bg-white p-2 text-[11px] space-y-1"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-[#123524]">
                                {t.no} {t.n}
                              </span>
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                                Unverified
                              </span>
                            </div>
                            <p className="text-slate-600">
                              {t.fc} ({t.dep}) → {t.tc} ({t.arr}) • {t.dh}h {t.dm}m
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-600 pt-1">
                      {isHindi
                        ? `${chatState.constraints.origin} → ${chatState.constraints.destination} के लिए स्टैटिक डेटासेट में कोई सीधी ट्रेन नहीं मिली। कृपया नीचे IRCTC Official या NTES पर जांचें।`
                        : `No direct schedules found in the static dataset for ${chatState.constraints.origin} → ${chatState.constraints.destination}. Please check IRCTC Official or NTES below.`}
                    </p>
                  )}
                </div>
              )}

              {/* 5. Verify & Proceed Handoff */}
              <div className="rounded-lg bg-[#123524]/5 p-3 text-xs space-y-2">
                <p className="font-semibold text-[#123524]">
                  {isHindi
                    ? "5. आधिकारिक प्लेटफॉर्म पर सत्यापित करें और बुक करें:"
                    : "5. Verify & Proceed on Authorized Platform:"}
                </p>
                <div className="flex flex-wrap gap-2">
                  {AUTHORIZED_PLATFORMS.map((p) => (
                    <a
                      key={p.name}
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => markDecisionComplete("selected_alternative")}
                      className="rounded-lg bg-[#123524] px-3 py-1.5 font-semibold text-white hover:bg-[#1A4B33]"
                    >
                      {p.name} ↗
                    </a>
                  ))}
                  <button
                    type="button"
                    onClick={() => markDecisionComplete("kept_original")}
                    className="rounded-lg border border-[#123524]/30 bg-white px-3 py-1.5 font-semibold text-[#123524]"
                  >
                    {isHindi ? "मूल टिकट ही रखें" : "Keep Original Ticket"}
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Chat Message Feed */}
          <div role="log" aria-live="polite" className="space-y-3">
            {messages.map((message) => {
              const isBot = message.sender === "bot";
              return (
                <div
                  key={message.id}
                  className={`flex ${isBot ? "justify-start" : "justify-end"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                      isBot
                        ? "rounded-tl-sm border border-[#123524]/15 bg-white text-[#1F2937]"
                        : "rounded-tr-sm bg-[#123524] text-white"
                    }`}
                  >
                    <p className="whitespace-pre-line break-words">{message.text}</p>
                    <p
                      className={`mt-1 text-right text-[10px] ${
                        isBot ? "text-[#6B7280]" : "text-[#FAF6EE]/75"
                      }`}
                    >
                      {message.timestamp}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Max 3 Primary Quick-Reply Buttons */}
        {quickReplies.length > 0 && (
          <div className="shrink-0 border-t border-[#123524]/10 bg-[#F6EFE2] px-4 py-2">
            <div className="flex flex-wrap gap-2">
              {quickReplies.slice(0, 3).map((option) => (
                <button
                  key={`${option.value}-${option.label}`}
                  type="button"
                  onClick={() => handleSendMessage(option.value, option.label)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold shadow-sm transition ${
                    option.recommended
                      ? "bg-[#123524] text-white hover:bg-[#1A4B33]"
                      : "border border-[#123524]/25 bg-white text-[#123524] hover:bg-[#123524]/5"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputValue);
          }}
          className="shrink-0 border-t border-[#123524]/15 bg-white px-4 py-3"
        >
          <div className="flex items-center gap-2">
            <label htmlFor="chat-message-input" className="sr-only">
              {isHindi ? "संदेश लिखें" : "Type your message"}
            </label>
            <input
              id="chat-message-input"
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={inputPlaceholder}
              className="w-full rounded-xl border border-[#123524]/20 bg-[#FAF6EE] px-3.5 py-2.5 text-sm text-[#1F2937] placeholder:text-[#6B7280] focus:border-[#123524] focus:outline-none focus:ring-2 focus:ring-[#123524]/20"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="shrink-0 rounded-xl bg-[#123524] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1A4B33] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isHindi ? "भेजें" : "Send"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
