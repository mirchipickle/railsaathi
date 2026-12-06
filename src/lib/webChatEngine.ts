/**
 * Deterministic, rule-based conversation engine for the RailSaathi Phase 1
 * standalone web prototype.
 *
 * Kept completely separate from React UI, Twilio, Supabase, and external APIs
 * so persistence or future channels can be plugged in cleanly later.
 */

export type ChatLanguage = "en" | "hi";

export type ChatStep = "awaiting_language" | "awaiting_pnr" | "ticket_shown";

export type ChatActionType = "help" | "change_language" | "restart";

export interface QuickReplyOption {
  label: string;
  value: string;
}

export interface ChatState {
  step: ChatStep;
  language: ChatLanguage | null;
  activePnr: string | null;
}

export interface ChatTurnResult {
  nextState: ChatState;
  replyText: string;
  quickReplies: QuickReplyOption[];
  resetHistory?: boolean;
}

export const DEMO_PNR = "0000000001";

export const BILINGUAL_WELCOME_MESSAGE = `Namaste! 🙏 Welcome to RailSaathi 🚆
Less uncertainty. Better travel decisions.

नमस्ते! रेलसाथी में आपका स्वागत है।
यह एक शैक्षणिक वेब प्रोटोटाइप है (Demo Mode — Simulated Railway Data)।

Please choose your preferred language to continue:
कृपया आगे बढ़ने के लिए अपनी भाषा चुनें:`;

export const LANGUAGE_PROMPT_QUICK_REPLIES: QuickReplyOption[] = [
  { label: "English (1)", value: "1" },
  { label: "हिंदी (2)", value: "2" },
];

const DEMO_PNR_QUICK_REPLIES: Record<ChatLanguage, QuickReplyOption[]> = {
  en: [{ label: "Try Demo PNR (0000000001)", value: DEMO_PNR }],
  hi: [{ label: "डेमो PNR आज़माएं (0000000001)", value: DEMO_PNR }],
};

const POST_TICKET_QUICK_REPLIES: Record<ChatLanguage, QuickReplyOption[]> = {
  en: [
    { label: "Help", value: "help" },
    { label: "Change Language", value: "change language" },
    { label: "Restart Conversation", value: "restart" },
  ],
  hi: [
    { label: "सहायता (Help)", value: "help" },
    { label: "भाषा बदलें", value: "change language" },
    { label: "फिर से शुरू करें", value: "restart" },
  ],
};

/**
 * Validates that a PNR is a 10-digit string without converting it to a number,
 * preserving leading zeros such as "0000000001".
 */
export function isValidPnrFormat(input: string): boolean {
  return /^\d{10}$/.test(input.trim());
}

export function createInitialChatState(): ChatState {
  return {
    step: "awaiting_language",
    language: null,
    activePnr: null,
  };
}

function getAskPnrMessage(language: ChatLanguage): string {
  if (language === "hi") {
    return `बहुत बढ़िया! मैंने हिंदी भाषा चुन ली है।

कृपया अपना 10-अंकों का PNR नंबर दर्ज करें (उदाहरण के लिए डेमो PNR: ${DEMO_PNR})।

नोट: यह Phase 1 डेमो है — केवल डेमो PNR ${DEMO_PNR} ही समर्थित है और कोई वास्तविक PNR डेटा सेव या भेजा नहीं जाता।`;
  }

  return `Great! You have selected English.

Please enter a 10-digit PNR number to inspect its status (for example, enter demo PNR: ${DEMO_PNR}).

Note: In Phase 1 Demo Mode, only demonstration PNR ${DEMO_PNR} is supported. Real PNR numbers are neither stored nor transmitted.`;
}

function getDemoTicketExplanation(language: ChatLanguage): string {
  if (language === "hi") {
    return `📋 डेमो टिकट विवरण (Simulated Data — वास्तविक IRCTC टिकट नहीं)

• PNR: ${DEMO_PNR} (डेमो)
• ट्रेन: 12952 मुंबई राजधानी एक्सप्रेस (डेमो)
• मार्ग: नई दिल्ली (NDLS) → मुंबई सेंट्रल (MMCT)
• श्रेणी: 3A (AC 3 Tier)
• वर्तमान स्थिति: WL 14 (वेटिंग लिस्ट — डेमो)

इसका क्या अर्थ है?
WL 14 का मतलब है कि आपकी टिकट अभी कन्फर्म नहीं हुई है और आपसे पहले इस श्रेणी में 14 यात्री प्रतीक्षा सूची में हैं। जब अन्य यात्री टिकट रद्द करते हैं, तभी स्थिति पहले RAC और फिर कन्फर्म (CNF) की ओर बढ़ती है। अंतिम सीट आवंटन चार्ट तैयार होने पर तय होता है।

⚠️ कृपया ध्यान दें: यह केवल शैक्षणिक डेमो डेटा है। वास्तविक समय की PNR ट्रैकिंग या बैकग्राउंड अलर्ट अभी उपलब्ध नहीं हैं।`;
  }

  return `📋 Demonstration Ticket Status (Simulated Data — Not Real IRCTC)

• PNR: ${DEMO_PNR} (Demo)
• Train: 12952 Mumbai Rajdhani Express (Demo)
• Route: New Delhi (NDLS) → Mumbai Central (MMCT)
• Class: 3A (AC 3 Tier)
• Current Status: WL 14 (Waitlisted — Simulated)

What does WL 14 mean?
"WL 14" means your ticket is currently Waitlisted with 14 passengers ahead of you in this simulated queue. You do not have a confirmed berth yet. As other passengers cancel, a Waitlisted ticket may move into RAC (Reservation Against Cancellation) or Confirmed (CNF), with final allotment decided at chart preparation.

⚠️ Note: This is simulated railway data for demonstration only. Live PNR tracking and background notifications are not available in Phase 1.`;
}

function getUnknownPnrMessage(language: ChatLanguage): string {
  if (language === "hi") {
    return `यह 10-अंकों का PNR हमारे डेमो डेटा में नहीं है।

Phase 1 में केवल डेमो PNR ${DEMO_PNR} ही समर्थित है। गोपनीयता के लिए आपका कोई भी वास्तविक PNR सेव या कहीं भेजा नहीं गया है।

कृपया परीक्षण के लिए ${DEMO_PNR} दर्ज करें।`;
  }

  return `That 10-digit PNR is not recognized in our demonstration dataset.

In Phase 1, only demonstration PNR ${DEMO_PNR} is currently supported. For your privacy, no real PNR numbers are stored or transmitted.

Please enter ${DEMO_PNR} to view the sample waitlisted ticket.`;
}

function getInvalidPnrFormatMessage(language: ChatLanguage): string {
  if (language === "hi") {
    return `कृपया एक मान्य 10-अंकों का PNR नंबर दर्ज करें (शुरुआती शून्य सहित, जैसे ${DEMO_PNR})।

अक्षरों या 10 से कम/अधिक अंकों वाला नंबर मान्य PNR नहीं है।`;
  }

  return `Please enter a valid 10-digit PNR number using digits only (leading zeros are preserved, for example: ${DEMO_PNR}).

Numbers shorter or longer than 10 digits, or containing letters, cannot be checked as a PNR.`;
}

function getHelpMessage(language: ChatLanguage | null): string {
  if (language === "en") {
    return `RailSaathi Help (Phase 1 Web Prototype)

How to use this demo chat:
1. Choose English (1) or हिंदी (2).
2. Enter the 10-digit demonstration PNR: ${DEMO_PNR}.
3. Read the simulated WL 14 status explanation.

Available actions:
• Help — Show these instructions
• Change Language — Switch between English and हिंदी
• Restart Conversation — Start a fresh session

Reminder: Demo Mode uses simulated railway data only.`;
  }

  if (language === "hi") {
    return `रेलसाथी सहायता (Phase 1 वेब प्रोटोटाइप)

इस डेमो चैट का उपयोग कैसे करें:
1. English (1) या हिंदी (2) चुनें।
2. 10-अंकों का डेमो PNR दर्ज करें: ${DEMO_PNR}।
3. वेटिंग लिस्ट (WL 14) स्थिति की सरल व्याख्या देखें।

उपलब्ध विकल्प:
• Help / सहायता — निर्देश देखें
• Change Language / भाषा बदलें — English या हिंदी चुनें
• Restart Conversation / फिर से शुरू करें — नई चैट शुरू करें

ध्यान दें: Demo Mode केवल डेमो रेलवे डेटा का उपयोग करता है।`;
  }

  return `RailSaathi Help | रेलसाथी सहायता

• Send 1 or tap English for English
• Send 2 or tap हिंदी for हिंदी
• Then enter demo PNR ${DEMO_PNR} to see a simulated waitlisted ticket explanation.
• You can also use Help, Change Language, or Restart Conversation anytime.`;
}

function getLanguageSelectionFallback(): string {
  return `Please select a language to begin: tap English or हिंदी, or type 1 or 2.

कृपया शुरू करने के लिए भाषा चुनें: English या हिंदी पर टैप करें, या 1 या 2 लिखें।`;
}

function getChangeLanguagePrompt(): string {
  return `Please choose your preferred language:
कृपया अपनी पसंदीदा भाषा चुनें:`;
}

function parseLanguageChoice(normalized: string): ChatLanguage | null {
  if (normalized === "1" || normalized === "english" || normalized === "en") {
    return "en";
  }

  if (
    normalized === "2" ||
    normalized === "hindi" ||
    normalized === "hi" ||
    normalized === "हिंदी"
  ) {
    return "hi";
  }

  return null;
}

/**
 * Handles explicit UI action buttons (Help, Change Language, Restart Conversation).
 */
export function runChatAction(
  state: ChatState,
  action: ChatActionType
): ChatTurnResult {
  if (action === "restart") {
    return {
      nextState: createInitialChatState(),
      replyText: BILINGUAL_WELCOME_MESSAGE,
      quickReplies: LANGUAGE_PROMPT_QUICK_REPLIES,
      resetHistory: true,
    };
  }

  if (action === "change_language") {
    return {
      nextState: {
        step: "awaiting_language",
        language: null,
        activePnr: null,
      },
      replyText: getChangeLanguagePrompt(),
      quickReplies: LANGUAGE_PROMPT_QUICK_REPLIES,
    };
  }

  // Help keeps current step and language intact.
  const quickReplies =
    state.step === "awaiting_language"
      ? LANGUAGE_PROMPT_QUICK_REPLIES
      : state.step === "awaiting_pnr"
        ? DEMO_PNR_QUICK_REPLIES[state.language ?? "en"]
        : POST_TICKET_QUICK_REPLIES[state.language ?? "en"];

  return {
    nextState: state,
    replyText: getHelpMessage(state.language),
    quickReplies,
  };
}

/**
 * Processes a user text message or quick-reply value deterministically.
 */
export function processChatInput(
  state: ChatState,
  rawInput: string
): ChatTurnResult {
  const trimmed = rawInput.trim();
  const normalized = trimmed.toLowerCase().replace(/[.!?]+$/, "");

  if (
    normalized === "restart" ||
    normalized === "start" ||
    normalized === "reset" ||
    trimmed === "फिर से शुरू करें"
  ) {
    return runChatAction(state, "restart");
  }

  if (
    normalized === "change language" ||
    normalized === "language" ||
    trimmed === "भाषा" ||
    trimmed === "भाषा बदलें"
  ) {
    return runChatAction(state, "change_language");
  }

  if (
    normalized === "help" ||
    normalized === "?" ||
    trimmed === "सहायता" ||
    trimmed === "सहायता (Help)"
  ) {
    return runChatAction(state, "help");
  }

  if (state.step === "awaiting_language") {
    const chosenLanguage = parseLanguageChoice(normalized);
    if (!chosenLanguage) {
      return {
        nextState: state,
        replyText: getLanguageSelectionFallback(),
        quickReplies: LANGUAGE_PROMPT_QUICK_REPLIES,
      };
    }

    return {
      nextState: {
        step: "awaiting_pnr",
        language: chosenLanguage,
        activePnr: null,
      },
      replyText: getAskPnrMessage(chosenLanguage),
      quickReplies: DEMO_PNR_QUICK_REPLIES[chosenLanguage],
    };
  }

  const activeLanguage: ChatLanguage = state.language ?? "en";

  // Validate PNR strictly as a string so leading zeros are never lost.
  if (!isValidPnrFormat(trimmed)) {
    return {
      nextState: state,
      replyText: getInvalidPnrFormatMessage(activeLanguage),
      quickReplies: DEMO_PNR_QUICK_REPLIES[activeLanguage],
    };
  }

  if (trimmed !== DEMO_PNR) {
    return {
      nextState: state,
      replyText: getUnknownPnrMessage(activeLanguage),
      quickReplies: DEMO_PNR_QUICK_REPLIES[activeLanguage],
    };
  }

  return {
    nextState: {
      step: "ticket_shown",
      language: activeLanguage,
      activePnr: DEMO_PNR,
    },
    replyText: getDemoTicketExplanation(activeLanguage),
    quickReplies: POST_TICKET_QUICK_REPLIES[activeLanguage],
  };
}
