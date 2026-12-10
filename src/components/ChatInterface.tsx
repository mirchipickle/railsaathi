"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChatCardRenderer, FormattedText } from "@/components/ChatCards";
import {
  DEMO_PNR_CATALOG,
  mockRailwayRepository,
  type AlternativeJourneyOption,
} from "@/lib/mockRailwayData";
import {
  BILINGUAL_WELCOME_MESSAGE,
  buildAlternativesResultsTurn,
  createInitialChatState,
  LANGUAGE_PROMPT_QUICK_REPLIES,
  processChatInput,
  runChatAction,
  type AlternativePreferences,
  type ChatActionType,
  type ChatResponseCard,
  type ChatState,
  type ChatTurnResult,
  type QuickReplyOption,
} from "@/lib/webChatEngine";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  card?: ChatResponseCard;
  timestamp: string;
}

function formatCurrentTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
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

export function ChatInterface() {
  const [chatState, setChatState] = useState<ChatState>(() =>
    createInitialChatState()
  );
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    createWelcomeMessages("welcome-1", "Just now")
  );
  const [quickReplies, setQuickReplies] = useState<QuickReplyOption[]>(
    LANGUAGE_PROMPT_QUICK_REPLIES
  );
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showDemoPnrDrawer, setShowDemoPnrDrawer] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const nextIdRef = useRef<number>(2);
  const pendingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Automatically scroll to the latest message whenever conversation updates.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, quickReplies, isLoading]);

  // Restore server-persisted session state on mount (when Supabase session exists).
  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        const res = await fetch("/api/session", { method: "GET" });
        if (!res.ok || !active) return;
        const data = (await res.json()) as {
          persisted?: boolean;
          state?: ChatState;
        };
        if (data.persisted && data.state && data.state.language) {
          const restoredState = data.state;
          setChatState(restoredState);
          if (restoredState.activePnr) {
            const turn = runChatAction(restoredState, "view_ticket");
            setMessages([
              {
                id: `msg-restored-${nextIdRef.current++}`,
                sender: "bot",
                text: turn.replyText,
                card: turn.card,
                timestamp: "Restored",
              },
            ]);
            setQuickReplies(turn.quickReplies);
          } else {
            const turn = runChatAction(restoredState, "main_menu");
            setMessages([
              {
                id: `msg-restored-${nextIdRef.current++}`,
                sender: "bot",
                text: turn.replyText,
                card: turn.card,
                timestamp: "Restored",
              },
            ]);
            setQuickReplies(turn.quickReplies);
          }
        }
      } catch {
        // Non-fatal fallback to fresh local state
      }
    }
    void restoreSession();
    return () => {
      active = false;
      if (pendingTimerRef.current) {
        clearTimeout(pendingTimerRef.current);
      }
    };
  }, []);

  const persistSessionState = (nextState: ChatState, isReset?: boolean) => {
    if (isReset) {
      void fetch("/api/session", { method: "DELETE" }).catch(() => {});
      return;
    }
    void fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ state: nextState }),
    }).catch(() => {});
  };

  const activeLang = chatState.language;
  const isHindi = activeLang === "hi";

  const applyTurnResult = (
    userText: string,
    result: ChatTurnResult,
    timestamp: string
  ) => {
    const userId = `msg-${nextIdRef.current++}`;
    const botId = `msg-${nextIdRef.current++}`;

    if (result.resetHistory) {
      setChatState(result.nextState);
      persistSessionState(result.nextState, true);
      setMessages([
        {
          id: botId,
          sender: "bot",
          text: result.replyText,
          card: result.card,
          timestamp,
        },
      ]);
      setQuickReplies(result.quickReplies);
      return;
    }

    setChatState(result.nextState);
    persistSessionState(result.nextState, false);
    setMessages((prev) => [
      ...prev,
      {
        id: userId,
        sender: "user",
        text: userText,
        timestamp,
      },
      {
        id: botId,
        sender: "bot",
        text: result.replyText,
        card: result.card,
        timestamp,
      },
    ]);
    setQuickReplies(result.quickReplies);
  };

  async function fetchAndShowAlternatives(
    prefs: AlternativePreferences,
    userLabel: string
  ) {
    if (!chatState.activePnr || isLoading) return;
    const lookup = mockRailwayRepository.lookupPnr(chatState.activePnr);
    if (lookup.kind !== "found") return;

    setIsLoading(true);
    let serverAlternatives: AlternativeJourneyOption[] | undefined;
    try {
      const response = await fetch("/api/alternatives", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pnr: chatState.activePnr,
          preferences: prefs,
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as {
          alternatives?: AlternativeJourneyOption[];
        };
        if (Array.isArray(data.alternatives) && data.alternatives.length > 0) {
          serverAlternatives = data.alternatives;
        }
      }
    } catch {
      // Fall back cleanly to local deterministic dataset when offline.
    } finally {
      setIsLoading(false);
    }

    const result = buildAlternativesResultsTurn(
      chatState,
      lookup.booking,
      prefs,
      chatState.language ?? "en",
      serverAlternatives
    );
    applyTurnResult(userLabel, result, formatCurrentTime());
    inputRef.current?.focus();
  }

  function handleSendMessage(rawText: string, displayLabel?: string) {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) {
      return;
    }

    setShowDemoPnrDrawer(false);
    setInputValue("");

    const normalized = trimmed.toLowerCase().replace(/[.!?]+$/, "");
    if (
      chatState.activePnr &&
      (normalized === "show alternatives" ||
        normalized === "show matching alternatives")
    ) {
      void fetchAndShowAlternatives(
        chatState.alternativePrefs,
        displayLabel ?? trimmed
      );
      return;
    }

    const isPnrLookup =
      chatState.step !== "awaiting_language" && /^\d{10}$/.test(trimmed);

    if (isPnrLookup) {
      setIsLoading(true);
      pendingTimerRef.current = setTimeout(() => {
        const result = processChatInput(chatState, trimmed);
        setIsLoading(false);
        applyTurnResult(displayLabel ?? trimmed, result, formatCurrentTime());
        inputRef.current?.focus();
      }, 180);
      return;
    }

    const result = processChatInput(chatState, trimmed);
    applyTurnResult(displayLabel ?? trimmed, result, formatCurrentTime());
    inputRef.current?.focus();
  }

  function handleActionClick(action: ChatActionType, userLabel: string) {
    if (isLoading) return;
    setShowDemoPnrDrawer(false);
    const result = runChatAction(chatState, action);
    applyTurnResult(userLabel, result, formatCurrentTime());
    inputRef.current?.focus();
  }

  function handleSubmitPreferences(prefs: AlternativePreferences) {
    const userLabel = isHindi
      ? "प्राथमिकताएं लागू कर विकल्प दिखाएं"
      : "Show Matching Alternatives";
    void fetchAndShowAlternatives(prefs, userLabel);
  }

  function handleSelectReminderMinutes(minutes: 15 | 30) {
    handleSendMessage(
      `reminder ${minutes}`,
      isHindi ? `${minutes} मिनट पहले` : `${minutes} minutes before`
    );
  }

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    handleSendMessage(inputValue);
  }

  const inputPlaceholder =
    chatState.step === "awaiting_language"
      ? "Type 1 for English or 2 for हिंदी..."
      : isHindi
        ? "10-अंकों का PNR (जैसे 0000000001) या संदेश लिखें..."
        : "Enter 10-digit PNR (e.g. 0000000001) or message...";

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#EDE5D4] md:flex md:items-center md:justify-center md:p-6">
      <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#FAF6EE] md:h-[min(880px,calc(100dvh-3rem))] md:max-w-3xl md:rounded-2xl md:border md:border-[#123524]/20 md:shadow-xl">
        {/* Chat Header */}
        <header className="shrink-0 bg-[#123524] px-3 py-3 text-white shadow-sm sm:px-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Link
                href="/"
                aria-label="Back to RailSaathi home page"
                className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-[#FAF6EE] transition hover:bg-white/20"
              >
                <span aria-hidden="true">←</span>
                <span>{isHindi ? "होम" : "Home"}</span>
              </Link>

              <div className="flex items-center gap-2">
                <div
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0B2418] ring-1 ring-[#F59E0B]/50 sm:h-9 sm:w-9"
                >
                  <svg
                    viewBox="0 0 40 40"
                    className="h-5 w-5 sm:h-6 sm:w-6"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <rect
                      x="9"
                      y="6"
                      width="22"
                      height="21"
                      rx="5"
                      stroke="#FAF6EE"
                      strokeWidth="2.4"
                    />
                    <rect
                      x="13"
                      y="10"
                      width="14"
                      height="7"
                      rx="2"
                      fill="#F59E0B"
                    />
                    <circle cx="14.5" cy="21.5" r="1.7" fill="#FAF6EE" />
                    <circle cx="25.5" cy="21.5" r="1.7" fill="#FAF6EE" />
                    <path
                      d="M14 28L10 34M26 28L30 34M12 31.5H28"
                      stroke="#F59E0B"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <div>
                  <h1 className="text-sm font-bold leading-tight text-white sm:text-base">
                    RailSaathi
                  </h1>
                  <p className="text-[11px] text-[#D9E5DD]">
                    {isHindi
                      ? "रेल टिकट साथी • Phase 1.1 प्रोटोटाइप"
                      : "Ticket Companion • Phase 1.1 Prototype"}
                  </p>
                </div>
              </div>
            </div>

            {chatState.step !== "awaiting_language" ? (
              <button
                type="button"
                onClick={() => setShowDemoPnrDrawer((v) => !v)}
                aria-expanded={showDemoPnrDrawer}
                className="cursor-pointer rounded-lg border border-[#F59E0B]/50 bg-[#0B2418] px-2.5 py-1.5 text-[11px] font-bold text-[#FCD34D] transition hover:bg-[#1C4D35]"
              >
                {isHindi ? "17 डेमो PNR" : "Demo PNRs (17)"}
              </button>
            ) : null}
          </div>

          {/* Working Utility Navigation Toolbar */}
          <div
            role="toolbar"
            aria-label="Conversation actions"
            className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-white/15 pt-2.5"
          >
            <button
              type="button"
              onClick={() =>
                handleActionClick("help", isHindi ? "सहायता" : "Help")
              }
              className="cursor-pointer rounded-lg bg-white/12 px-2.5 py-1.5 text-xs font-semibold text-[#FAF6EE] transition hover:bg-white/22"
            >
              {isHindi ? "सहायता" : "Help"}
            </button>
            <button
              type="button"
              onClick={() =>
                handleActionClick(
                  "change_language",
                  isHindi ? "भाषा बदलें" : "Change Language"
                )
              }
              className="cursor-pointer rounded-lg bg-white/12 px-2.5 py-1.5 text-xs font-semibold text-[#FAF6EE] transition hover:bg-white/22"
            >
              {isHindi ? "भाषा बदलें" : "Language"}
            </button>
            {chatState.step !== "awaiting_language" ? (
              <button
                type="button"
                onClick={() =>
                  handleActionClick(
                    "main_menu",
                    isHindi ? "मुख्य मेनू / नया PNR" : "Main Menu / Enter PNR"
                  )
                }
                className="cursor-pointer rounded-lg bg-white/12 px-2.5 py-1.5 text-xs font-semibold text-[#FAF6EE] transition hover:bg-white/22"
              >
                {isHindi ? "मुख्य मेनू" : "Main Menu"}
              </button>
            ) : null}
            {chatState.activePnr ? (
              <button
                type="button"
                onClick={() =>
                  handleActionClick(
                    "view_ticket",
                    isHindi ? "मेरा टिकट देखें" : "View Current Ticket"
                  )
                }
                className="cursor-pointer rounded-lg bg-white/12 px-2.5 py-1.5 text-xs font-semibold text-[#FAF6EE] transition hover:bg-white/22"
              >
                {isHindi ? "टिकट देखें" : "View Ticket"}
              </button>
            ) : null}
            <button
              type="button"
              onClick={() =>
                handleActionClick(
                  "restart",
                  isHindi ? "फिर से शुरू करें" : "Restart"
                )
              }
              className="cursor-pointer rounded-lg bg-[#D97706] px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#B45309]"
            >
              {isHindi ? "नया चैट" : "Restart"}
            </button>
          </div>
        </header>

        {/* Persistent Demo Mode Banner */}
        <div
          role="status"
          className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#D97706]/30 bg-[#FEF3C7] px-3 py-1.5 text-xs font-semibold text-[#78350F] sm:px-4"
        >
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[#D97706]"
            />
            <span>Demo Mode — Simulated Railway Data</span>
          </span>
          <span className="text-[11px] font-medium text-[#92400E]">
            {isHindi
              ? "डेमो PNR: 0000000001–0000000017 • आधिकारिक IRCTC नहीं"
              : "Demo PNRs: 0000000001–0000000017 • Not official IRCTC"}
          </span>
        </div>

        {/* Collapsible 12 Demo PNR Picker */}
        {showDemoPnrDrawer && chatState.step !== "awaiting_language" ? (
          <div className="shrink-0 border-b border-[#123524]/15 bg-white px-3 py-2.5 sm:px-4">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-xs font-bold text-[#123524]">
                {isHindi
                  ? "परीक्षण के लिए कोई भी डेमो PNR चुनें:"
                  : "Tap any demo PNR scenario to inspect:"}
              </span>
              <button
                type="button"
                onClick={() => setShowDemoPnrDrawer(false)}
                className="cursor-pointer text-xs font-semibold text-[#4B5D52] hover:text-[#123524]"
              >
                {isHindi ? "बंद करें ✕" : "Close ✕"}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DEMO_PNR_CATALOG.map((item) => (
                <button
                  key={item.pnr}
                  type="button"
                  onClick={() => handleSendMessage(item.pnr, item.pnr)}
                  className="cursor-pointer rounded-lg border border-[#123524]/20 bg-[#FAF6EE] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#123524] transition hover:border-[#123524] hover:bg-[#FEF3C7]"
                >
                  {item.pnr}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {/* Scrollable Conversation Area */}
        <main
          aria-label="Conversation history"
          className="flex-1 space-y-3.5 overflow-y-auto overflow-x-hidden bg-[#F2EAD9]/70 px-3 py-4 sm:px-5"
        >
          {messages.map((message) => {
            const isUser = message.sender === "user";
            return (
              <div
                key={message.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`min-w-0 max-w-[94%] rounded-2xl px-3.5 py-3 shadow-xs sm:max-w-[85%] sm:px-4 ${
                    isUser
                      ? "rounded-tr-sm bg-[#123524] text-white"
                      : "rounded-tl-sm border border-[#123524]/12 bg-white text-[#17231C]"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-3">
                    <span
                      className={`text-[11px] font-bold ${
                        isUser ? "text-[#FCD34D]" : "text-[#123524]"
                      }`}
                    >
                      {isUser ? (isHindi ? "आप" : "You") : "RailSaathi"}
                    </span>
                    <time
                      className={`text-[10px] ${
                        isUser ? "text-[#D9E5DD]" : "text-[#4B5D52]"
                      }`}
                    >
                      {message.timestamp}
                    </time>
                  </div>

                  {message.card && !isUser ? (
                    <ChatCardRenderer
                      card={message.card}
                      language={activeLang ?? "en"}
                      onSubmitPreferences={handleSubmitPreferences}
                      onSelectReminderMinutes={handleSelectReminderMinutes}
                      onQuickAction={handleSendMessage}
                    />
                  ) : isUser ? (
                    <p className="break-words whitespace-pre-line text-sm leading-relaxed">
                      {message.text}
                    </p>
                  ) : (
                    <FormattedText text={message.text} />
                  )}
                </div>
              </div>
            );
          })}

          {isLoading ? (
            <div className="flex justify-start">
              <div
                role="status"
                aria-live="polite"
                className="rounded-2xl rounded-tl-sm border border-[#123524]/15 bg-white px-4 py-2.5 text-xs font-semibold text-[#123524] shadow-xs"
              >
                {isHindi
                  ? "PNR विवरण जांचा जा रहा है..."
                  : "Checking PNR details..."}
              </div>
            </div>
          ) : null}

          <div ref={messagesEndRef} />
        </main>

        {/* Quick-Reply Buttons + Input Composer */}
        <footer className="shrink-0 border-t border-[#123524]/12 bg-white px-3 py-2.5 sm:px-4 sm:py-3">
          {quickReplies.length > 0 ? (
            <div
              aria-label="Quick replies"
              className="mb-2.5 flex flex-wrap gap-1.5 sm:gap-2"
            >
              {quickReplies.map((option) =>
                option.externalUrl ? (
                  <a
                    key={`${option.label}-${option.value}`}
                    href={option.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[34px] items-center rounded-full border border-[#123524] bg-white px-3 py-1.5 text-xs font-bold text-[#123524] transition hover:bg-[#FAF6EE]"
                  >
                    {option.label} ↗
                  </a>
                ) : (
                  <button
                    key={`${option.label}-${option.value}`}
                    type="button"
                    disabled={isLoading}
                    onClick={() => handleSendMessage(option.value, option.label)}
                    className={`min-h-[34px] cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold transition disabled:opacity-50 ${
                      option.prominent
                        ? "border-[#B45309] bg-[#D97706] text-white shadow-xs hover:bg-[#B45309]"
                        : "border-[#123524]/25 bg-[#FAF6EE] text-[#123524] hover:border-[#123524] hover:bg-[#FEF3C7]"
                    }`}
                  >
                    {option.label}
                  </button>
                )
              )}
            </div>
          ) : null}

          <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
            <label htmlFor="chat-message-input" className="sr-only">
              Message RailSaathi
            </label>
            <input
              id="chat-message-input"
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              placeholder={inputPlaceholder}
              autoComplete="off"
              className="min-w-0 flex-1 rounded-xl border border-[#123524]/25 bg-[#FAF6EE] px-3.5 py-2.5 text-sm text-[#17231C] placeholder:text-[#4B5D52] focus:border-[#123524] focus:outline-none focus:ring-2 focus:ring-[#123524]/20"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              aria-label="Send message"
              className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#123524] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#1C4D35] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isHindi ? "भेजें" : "Send"}
            </button>
          </form>
        </footer>
      </div>
    </div>
  );
}
