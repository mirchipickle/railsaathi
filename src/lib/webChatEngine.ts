/**
 * Deterministic, rule-based conversation engine for RailSaathi V2.
 *
 * Supports:
 * - Bilingual English / हिंदी
 * - Demo Mode (simulated scenarios) & Real Journey Mode (user-verified data)
 * - 5-step decision journey: Status -> Constraints -> Alternatives -> Compare -> Verify
 * - Max 3 primary action buttons per turn
 */

import {
  createDefaultConstraints,
  type TravelConstraints,
} from "./decisionEngine";
import {
  getDemoAlternatives,
  getDemoTicket,
  type AlternativeTrain,
  type DataMode,
  type TicketInfo,
} from "./railwayData";

export type ChatLanguage = "en" | "hi";

export type ChatStep = "awaiting_language" | "awaiting_pnr" | "ticket_shown";

export type JourneyStep =
  | "status"
  | "constraints"
  | "alternatives"
  | "compare"
  | "verify";

export type ChatActionType = "help" | "change_language" | "restart";

export interface QuickReplyOption {
  label: string;
  value: string;
  recommended?: boolean;
}

export const OFFICIAL_IRCTC_URL = "https://www.irctc.co.in/nget/train-search";
export const OFFICIAL_IRCTC_CHARTS_URL = "https://www.irctc.co.in/online-charts/";

export interface AlternativePreferences {
  nearbyStations: boolean;
  travelDate: boolean;
  travelClass: boolean;
  connectingTrains: boolean;
}

export type ChatResponseCard = Record<string, unknown>;
export type KnowMoreSection = string;

export interface ChatState {
  step: ChatStep;
  previousStep?: ChatStep | null;
  language: ChatLanguage | null;
  activePnr: string | null;
  mode: DataMode;
  journeyStep: JourneyStep;
  ticket: TicketInfo | null;
  constraints: TravelConstraints;
  alternatives: AlternativeTrain[];
  alternativePrefs?: AlternativePreferences;
  reminderMinutes?: number | null;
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
  { label: "English (1)", value: "1", recommended: true },
  { label: "हिंदी (2)", value: "2" },
];

const DEMO_PNR_QUICK_REPLIES: Record<ChatLanguage, QuickReplyOption[]> = {
  en: [
    { label: "Try Demo PNR (0000000001)", value: DEMO_PNR, recommended: true },
    { label: "Switch to Real Mode", value: "real mode" },
  ],
  hi: [
    { label: "डेमो PNR आज़माएं (0000000001)", value: DEMO_PNR, recommended: true },
    { label: "रियल मोड चुनें", value: "real mode" },
  ],
};

const POST_TICKET_QUICK_REPLIES: Record<ChatLanguage, QuickReplyOption[]> = {
  en: [
    { label: "Set Travel Constraints", value: "constraints", recommended: true },
    { label: "Compare Alternatives", value: "compare" },
    { label: "Help", value: "help" },
  ],
  hi: [
    { label: "यात्रा शर्तें चुनें", value: "constraints", recommended: true },
    { label: "विकल्पों की तुलना करें", value: "compare" },
    { label: "सहायता (Help)", value: "help" },
  ],
};

/**
 * Validates that a PNR is a 10-digit string without converting it to a number,
 * preserving leading zeros such as "0000000001".
 */
export function isValidPnrFormat(input: string): boolean {
  return /^\d{10}$/.test(input.trim());
}

export function createDefaultAlternativePreferences() {
  return {
    nearbyStations: true,
    travelDate: false,
    travelClass: false,
    connectingTrains: false,
  };
}

export function createInitialChatState(mode: DataMode = "demo"): ChatState {
  return {
    step: "awaiting_language",
    language: null,
    activePnr: null,
    mode,
    journeyStep: "status",
    ticket: null,
    constraints: createDefaultConstraints(),
    alternatives: mode === "demo" ? getDemoAlternatives() : [],
  };
}

export function hydrateChatStateFromSession(
  saved: {
    language: ChatLanguage | null;
    mode: DataMode;
    journeyStep: JourneyStep;
    constraints: TravelConstraints;
  } | null
): ChatState {
  if (!saved || !saved.language) {
    return createInitialChatState("demo");
  }

  const isReal = saved.mode === "real_verified";
  return {
    step: isReal ? "ticket_shown" : "awaiting_pnr",
    language: saved.language,
    activePnr: null,
    mode: saved.mode,
    journeyStep: saved.journeyStep,
    ticket: null,
    constraints: saved.constraints,
    alternatives: isReal ? [] : getDemoAlternatives(),
  };
}

function getAskPnrMessage(language: ChatLanguage): string {
  if (language === "hi") {
    return `बहुत बढ़िया! मैंने हिंदी भाषा चुन ली है।

• डेमो मोड में 10-अंकों का PNR दर्ज करें: ${DEMO_PNR} (WL 14), 0000000002 (RAC 8), या 0000000003 (CNF)।
• या अपनी वास्तविक टिकट की जानकारी दर्ज करने के लिए "रियल मोड" चुनें।
• गोपनीयता: कोई भी वास्तविक PNR सेव या भेजा नहीं जाता।`;
  }

  return `Great! You have selected English.

• In Demo Mode, enter a 10-digit PNR: ${DEMO_PNR} (WL 14), 0000000002 (RAC 8), or 0000000003 (CNF).
• Or switch to Real Journey Mode to enter your verified ticket details from IRCTC.
• Privacy: Real PNR numbers are never stored or transmitted.`;
}

function formatTicketExplanation(
  ticket: TicketInfo,
  language: ChatLanguage
): string {
  const isDemo = ticket.provenance.mode === "demo";
  if (language === "hi") {
    return `📋 टिकट स्थिति (${isDemo ? "Demo Mode — Simulated Data" : "Real Journey Mode — User Verified"})

• PNR: ${ticket.pnrDisplay}
• ट्रेन: ${ticket.trainNumber} ${ticket.trainName}
• मार्ग: ${ticket.origin} → ${ticket.destination} (${ticket.travelClass})
• वर्तमान स्थिति: ${ticket.currentStatus}
• स्रोत: ${ticket.provenance.source} (${ticket.provenance.verificationStatus})

अगला कदम: अपनी यात्रा शर्तें (बजट, यात्री संख्या, समय-सीमा) चुनें ताकि हम उपयुक्त विकल्पों की तुलना कर सकें।`;
  }

  return `📋 Ticket Status (${isDemo ? "Demo Mode — Simulated Data" : "Real Journey Mode — User Verified"})

• PNR: ${ticket.pnrDisplay}
• Train: ${ticket.trainNumber} ${ticket.trainName}
• Route: ${ticket.origin} → ${ticket.destination} (${ticket.travelClass})
• Current Status: ${ticket.currentStatus}
• Source: ${ticket.provenance.source} (${ticket.provenance.verificationStatus})

Next step: Set your travel constraints (passengers, budget, arrival deadline) to compare viable alternatives.`;
}

function getUnknownPnrMessage(language: ChatLanguage): string {
  if (language === "hi") {
    return `यह 10-अंकों का PNR हमारे डेमो डेटा में नहीं है।

• डेमो मोड में केवल ${DEMO_PNR}, 0000000002, या 0000000003 समर्थित हैं।
• वास्तविक टिकट के लिए "रियल मोड" का उपयोग करें।`;
  }

  return `That 10-digit PNR is not in our demonstration dataset.

• In Demo Mode, only ${DEMO_PNR}, 0000000002, or 0000000003 are supported.
• For a real ticket, switch to Real Journey Mode. No real PNR is stored.`;
}

function getInvalidPnrFormatMessage(language: ChatLanguage): string {
  if (language === "hi") {
    return `कृपया एक मान्य 10-अंकों का PNR नंबर दर्ज करें (शुरुआती शून्य सहित, जैसे ${DEMO_PNR})।`;
  }

  return `Please enter a valid 10-digit PNR number using digits only (leading zeros are preserved, e.g., ${DEMO_PNR}).`;
}

function getHelpMessage(language: ChatLanguage | null): string {
  if (language === "en") {
    return `RailSaathi Help (5-Step Decision Journey)

1. Status: Check Demo PNR (${DEMO_PNR}) or enter Real Journey details.
2. Constraints: Set passengers, budget, arrival deadline, and flexibility.
3. Alternatives & Compare: Review verified/simulated options side-by-side.
4. Verify: Confirm availability and book on IRCTC / NTES.

Note: RailSaathi never guarantees ticket confirmation.`;
  }

  if (language === "hi") {
    return `रेलसाथी सहायता (5-चरणीय निर्णय यात्रा)

1. स्थिति: डेमो PNR (${DEMO_PNR}) देखें या रियल जर्नी विवरण दर्ज करें।
2. शर्तें: यात्री संख्या, बजट, समय-सीमा और लचीलापन चुनें।
3. विकल्प और तुलना: उपलब्ध विकल्पों की तुलना करें।
4. सत्यापन: IRCTC / NTES पर जांचें और बुक करें।`;
  }

  return `RailSaathi Help | रेलसाथी सहायता

• Send 1 or tap English for English
• Send 2 or tap हिंदी for हिंदी
• Enter demo PNR ${DEMO_PNR} to begin.`;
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

export function runChatAction(
  state: ChatState,
  action: ChatActionType
): ChatTurnResult {
  if (action === "restart") {
    return {
      nextState: createInitialChatState(),
      replyText: BILINGUAL_WELCOME_MESSAGE,
      quickReplies: LANGUAGE_PROMPT_QUICK_REPLIES.slice(0, 3),
      resetHistory: true,
    };
  }

  if (action === "change_language") {
    return {
      nextState: {
        ...state,
        step: "awaiting_language",
        language: null,
      },
      replyText: getChangeLanguagePrompt(),
      quickReplies: LANGUAGE_PROMPT_QUICK_REPLIES.slice(0, 3),
    };
  }

  const lang = state.language ?? "en";
  const quickReplies =
    state.step === "awaiting_language"
      ? LANGUAGE_PROMPT_QUICK_REPLIES
      : state.step === "awaiting_pnr"
        ? DEMO_PNR_QUICK_REPLIES[lang]
        : POST_TICKET_QUICK_REPLIES[lang];

  return {
    nextState: state,
    replyText: getHelpMessage(state.language),
    quickReplies: quickReplies.slice(0, 3),
  };
}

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
    trimmed === "मदद"
  ) {
    return runChatAction(state, "help");
  }

  if (state.step === "awaiting_language") {
    const selectedLang = parseLanguageChoice(normalized);
    if (!selectedLang) {
      return {
        nextState: state,
        replyText: getLanguageSelectionFallback(),
        quickReplies: LANGUAGE_PROMPT_QUICK_REPLIES.slice(0, 3),
      };
    }

    return {
      nextState: {
        ...state,
        step: "awaiting_pnr",
        language: selectedLang,
        journeyStep: "status",
      },
      replyText: getAskPnrMessage(selectedLang),
      quickReplies: DEMO_PNR_QUICK_REPLIES[selectedLang].slice(0, 3),
    };
  }

  const activeLang: ChatLanguage = state.language ?? "en";

  if (normalized === "real mode" || trimmed === "रियल मोड") {
    return {
      nextState: {
        ...state,
        mode: "real_verified",
        step: "ticket_shown",
        journeyStep: "status",
        ticket: null,
        alternatives: [],
      },
      replyText:
        activeLang === "hi"
          ? "रियल जर्नी मोड सक्रिय है। कृपया नीचे दिए गए फॉर्म में IRCTC/NTES से प्राप्त अपनी वास्तविक टिकट और विकल्प विवरण दर्ज करें।"
          : "Real Journey Mode is active. Please use the structured panel below to enter your verified ticket details and alternatives from IRCTC/NTES.",
      quickReplies: POST_TICKET_QUICK_REPLIES[activeLang].slice(0, 3),
    };
  }

  if (normalized === "constraints" || trimmed === "शर्तें") {
    return {
      nextState: {
        ...state,
        journeyStep: "constraints",
      },
      replyText:
        activeLang === "hi"
          ? "कृपया नीचे अपनी यात्रा शर्तें (यात्री संख्या, अधिकतम बजट, आगमन समय-सीमा और लचीलापन) अपडेट करें।"
          : "Please update your travel constraints (passengers, max budget, arrival deadline, and flexibility) in the panel below.",
      quickReplies: POST_TICKET_QUICK_REPLIES[activeLang].slice(0, 3),
    };
  }

  if (normalized === "compare" || trimmed === "तुलना") {
    const isReal = state.mode === "real_verified";
    return {
      nextState: {
        ...state,
        journeyStep: "compare",
      },
      replyText: isReal
        ? activeLang === "hi"
          ? "रियल जर्नी मोड में, नीचे पैनल में उपलब्ध ट्रेन समय-सारणी दिखाई गई है (लाइव सीट और किराया असत्यापित हैं)। लाइव उपलब्धता और किराए की तुलना के लिए IRCTC Official या NTES का उपयोग करें।"
          : "In Real Journey Mode, matching train schedules are shown in the panel below (live seats & fares are Unverified). Use IRCTC Official or NTES to compare live availability and fares."
        : activeLang === "hi"
          ? "नीचे आपकी शर्तों के आधार पर उपलब्ध विकल्पों की तुलना दिखाई गई है।"
          : "Below is the side-by-side comparison of alternatives evaluated against your constraints.",
      quickReplies: POST_TICKET_QUICK_REPLIES[activeLang].slice(0, 3),
    };
  }

  if (isValidPnrFormat(trimmed)) {
    const demoTicket = getDemoTicket(trimmed);
    if (demoTicket) {
      return {
        nextState: {
          ...state,
          mode: "demo",
          step: "ticket_shown",
          journeyStep: "status",
          activePnr: trimmed,
          ticket: demoTicket,
          constraints: createDefaultConstraints(
            demoTicket.origin,
            demoTicket.destination,
            demoTicket.travelDate,
            demoTicket.passengers
          ),
          alternatives: getDemoAlternatives(),
        },
        replyText: formatTicketExplanation(demoTicket, activeLang),
        quickReplies: POST_TICKET_QUICK_REPLIES[activeLang].slice(0, 3),
      };
    }

    return {
      nextState: state,
      replyText: getUnknownPnrMessage(activeLang),
      quickReplies: DEMO_PNR_QUICK_REPLIES[activeLang].slice(0, 3),
    };
  }

  const looksLikePnrAttempt =
    /^\d+$/.test(trimmed) || /^[a-zA-Z0-9]{8,12}$/.test(trimmed);

  if (state.step === "awaiting_pnr" || looksLikePnrAttempt) {
    return {
      nextState: state,
      replyText: getInvalidPnrFormatMessage(activeLang),
      quickReplies:
        state.step === "awaiting_pnr"
          ? DEMO_PNR_QUICK_REPLIES[activeLang].slice(0, 3)
          : POST_TICKET_QUICK_REPLIES[activeLang].slice(0, 3),
    };
  }

  return {
    nextState: state,
    replyText: getHelpMessage(activeLang),
    quickReplies: POST_TICKET_QUICK_REPLIES[activeLang].slice(0, 3),
  };
}
