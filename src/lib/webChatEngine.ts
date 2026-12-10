/**
 * Deterministic, rule-based conversation engine for RailSaathi Phase 1.1.
 *
 * Kept separate from React UI, Twilio, and persistence so it can be unit-tested
 * directly and wired to Supabase in Phase 2 without rewriting conversation flows.
 */

import {
  DEMO_PNR_CATALOG,
  formatIstTimestamp,
  mockRailwayRepository,
  type AlternativeCategory,
  type AlternativeJourneyOption,
  type MockBookingRecord,
  type MockReservationChart,
  type MockTrainTrackingPreview,
  type TicketColorTone,
} from "@/lib/mockRailwayData";

export type ChatLanguage = "en" | "hi";

export type ChatStep =
  | "awaiting_language"
  | "main_menu"
  | "awaiting_pnr"
  | "ticket_shown"
  | "alternatives_prefs"
  | "alternatives_results"
  | "arrival_reminder"
  | "subview";

export type ChatActionType =
  | "help"
  | "change_language"
  | "restart"
  | "main_menu"
  | "enter_pnr"
  | "view_ticket"
  | "back_to_options"
  | "back";

export interface QuickReplyOption {
  label: string;
  value: string;
  prominent?: boolean;
  externalUrl?: string;
}

export interface AlternativePreferences {
  travelDate: boolean;
  travelClass: boolean;
  nearbyBoarding: boolean;
  nearbyDestination: boolean;
  connectingTrains: boolean;
  budget: boolean;
  maxDuration: boolean;
  maxBudgetInr?: number;
  maxDurationHours?: number;
}

export interface ChatState {
  step: ChatStep;
  language: ChatLanguage | null;
  activePnr: string | null;
  previousStep?: ChatStep | null;
  alternativePrefs: AlternativePreferences;
  reminderMinutes: 15 | 30 | null;
}

export interface KnowMoreSection {
  title: string;
  bullets: string[];
}

export interface CardExternalLink {
  label: string;
  url: string;
}

export type ChatResponseCard =
  | {
      kind: "ticket_summary";
      booking: MockBookingRecord;
      title: string;
      meaningTitle: string;
      meaningBullets: string[];
      chartPreview?: MockReservationChart;
      knowMore?: KnowMoreSection;
      externalLink?: CardExternalLink;
    }
  | {
      kind: "status_explanation";
      title: string;
      tone: TicketColorTone | "neutral";
      badgeText: string;
      bullets: string[];
      knowMore?: KnowMoreSection;
      externalLink?: CardExternalLink;
    }
  | {
      kind: "alternatives_preferences";
      booking: MockBookingRecord;
      title: string;
      subtitle: string;
      preferences: AlternativePreferences;
    }
  | {
      kind: "alternatives_results";
      booking: MockBookingRecord;
      title: string;
      subtitle: string;
      preferences: AlternativePreferences;
      alternatives: AlternativeJourneyOption[];
    }
  | {
      kind: "confirmation_chances";
      booking: MockBookingRecord;
      title: string;
      bullets: string[];
      knowMore: KnowMoreSection;
    }
  | {
      kind: "pnr_tracking_preview";
      booking: MockBookingRecord;
      title: string;
      bullets: string[];
    }
  | {
      kind: "train_tracking_preview";
      booking: MockBookingRecord;
      tracking: MockTrainTrackingPreview;
      title: string;
    }
  | {
      kind: "arrival_reminder";
      booking: MockBookingRecord;
      selectedMinutes: 15 | 30 | null;
      title: string;
      bullets: string[];
    }
  | {
      kind: "reservation_chart";
      booking: MockBookingRecord;
      chart: MockReservationChart;
      title: string;
    }
  | {
      kind: "retrieval_error";
      pnr: string;
      errorCode: string;
      title: string;
      bullets: string[];
    };

export interface ChatTurnResult {
  nextState: ChatState;
  replyText: string;
  card?: ChatResponseCard;
  quickReplies: QuickReplyOption[];
  resetHistory?: boolean;
}

export const DEMO_PNR = "0000000001";
export const OFFICIAL_IRCTC_URL = "https://www.irctc.co.in";
export const OFFICIAL_IRCTC_CHARTS_URL =
  "https://www.irctc.co.in/online-charts/";

export const BILINGUAL_WELCOME_MESSAGE = `Welcome to RailSaathi!
Your railway travel decision assistant.
Less uncertainty. Better travel decisions.

नमस्ते! रेलसाथी में आपका स्वागत है।
यह एक शैक्षणिक प्रोटोटाइप है।

Choose your language | कृपया भाषा चुनें:`;

export const LANGUAGE_PROMPT_QUICK_REPLIES: QuickReplyOption[] = [
  { label: "English (1)", value: "1" },
  { label: "हिंदी (2)", value: "2" },
];

export function getMainMenuQuickReplies(lang: ChatLanguage): QuickReplyOption[] {
  if (lang === "hi") {
    return [
      { label: "अपनी टिकट स्थिति जांचें", value: "check ticket status", prominent: true },
      { label: "वैकल्पिक ट्रेनें खोजें", value: "find alternatives" },
      { label: "मेरे ट्रैक किए गए टिकट", value: "tracked tickets" },
      { label: "रेलवे टिकट स्थिति समझें", value: "understand railway status" },
      { label: "सहायता", value: "help" },
    ];
  }
  return [
    { label: "Check My Ticket Status", value: "check ticket status", prominent: true },
    { label: "Find Alternative Trains", value: "find alternatives" },
    { label: "My Tracked Tickets", value: "tracked tickets" },
    { label: "Understand Railway Ticket Status", value: "understand railway status" },
    { label: "Help", value: "help" },
  ];
}

export function createDefaultAlternativePreferences(): AlternativePreferences {
  return {
    travelDate: false,
    travelClass: true,
    nearbyBoarding: false,
    nearbyDestination: false,
    connectingTrains: false,
    budget: false,
    maxDuration: false,
  };
}

export function createInitialChatState(): ChatState {
  return {
    step: "awaiting_language",
    language: null,
    activePnr: null,
    previousStep: null,
    alternativePrefs: createDefaultAlternativePreferences(),
    reminderMinutes: null,
  };
}

/**
 * Validates that a PNR is a 10-digit string without converting it to a number,
 * preserving leading zeros such as "0000000001".
 */
export function isValidPnrFormat(input: string): boolean {
  return /^\d{10}$/.test(input.trim());
}

function getDemoPnrQuickReplies(): QuickReplyOption[] {
  const featured = DEMO_PNR_CATALOG.slice(0, 6);
  return featured.map((item) => ({
    label: item.pnr,
    value: item.pnr,
  }));
}

function getAllNavigationQuickReplies(
  lang: ChatLanguage,
  hasActivePnr: boolean
): QuickReplyOption[] {
  if (lang === "hi") {
    const items: QuickReplyOption[] = [];
    if (hasActivePnr) {
      items.push({ label: "टिकट विकल्पों पर वापस जाएं", value: "back to options" });
      items.push({ label: "टिकट विवरण फिर से देखें", value: "view ticket" });
    }
    items.push({ label: "दूसरा PNR दर्ज करें", value: "enter another pnr" });
    items.push({ label: "मुख्य मेनू", value: "main menu" });
    return items;
  }

  const items: QuickReplyOption[] = [];
  if (hasActivePnr) {
    items.push({ label: "Back to Ticket Options", value: "back to options" });
    items.push({ label: "View Ticket Details", value: "view ticket" });
  }
  items.push({ label: "Enter Another PNR", value: "enter another pnr" });
  items.push({ label: "Main Menu", value: "main menu" });
  return items;
}

export function getContextualQuickRepliesForBooking(
  booking: MockBookingRecord,
  lang: ChatLanguage
): QuickReplyOption[] {
  const isHi = lang === "hi";

  // D. Fully waitlisted e-ticket after chart preparation
  if (booking.isFullyWaitlistedAfterChart) {
    return isHi
      ? [
          {
            label: "वैकल्पिक ट्रेनें और रूट खोजें",
            value: "find alternatives",
            prominent: true,
          },
          { label: "मेरी टिकट स्थिति समझें", value: "understand status" },
          { label: "रिफंड प्रक्रिया समझें", value: "refund process" },
          {
            label: "आधिकारिक IRCTC वेबसाइट देखें",
            value: "visit irctc",
            externalUrl: OFFICIAL_IRCTC_URL,
          },
          { label: "दूसरा PNR दर्ज करें", value: "enter another pnr" },
        ]
      : [
          {
            label: "Find Alternative Trains and Routes",
            value: "find alternatives",
            prominent: true,
          },
          { label: "Understand My Ticket Status", value: "understand status" },
          { label: "Understand Refund Process", value: "refund process" },
          {
            label: "Visit Official IRCTC Website",
            value: "visit irctc",
            externalUrl: OFFICIAL_IRCTC_URL,
          },
          { label: "Enter Another PNR", value: "enter another pnr" },
        ];
  }

  // E. Cancelled ticket
  if (booking.statusCode === "CAN") {
    return isHi
      ? [
          { label: "रद्दीकरण स्थिति देखें", value: "cancellation status" },
          { label: "रिफंड प्रक्रिया समझें", value: "refund process" },
          {
            label: "वैकल्पिक यात्राएं खोजें",
            value: "find alternatives",
            prominent: true,
          },
          { label: "दूसरा PNR दर्ज करें", value: "enter another pnr" },
        ]
      : [
          { label: "View Cancellation Status", value: "cancellation status" },
          { label: "Understand Refund Process", value: "refund process" },
          {
            label: "Find Alternative Journeys",
            value: "find alternatives",
            prominent: true,
          },
          { label: "Enter Another PNR", value: "enter another pnr" },
        ];
  }

  // C. Confirmed ticket
  if (booking.statusCode === "CNF") {
    return isHi
      ? [
          { label: "कोच और बर्थ विवरण देखें", value: "coach berth" },
          { label: "मेरी ट्रेन ट्रैक करें", value: "track train" },
          { label: "रिजर्वेशन चार्ट देखें", value: "reservation chart" },
          { label: "आगमन रिमाइंडर सेट करें", value: "arrival reminder" },
          { label: "यात्रा विवरण देखें", value: "journey details" },
          { label: "दूसरा PNR दर्ज करें", value: "enter another pnr" },
        ]
      : [
          { label: "View Coach and Berth Details", value: "coach berth" },
          { label: "Track My Train", value: "track train" },
          { label: "View Reservation Chart", value: "reservation chart" },
          { label: "Set Arrival Reminder", value: "arrival reminder" },
          { label: "View Journey Details", value: "journey details" },
          { label: "Enter Another PNR", value: "enter another pnr" },
        ];
  }

  // B. RAC ticket
  if (booking.statusCode === "RAC") {
    return isHi
      ? [
          { label: "RAC समझें", value: "understand rac" },
          { label: "मेरा PNR ट्रैक करें", value: "track pnr" },
          { label: "विकल्प खोजें", value: "find alternatives" },
          { label: "यात्रा विवरण देखें", value: "journey details" },
          { label: "कन्फर्मेशन संभावना जांचें", value: "confirmation chances" },
          { label: "दूसरा PNR दर्ज करें", value: "enter another pnr" },
        ]
      : [
          { label: "Understand RAC", value: "understand rac" },
          { label: "Track My PNR", value: "track pnr" },
          { label: "Find Alternatives", value: "find alternatives" },
          { label: "View Journey Details", value: "journey details" },
          { label: "Check Confirmation Chances", value: "confirmation chances" },
          { label: "Enter Another PNR", value: "enter another pnr" },
        ];
  }

  // Mixed passenger statuses (partially confirmed)
  if (booking.statusCode === "MIXED") {
    if (booking.chartStatus === "prepared") {
      return isHi
        ? [
            {
              label: "खाली और अगले स्टेशनों पर खाली होने वाली सीटें देखें (TTE)",
              value: "vacant seats",
              prominent: true,
            },
            { label: "रिजर्वेशन चार्ट देखें", value: "reservation chart" },
            { label: "वैकल्पिक ट्रेनें खोजें", value: "find alternatives" },
            { label: "मिश्रित स्थिति समझें", value: "understand status" },
            { label: "मुझे क्या करना चाहिए?", value: "what should i do" },
            { label: "दूसरा PNR दर्ज करें", value: "enter another pnr" },
          ]
        : [
            {
              label: "See Vacant & Station-Wise Seats (TTE)",
              value: "vacant seats",
              prominent: true,
            },
            { label: "View Reservation Chart", value: "reservation chart" },
            { label: "Find Alternative Trains and Routes", value: "find alternatives" },
            { label: "Understand My Ticket Status", value: "understand status" },
            { label: "What Should I Do?", value: "what should i do" },
            { label: "Enter Another PNR", value: "enter another pnr" },
          ];
    }

    return isHi
      ? [
          {
            label: "वैकल्पिक ट्रेनें और रूट खोजें",
            value: "find alternatives",
            prominent: true,
          },
          { label: "मिश्रित स्थिति समझें", value: "understand status" },
          { label: "मेरा PNR ट्रैक करें", value: "track pnr" },
          { label: "कन्फर्मेशन संभावना जांचें", value: "confirmation chances" },
          { label: "मुझे क्या करना चाहिए?", value: "what should i do" },
          { label: "दूसरा PNR दर्ज करें", value: "enter another pnr" },
        ]
      : [
          {
            label: "Find Alternative Trains and Routes",
            value: "find alternatives",
            prominent: true,
          },
          { label: "Understand My Ticket Status", value: "understand status" },
          { label: "Track My PNR", value: "track pnr" },
          { label: "Check Confirmation Chances", value: "confirmation chances" },
          { label: "What Should I Do?", value: "what should i do" },
          { label: "Enter Another PNR", value: "enter another pnr" },
        ];
  }

  // A. Waitlisted tickets (WL, GNWL, RLWL, RLGN, PQWL, TQWL, RQWL, RSWL)
  return isHi
    ? [
        {
          label: "वैकल्पिक ट्रेनें और रूट खोजें",
          value: "find alternatives",
          prominent: true,
        },
        { label: "मेरा PNR ट्रैक करें", value: "track pnr" },
        { label: "कन्फर्मेशन संभावना जांचें", value: "confirmation chances" },
        { label: "मेरी टिकट स्थिति समझें", value: "understand status" },
        { label: "सभी WL प्रकारों में अंतर", value: "compare wl types" },
        { label: "मुझे क्या करना चाहिए?", value: "what should i do" },
        { label: "दूसरा PNR दर्ज करें", value: "enter another pnr" },
      ]
    : [
        {
          label: "Find Alternative Trains and Routes",
          value: "find alternatives",
          prominent: true,
        },
        { label: "Track My PNR", value: "track pnr" },
        { label: "Check Confirmation Chances", value: "confirmation chances" },
        { label: "Understand My Ticket Status", value: "understand status" },
        { label: "Compare WL Types", value: "compare wl types" },
        { label: "What Should I Do?", value: "what should i do" },
        { label: "Enter Another PNR", value: "enter another pnr" },
      ];
}

function getAskPnrMessage(language: ChatLanguage): string {
  if (language === "hi") {
    return `**टिकट स्थिति जांचें**

कृपया अपना 10-अंकों का PNR नंबर दर्ज करें (या परीक्षण के लिए **0000000001** से **0000000017** चुनें)।

• कोई भी वास्तविक PNR नंबर सेव या बाहर भेजा नहीं जाता।`;
  }

  return `**Check My Ticket Status**

Enter your 10-digit PNR number below (or pick a sample PNR from **0000000001** to **0000000017**).

• Real PNR numbers are never stored or transmitted.`;
}

function getChartStatusLabel(
  chartStatus: MockBookingRecord["chartStatus"],
  lang: ChatLanguage
): string {
  if (lang === "hi") {
    return chartStatus === "prepared" ? "तैयार (Prepared)" : "तैयार नहीं (Not prepared)";
  }
  return chartStatus === "prepared" ? "Prepared" : "Not prepared";
}

function buildTicketMeaning(
  booking: MockBookingRecord,
  lang: ChatLanguage
): { bullets: string[]; knowMore: KnowMoreSection } {
  const isHi = lang === "hi";

  if (booking.isFullyWaitlistedAfterChart) {
    const isCounter = booking.ticketType === "Counter Ticket";
    return {
      bullets: isHi
        ? isCounter
          ? [
              "चार्ट तैयार हो चुका है और यह **काउंटर टिकट (PRS) पूरी तरह वेटलिस्ट** रह गया है।",
              "ऑनलाइन ई-टिकट के विपरीत, **काउंटर टिकट अपने आप रद्द नहीं होता** — रेलवे काउंटर/TTE के आधिकारिक नियम अलग हैं।",
              "यात्रा या रद्दीकरण से पहले PRS काउंटर या आधिकारिक रेलवे नियमों से स्थिति की पुष्टि करें।",
            ]
          : [
              "चार्ट तैयार हो चुका है और यह **ई-टिकट पूरी तरह वेटलिस्ट** रह गया है।",
              "नियमों के अनुसार यह ई-टिकट **अपने आप रद्द** हो जाता है — इसके साथ यात्रा की अनुमति नहीं होती।",
              "कृपया तुरंत वैकल्पिक ट्रेन देखें और IRCTC पर रिफंड स्थिति जांचें।",
            ]
        : isCounter
          ? [
              "The reservation chart is **prepared**, and this **Counter Ticket (PRS) remains fully waitlisted**.",
              "Unlike e-tickets, **counter tickets do NOT auto-cancel online** — boarding and refund rules differ.",
              "Verify official PRS counter cancellation and boarding rules with railway staff/TTE before taking action.",
            ]
          : [
              "The reservation chart is **prepared**, and this **e-ticket remains fully waitlisted**.",
              "Waitlisted e-tickets are **automatically cancelled** after charting and are **not valid for travel**.",
              "Explore alternative trains right away and review refund timelines.",
            ],
      knowMore: {
        title: isHi
          ? "ई-टिकट बनाम काउंटर टिकट और REGRET नियम"
          : "E-Ticket vs Counter Ticket & Availability Rules",
        bullets: isHi
          ? [
              "**ई-टिकट (ऑनलाइन):** चार्ट के बाद पूरी तरह WL रहने पर स्वतः रद्द होता है और रिफंड मूल भुगतान माध्यम में जाता है।",
              "**काउंटर टिकट (PRS):** चार्ट के बाद स्वतः रद्द नहीं होता; रेलवे/TTE नियमों के अनुसार बोर्डिंग और रद्दीकरण नियम अलग होते हैं।",
              "**REGRET:** यह किसी यात्री की टिकट स्थिति नहीं है, बल्कि सीट उपलब्धता का परिणाम है — अर्थात उस श्रेणी में अब और WL बुकिंग भी बंद है।",
            ]
          : [
              "**E-Ticket:** Fully waitlisted e-tickets auto-cancel after chart preparation and refund is initiated automatically.",
              "**Counter Ticket (PRS):** Does not auto-cancel online; boarding/cancellation rules differ — verify with official railway counter/TTE rules.",
              "**REGRET:** Not a ticket status; it is a seat-availability result meaning even waitlist bookings are closed for that train/class.",
            ],
      },
    };
  }

  if (booking.statusCode === "CNF") {
    return {
      bullets: isHi
        ? [
            "आपका टिकट **कन्फर्म (CNF)** है और कोच/बर्थ आवंटित है।",
            "आप निर्धारित कोच और बर्थ पर यात्रा कर सकते हैं।",
            "यात्रा से पहले ट्रेन स्टेटस, चार्ट और आगमन रिमाइंडर सेट करें।",
          ]
        : [
            "Your ticket is **Confirmed (CNF)** with an allotted coach and berth.",
            "You can board and travel on your assigned seat/berth.",
            "Use the options below to track the train, view the mock chart, or set an arrival reminder.",
          ],
      knowMore: {
        title: isHi
          ? "बुकिंग बनाम वर्तमान स्थिति और अन्य जानकारियां"
          : "Booking vs Current Status & Ticket Basics",
        bullets: isHi
          ? [
              "**बुकिंग स्थिति:** टिकट खरीदते समय मिली प्रारंभिक स्थिति।",
              "**वर्तमान स्थिति:** रद्द होने या चार्ट बनने के बाद की ताज़ा स्थिति।",
              "**REGRET:** बुकिंग के समय सीट उपलब्धता का परिणाम है, जारी टिकट की स्थिति नहीं।",
            ]
          : [
              "**Booking Status:** Initial status recorded when the ticket was booked.",
              "**Current Status:** Latest status after cancellations or chart preparation.",
              "**REGRET:** An availability result when searching trains (booking closed), not an issued ticket status.",
            ],
      },
    };
  }

  if (booking.statusCode === "RAC") {
    return {
      bullets: isHi
        ? [
            "आपका टिकट **RAC (Reservation Against Cancellation)** में है।",
            "RAC यात्री आमतौर पर साझा सीट (आमतौर पर साइड लोअर) के साथ **यात्रा कर सकते हैं**, लेकिन **पूरी बर्थ की गारंटी नहीं** होती।",
            "चार्ट बनने तक कन्फर्म बर्थ में अपग्रेड होने की संभावना रहती है।",
          ]
        : [
            "Your ticket is in **RAC (Reservation Against Cancellation)**.",
            "RAC passengers can generally **travel with RAC accommodation** (shared seat), but a **full sleeping berth is not guaranteed**.",
            "Your ticket may upgrade to Confirmed (CNF) if other passengers cancel before or at charting.",
          ],
      knowMore: {
        title: isHi ? "RAC नियम और अपग्रेड कैसे काम करता है?" : "How RAC & Upgrades Work",
        bullets: isHi
          ? [
              "**RAC बनाम WL:** RAC में आप ट्रेन में चढ़ सकते हैं; पूरी तरह WL ई-टिकट चार्ट के बाद यात्रा के लिए मान्य नहीं होता।",
              "**अपग्रेड:** यदि अन्य कन्फर्म यात्री टिकट रद्द करते हैं या खाली कोटा बचता है, तो RAC पहले CNF बनता है।",
              "**टिकट प्रकार:** चार्ट तैयार होने के बाद अंतिम सीट नंबर SMS/ऑनलाइन चार्ट में दिखता है।",
            ]
          : [
              "**RAC vs WL:** RAC allows boarding with shared seating; a fully waitlisted e-ticket cannot be used to board after charting.",
              "**Upgrades:** Cancellations or unused quotas move RAC passengers into full Confirmed berths first.",
              "**Booking vs Current Status:** Your position improved from Booking Status to Current Status.",
            ],
      },
    };
  }

  if (booking.statusCode === "CAN") {
    return {
      bullets: isHi
        ? [
            "यह टिकट **रद्द (CAN — Cancelled)** हो चुका है।",
            "रद्द टिकट से यात्रा नहीं की जा सकती।",
            "आप नीचे रिफंड नियम देख सकते हैं या वैकल्पिक ट्रेन खोज सकते हैं।",
          ]
        : [
            "This ticket is **Cancelled (CAN)**.",
            "A cancelled ticket cannot be used for travel.",
            "Review refund details below or search for alternative journeys.",
          ],
      knowMore: {
        title: isHi ? "रद्दीकरण और रिफंड के मुख्य बिंदु" : "Cancellation & Refund Notes",
        bullets: isHi
          ? [
              "**ई-टिकट रिफंड:** आमतौर पर 3–7 कार्यदिवसों में मूल भुगतान खाते में वापस आता है।",
              "**काउंटर टिकट:** रिफंड नजदीकी PRS काउंटर से निर्धारित समय सीमा में लेना होता है।",
            ]
          : [
              "**E-Ticket Refund:** Credited back to the original payment method (typically within 3–7 working days).",
              "**Counter Ticket:** Refunds must be claimed at a railway PRS counter within official time limits.",
            ],
      },
    };
  }

  if (booking.statusCode === "MIXED") {
    const isChartPrepared = booking.chartStatus === "prepared";
    return {
      bullets: isHi
        ? [
            "इस PNR में यात्रियों की स्थिति **मिश्रित (Mixed)** है — कुछ यात्री कन्फर्म हैं और कुछ RAC/वेटलिस्ट में हैं।",
            ...(isChartPrepared
              ? [
                  "**रिजर्वेशन चार्ट तैयार है:** आप अभी खाली सीटें और अगले स्टेशनों पर खाली होने वाली सीटें देख सकते हैं ताकि **TTE से बात करके** सीट मिल सके।",
                ]
              : [
                  "चार्ट अभी तैयार नहीं हुआ है; चार्ट बनने (~4 घंटे पहले) पर स्टेशन-वार खाली बर्थ की स्थिति उपलब्ध होगी।",
                ]),
            "यात्रा पात्रता टिकट के प्रकार (**ई-टिकट बनाम काउंटर टिकट**) और चार्ट स्थिति पर निर्भर करती है — यात्रा से पहले आधिकारिक रेलवे नियम अवश्य जांचें।",
          ]
        : [
            "This PNR has **Mixed passenger statuses** — some passengers are confirmed while others remain RAC or waitlisted.",
            ...(isChartPrepared
              ? [
                  "**Reservation chart is prepared:** Check **vacant berths** and **seats becoming vacant at upcoming stations** so you can consult the **TTE** for allotment.",
                ]
              : [
                  "Chart is not prepared yet; station-wise vacant berths become visible once charting completes (~4 hrs before departure).",
                ]),
            "Travel eligibility for mixed bookings depends on **ticket type (e-ticket vs counter ticket)** and final chart status — verify with official railway rules before boarding.",
          ],
      knowMore: {
        title: isHi
          ? "मिश्रित PNR और ई-टिकट / काउंटर टिकट अंतर"
          : "Mixed PNR & E-Ticket vs Counter Ticket Rules",
        bullets: isHi
          ? [
              "**समग्र बनाम यात्री स्थिति:** एक ही PNR में एक यात्री CNF, दूसरा RAC और तीसरा WL हो सकता है।",
              "**कोई सामान्य दावा नहीं:** आंशिक रूप से कन्फर्म ई-टिकट और काउंटर टिकट पर वेटलिस्ट यात्री की यात्रा पात्रता अलग-अलग होती है; TTE या आधिकारिक IRCTC नियम से पुष्टि करें।",
              "**बैकअप योजना:** वेटलिस्ट यात्रियों के लिए पहले से वैकल्पिक ट्रेन जांचना सुरक्षित रहता है।",
            ]
          : [
              "**Overall vs Passenger Status:** Different passengers on the same PNR can independently hold CNF, RAC, or WL.",
              "**Verify Eligibility:** Rules for partly-confirmed e-tickets vs counter tickets differ; do not assume all passengers may board without verifying official railway/TTE guidelines.",
              "**Plan Ahead:** Explore alternatives for any passenger still on the waiting list.",
            ],
      },
    };
  }

  // Waitlisted quotas: WL, GNWL, RLWL, RLGN, PQWL, TQWL, RQWL, RSWL
  const quotaExplanationEn: Record<string, string> = {
    GNWL: "GNWL (General Waiting List — sometimes referred to as GLWL) applies to passengers boarding at or near the train's origin and usually moves faster than remote/pooled quotas.",
    WL: "WL (Waiting List) means no berth or RAC seat is assigned yet; movement depends on cancellations before chart preparation.",
    RLWL: "RLWL (Remote Location Waiting List) is issued for major intermediate stations and depends on cancellations within that remote station's separate quota.",
    RLGN: "RLGN (Remote Location General Waiting List) occurs when remote-location bookings fall under general waiting list allocation; it differs from pooled quotas and relies on remote quota releases.",
    PQWL: "PQWL (Pooled Quota Waiting List) shares a pooled quota across multiple intermediate stations and generally has slower confirmation movement.",
    TQWL: "TQWL (Tatkal Waiting List, formerly CKWL) applies to Tatkal bookings; Tatkal WL tickets confirm only against Tatkal cancellations and do not pass through RAC.",
    RQWL: "RQWL (Request Waiting List) is created when no general, remote, or pooled quota applies between two stations.",
    RSWL: "RSWL (Roadside Station Waiting List) is issued for roadside stations near the train's origin and depends on unutilized origin/roadside quota releases.",
  };

  const quotaExplanationHi: Record<string, string> = {
    GNWL: "GNWL (General Waiting List — जिसे कभी-कभी GLWL भी कहा जाता है) शुरुआती स्टेशनों से बुकिंग पर मिलता है और अन्य कोटा की तुलना में तेज़ी से आगे बढ़ता है।",
    WL: "WL (Waiting List) का अर्थ है कि अभी कोई बर्थ या RAC सीट नहीं मिली है; यह रद्द होने वाले टिकटों पर निर्भर करता है।",
    RLWL: "RLWL (Remote Location Waiting List) मध्यवर्ती बड़े स्टेशनों के लिए होता है और उसी स्टेशन के कोटा रद्दीकरण पर निर्भर करता है।",
    RLGN: "RLGN (Remote Location General Waiting List) दूरस्थ स्टेशन बुकिंग पर लागू होता है और रिमोट कोटा रिलीज़ पर निर्भर करता है।",
    PQWL: "PQWL (Pooled Quota Waiting List) कई छोटे स्टेशनों का साझा कोटा होता है, जिसमें कन्फर्मेशन की गति सीमित रहती है।",
    TQWL: "TQWL (Tatkal Waiting List, पूर्व नाम CKWL) तत्काल कोटा की प्रतीक्षा सूची है; यह RAC में नहीं जाती और केवल तत्काल रद्दीकरण पर ही कन्फर्म होती है।",
    RQWL: "RQWL (Request Waiting List) तब जारी होता है जब मार्ग के बीच सामान्य, रिमोट या पूल्ड कोटा लागू नहीं होता।",
    RSWL: "RSWL (Roadside Station Waiting List) शुरुआती स्टेशन के पास वाले रोडसाइड स्टेशनों के लिए जारी होता है।",
  };

  const isCounter = booking.ticketType === "Counter Ticket";
  return {
    bullets: isHi
      ? [
          `आपका टिकट अभी **कन्फर्म नहीं** है (${booking.currentStatus})।`,
          `बुकिंग स्थिति (${booking.bookingStatus}) से वर्तमान स्थिति (${booking.currentStatus}) में सुधार हुआ है।`,
          isCounter
            ? "यह **काउंटर टिकट** है — चार्ट के बाद यात्रा व रद्दीकरण नियम ई-टिकट से अलग होते हैं; आधिकारिक रेलवे नियम अवश्य जांचें।"
            : "अनिश्चितता से बचने के लिए **वैकल्पिक ट्रेनें** देखना बेहतर रहेगा।",
        ]
      : [
          `Your ticket is **not confirmed yet** (${booking.currentStatus}).`,
          `Your waiting list position improved from **${booking.bookingStatus}** to **${booking.currentStatus}**.`,
          isCounter
            ? "This is a **Counter Ticket** — post-chart travel and refund rules differ from e-tickets; verify with official railway counter/TTE rules."
            : "Consider exploring **backup alternative trains** before chart preparation.",
        ],
    knowMore: {
      title: isHi
        ? `${booking.statusCode} का अर्थ और ई-टिकट / काउंटर नियम`
        : `About ${booking.statusCode}, Counter Tickets & Availability`,
      bullets: isHi
        ? [
            quotaExplanationHi[booking.statusCode] ?? quotaExplanationHi.WL,
            "**बुकिंग बनाम वर्तमान स्थिति:** बुकिंग के समय स्थिति और अभी की स्थिति अलग हो सकती है।",
            "**ई-टिकट बनाम काउंटर टिकट:** चार्ट के बाद पूरी तरह WL ई-टिकट स्वतः रद्द होता है; काउंटर टिकट के लिए रेलवे काउंटर/TTE नियम लागू होते हैं।",
            "**REGRET:** यह टिकट स्थिति नहीं है, बल्कि सीट खोजते समय उपलब्धता बंद होने का संकेत है।",
          ]
        : [
            quotaExplanationEn[booking.statusCode] ?? quotaExplanationEn.WL,
            "**Booking vs Current Status:** Booking Status was your starting queue number; Current Status reflects cancellations so far.",
            "**E-Ticket vs Counter Ticket:** Fully waitlisted e-tickets auto-cancel after charting; counter ticket rules differ — verify before travelling.",
            "**REGRET:** Not a ticket status — it is an availability result meaning no new WL bookings are accepted on that train/class.",
          ],
    },
  };
}

function formatBookingReplyText(
  booking: MockBookingRecord,
  meaningBullets: string[],
  lang: ChatLanguage
): string {
  const isHi = lang === "hi";
  const header = isHi ? "**आपका टिकट विवरण**" : "**Your Ticket Details**";
  const route = isHi
    ? `${booking.sourceNameHi} (${booking.sourceCode}) → ${booking.destinationNameHi} (${booking.destinationCode})`
    : `${booking.sourceName} (${booking.sourceCode}) → ${booking.destinationName} (${booking.destinationCode})`;
  const train = isHi
    ? `${booking.trainNumber} ${booking.trainNameHi}`
    : `${booking.trainNumber} ${booking.trainName}`;
  const chartLabel = getChartStatusLabel(booking.chartStatus, lang);
  const updatedIst = formatIstTimestamp(booking.lastUpdatedAt);

  const lines = isHi
    ? [
        header,
        `• **PNR:** ${booking.pnr}`,
        `• **ट्रेन:** ${train}`,
        `• **मार्ग:** ${route}`,
        `• **तारीख:** ${booking.journeyDate} (${booking.departureTime} → ${booking.arrivalTime})`,
        `• **श्रेणी / कोटा:** ${booking.travelClass} • ${booking.bookingQuota}`,
        `• **टिकट प्रकार:** ${booking.ticketType}`,
        `• **बुकिंग स्थिति:** ${booking.bookingStatus}`,
        `• **वर्तमान स्थिति:** ${booking.currentStatus}`,
        `• **चार्ट स्थिति:** ${chartLabel}`,
        `• **अंतिम अपडेट:** ${updatedIst}`,
        "• **डेटा स्रोत:** Simulated railway data",
        "",
        "**इसका क्या अर्थ है:**",
        ...meaningBullets.map((b) => `• ${b}`),
      ]
    : [
        header,
        `• **PNR:** ${booking.pnr}`,
        `• **Train:** ${train}`,
        `• **Route:** ${route}`,
        `• **Date & Time:** ${booking.journeyDate} (${booking.departureTime} → ${booking.arrivalTime})`,
        `• **Class / Quota:** ${booking.travelClass} • ${booking.bookingQuota}`,
        `• **Ticket Type:** ${booking.ticketType}`,
        `• **Booking Status:** ${booking.bookingStatus}`,
        `• **Current Status:** ${booking.currentStatus}`,
        `• **Chart Status:** ${chartLabel}`,
        `• **Last Updated:** ${updatedIst}`,
        "• **Data Source:** Simulated railway data",
        "",
        "**What this means:**",
        ...meaningBullets.map((b) => `• ${b}`),
      ];

  return lines.join("\n");
}

function buildTicketTurnResult(
  state: ChatState,
  booking: MockBookingRecord,
  lang: ChatLanguage
): ChatTurnResult {
  const { bullets, knowMore } = buildTicketMeaning(booking, lang);
  const replyText = formatBookingReplyText(booking, bullets, lang);
  const chartPreview =
    booking.statusCode === "MIXED" && booking.chartStatus === "prepared"
      ? mockRailwayRepository.getReservationChart(booking)
      : undefined;

  return {
    nextState: {
      ...state,
      step: "ticket_shown",
      language: lang,
      activePnr: booking.pnr,
    },
    replyText,
    card: {
      kind: "ticket_summary",
      booking,
      title: lang === "hi" ? "आपका टिकट विवरण" : "Your Ticket Details",
      meaningTitle: lang === "hi" ? "इसका क्या अर्थ है" : "What this means",
      meaningBullets: bullets,
      chartPreview,
      knowMore,
      externalLink: booking.isFullyWaitlistedAfterChart
        ? {
            label:
              lang === "hi"
                ? "आधिकारिक IRCTC वेबसाइट खोलें"
                : "Visit Official IRCTC Website",
            url: OFFICIAL_IRCTC_URL,
          }
        : undefined,
    },
    quickReplies: getContextualQuickRepliesForBooking(booking, lang),
  };
}

function getUnknownPnrMessage(language: ChatLanguage): string {
  if (language === "hi") {
    return `यह 10-अंकों का PNR हमारे डेमो डेटासेट में नहीं है।

• इस प्रोटोटाइप में केवल डेमो PNR (**0000000001** से **0000000017**) समर्थित हैं।
• आपकी गोपनीयता के लिए आपका कोई वास्तविक PNR सेव या भेजा नहीं गया है।`;
  }

  return `That 10-digit PNR is not in our demonstration dataset.

• Only demo PNRs (**0000000001** to **0000000017**) are supported right now.
• For your privacy, no real PNR numbers are stored or transmitted.`;
}

function getInvalidPnrFormatMessage(language: ChatLanguage): string {
  if (language === "hi") {
    return `कृपया एक मान्य **10-अंकों का PNR नंबर** दर्ज करें (जैसे **0000000001**)।

• अक्षर या 10 से कम/अधिक अंक मान्य नहीं हैं।
• शुरुआती शून्य (leading zeros) सुरक्षित रहते हैं।`;
  }

  return `Please enter a valid **10-digit PNR number** using digits only (e.g. **0000000001**).

• Letters or numbers shorter/longer than 10 digits cannot be checked.
• Leading zeros are preserved.`;
}

function getHelpMessage(language: ChatLanguage | null): string {
  if (language === "en") {
    return `**RailSaathi Help (Phase 1.1 Web Prototype)**

• **Select Language:** Choose English (1) or हिंदी (2).
• **Test Demo PNRs:** Enter **0000000001** through **0000000017** to explore WL, GNWL, RLWL, RLGN, PQWL, TQWL, RQWL, RSWL, RAC, CNF, Mixed (chart not prepared & chart prepared), Charted WL (e-ticket & counter), Un-charted Counter WL, Cancelled, and Retrieval Error scenarios.
• **Contextual Actions:** Use buttons under each ticket to find alternatives, check confirmation guidance, preview tracking, view mock charts, or set a foreground arrival reminder.
• **Navigation:** Use Main Menu, View Ticket Details, Enter Another PNR, Change Language, or Restart anytime.

*Simulated Railway Data only — verify critical travel decisions on official IRCTC/Indian Railways sources.*`;
  }

  if (language === "hi") {
    return `**रेलसाथी सहायता (Phase 1.1 वेब प्रोटोटाइप)**

• **भाषा चुनें:** English (1) या हिंदी (2) चुनें।
• **डेमो PNR जांचें:** **0000000001** से **0000000017** दर्ज करके GNWL, WL, RAC, CNF, RLWL, RLGN, PQWL, TQWL, RQWL, RSWL, मिश्रित (चार्ट के पहले/बाद), काउंटर WL और रद्द टिकट देखें।
• **त्वरित विकल्प:** टिकट कार्ड के नीचे दिए बटनों से वैकल्पिक ट्रेनें, कन्फर्मेशन जानकारी, ट्रेन ट्रैकिंग झलक, चार्ट और आगमन रिमाइंडर देखें।
• **नेविगेशन:** कभी भी मुख्य मेनू, दूसरा PNR, भाषा बदलें या फिर से शुरू करें चुनें।

*यह केवल डेमो रेलवे डेटा है — वास्तविक यात्रा निर्णय आधिकारिक IRCTC/भारतीय रेल से सत्यापित करें।*`;
  }

  return `**RailSaathi Help | रेलसाथी सहायता**

• Tap **English** (or send **1**) for English
• Tap **हिंदी** (or send **2**) for हिंदी
• Test demo PNRs **0000000001** – **0000000017**
• All railway data shown is simulated for demonstration only.`;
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

function getActiveBooking(pnr: string | null): MockBookingRecord | null {
  if (!pnr) return null;
  const res = mockRailwayRepository.lookupPnr(pnr);
  return res.kind === "found" ? res.booking : null;
}

function filterAlternativesByPreferences(
  allOptions: AlternativeJourneyOption[],
  prefs: AlternativePreferences
): AlternativeJourneyOption[] {
  const selectedCategories = new Set<AlternativeCategory>([
    "same_date_direct",
  ]);
  if (prefs.travelClass) selectedCategories.add("different_class");
  if (prefs.nearbyBoarding) selectedCategories.add("nearby_boarding");
  if (prefs.nearbyDestination) selectedCategories.add("nearby_destination");
  if (prefs.travelDate) selectedCategories.add("alternate_date");
  if (prefs.connectingTrains) selectedCategories.add("connecting");

  return allOptions.filter((option) => {
    if (!selectedCategories.has(option.category)) {
      return false;
    }
    if (
      prefs.budget &&
      prefs.maxBudgetInr &&
      option.estimatedFareInr > prefs.maxBudgetInr
    ) {
      return false;
    }
    if (
      prefs.maxDuration &&
      prefs.maxDurationHours &&
      option.durationMinutes > prefs.maxDurationHours * 60
    ) {
      return false;
    }
    return true;
  });
}

function buildAlternativesPreferencesTurn(
  state: ChatState,
  booking: MockBookingRecord,
  lang: ChatLanguage
): ChatTurnResult {
  const isHi = lang === "hi";
  const replyText = isHi
    ? `**वैकल्पिक ट्रेनें और रूट खोजें**

हमने आपके PNR (**${booking.pnr}**) से यह विवरण पहले ही ले लिया है:
• **मार्ग:** ${booking.sourceNameHi} (${booking.sourceCode}) → ${booking.destinationNameHi} (${booking.destinationCode})
• **तारीख और श्रेणी:** ${booking.journeyDate} • ${booking.travelClass}

कृपया अपनी लचीलापन (flexibility) चुनें ताकि बेहतर विकल्प दिखा सकें:`
    : `**Find Alternative Trains & Routes**

Using your PNR (**${booking.pnr}**), we already know:
• **Route:** ${booking.sourceName} (${booking.sourceCode}) → ${booking.destinationName} (${booking.destinationCode})
• **Date & Class:** ${booking.journeyDate} • ${booking.travelClass}

Select what you are flexible about below:`;

  return {
    nextState: {
      ...state,
      step: "alternatives_prefs",
    },
    replyText,
    card: {
      kind: "alternatives_preferences",
      booking,
      title: isHi ? "यात्रा प्राथमिकताएं चुनें" : "Select Travel Flexibility",
      subtitle: isHi
        ? "जो विकल्प आपके लिए सुविधाजनक हों उन्हें चुनें और 'वैकल्पिक ट्रेनें दिखाएं' दबाएं।"
        : "Toggle any options you are flexible with, then tap Show Alternatives.",
      preferences: state.alternativePrefs,
    },
    quickReplies: isHi
      ? [
          {
            label: "सभी उपलब्ध विकल्प दिखाएं",
            value: "show alternatives",
            prominent: true,
          },
          { label: "टिकट विकल्पों पर वापस जाएं", value: "back to options" },
        ]
      : [
          {
            label: "Show Matching Alternatives",
            value: "show alternatives",
            prominent: true,
          },
          { label: "Back to Ticket Options", value: "back to options" },
        ],
  };
}

export function buildAlternativesResultsTurn(
  state: ChatState,
  booking: MockBookingRecord,
  prefs: AlternativePreferences,
  lang: ChatLanguage,
  customAlternatives?: AlternativeJourneyOption[]
): ChatTurnResult {
  const isHi = lang === "hi";
  let alternatives: AlternativeJourneyOption[];
  if (customAlternatives && customAlternatives.length > 0) {
    alternatives = customAlternatives;
  } else {
    const allOptions = mockRailwayRepository.getAlternativesForBooking(booking);
    const filtered = filterAlternativesByPreferences(allOptions, prefs);
    alternatives = filtered.length > 0 ? filtered : allOptions.slice(0, 3);
  }

  const replyText = isHi
    ? `**वैकल्पिक यात्रा विकल्प**

• मार्ग: **${booking.sourceNameHi} (${booking.sourceCode}) → ${booking.destinationNameHi} (${booking.destinationCode})**
• ${alternatives.length} विकल्प मिले हैं।
• नोट: यहां दिखाई गई सीट उपलब्धता केवल डेमो डेटा है; पूर्ण रीयल-टाइम अनुशंसाएं **Phase 4** में उपलब्ध होंगी।`
    : `**Alternative Journeys**

• Route: **${booking.sourceName} (${booking.sourceCode}) → ${booking.destinationName} (${booking.destinationCode})**
• Found **${alternatives.length}** options matching your criteria.
• Note: Seat availability shown here uses sample data for demonstration; full live recommendations are planned for **Phase 4**.`;

  return {
    nextState: {
      ...state,
      step: "alternatives_results",
      alternativePrefs: prefs,
    },
    replyText,
    card: {
      kind: "alternatives_results",
      booking,
      title: isHi ? "वैकल्पिक ट्रेनें और रूट" : "Alternative Trains & Routes",
      subtitle: isHi
        ? "विकल्पों की तुलना करें या बुकिंग के लिए आधिकारिक IRCTC वेबसाइट पर जाएं।"
        : "Compare options side-by-side or open the official IRCTC website to book.",
      preferences: prefs,
      alternatives,
    },
    quickReplies: isHi
      ? [
          { label: "प्राथमिकताएं बदलें", value: "find alternatives" },
          {
            label: "IRCTC पर बुक करें",
            value: "visit irctc",
            externalUrl: OFFICIAL_IRCTC_URL,
          },
          { label: "टिकट विकल्पों पर वापस जाएं", value: "back to options" },
        ]
      : [
          { label: "Adjust Preferences", value: "find alternatives" },
          {
            label: "Book on IRCTC",
            value: "visit irctc",
            externalUrl: OFFICIAL_IRCTC_URL,
          },
          { label: "Back to Ticket Options", value: "back to options" },
        ],
  };
}

function buildConfirmationChancesTurn(
  state: ChatState,
  booking: MockBookingRecord,
  lang: ChatLanguage
): ChatTurnResult {
  const isHi = lang === "hi";
  const bullets = isHi
    ? [
        "**विश्वसनीय कन्फर्मेशन अनुमान अभी उपलब्ध नहीं हैं।**",
        "सटीक अनुमान के लिए विश्वसनीय **ऐतिहासिक रेलवे डेटा** की आवश्यकता होती है (जो Phase 1.1 में जुड़ा नहीं है)।",
        "RailSaathi बिना प्रमाणित डेटा के अनुमानित प्रतिशत या गारंटी नहीं दिखाता।",
        "जब तक टिकट कन्फर्म न हो, वैकल्पिक ट्रेनें देखना एक सुरक्षित कदम है।",
      ]
    : [
        "**Reliable confirmation estimates are not yet available.**",
        "Accurate predictions require **reliable historical railway data**, which is not connected in Phase 1.1.",
        "RailSaathi does not display guessed percentages or guarantee ticket confirmation.",
        "Exploring alternative trains remains the safest way to reduce travel uncertainty.",
      ];

  const knowMore: KnowMoreSection = {
    title: isHi
      ? "भविष्य के प्रेडिक्शन मॉडल में शामिल कारक"
      : "Factors Planned for Future Prediction Model",
    bullets: isHi
      ? [
          "ऐतिहासिक कन्फर्मेशन पैटर्न और पिछले रद्दीकरण रुझान",
          "ट्रेन नंबर, मार्ग, यात्रा श्रेणी और बुकिंग कोटा",
          "वेटिंग लिस्ट प्रकार (GNWL/RLWL/PQWL/TQWL/RQWL) और वर्तमान स्थिति",
          "प्रस्थान में शेष दिन, सप्ताह का दिन और मौसमी मांग",
        ]
      : [
          "Historical confirmation patterns and historical cancellations",
          "Train number, travel route, travel class, and booking quota",
          "Waiting list type (GNWL/RLWL/PQWL/TQWL/RQWL) and current WL position",
          "Days remaining before departure, day of the week, and seasonal demand",
        ],
  };

  return {
    nextState: { ...state, step: "subview" },
    replyText: [
      isHi ? "**कन्फर्मेशन संभावना जांच**" : "**Confirmation Chances**",
      ...bullets.map((b) => `• ${b}`),
    ].join("\n"),
    card: {
      kind: "confirmation_chances",
      booking,
      title: isHi
        ? "कन्फर्मेशन संभावना (डेटा आवश्यक)"
        : "Confirmation Probability (Historical Data Required)",
      bullets,
      knowMore,
    },
    quickReplies: [
      {
        label: isHi
          ? "वैकल्पिक ट्रेनें खोजें"
          : "Find Alternative Trains and Routes",
        value: "find alternatives",
        prominent: true,
      },
      ...getAllNavigationQuickReplies(lang, true),
    ],
  };
}

function buildTrackPnrTurn(
  state: ChatState,
  booking: MockBookingRecord,
  lang: ChatLanguage
): ChatTurnResult {
  const isHi = lang === "hi";
  const bullets = isHi
    ? [
        `**PNR:** ${booking.pnr} (${booking.trainNumber} ${booking.trainNameHi})`,
        `**बुकिंग स्थिति:** ${booking.bookingStatus}`,
        `**वर्तमान स्थिति:** ${booking.currentStatus}`,
        `**चार्ट स्थिति:** ${getChartStatusLabel(booking.chartStatus, lang)}`,
        "नोट: लाइव PNR ट्रैकिंग और स्वचालित अलर्ट अभी सक्रिय नहीं हैं; आधिकारिक IRCTC/NTES पर ताज़ा स्थिति जांचें।",
      ]
    : [
        `**PNR:** ${booking.pnr} (${booking.trainNumber} ${booking.trainName})`,
        `**Booking Status:** ${booking.bookingStatus}`,
        `**Current Status:** ${booking.currentStatus}`,
        `**Chart Status:** ${getChartStatusLabel(booking.chartStatus, lang)}`,
        "Note: Live PNR polling and automated alerts are planned for a later phase; verify live status on official IRCTC/NTES.",
      ];

  return {
    nextState: { ...state, step: "subview" },
    replyText: [
      isHi ? "**PNR ट्रैकिंग स्थिति**" : "**PNR Status Summary**",
      ...bullets.map((b) => `• ${b}`),
    ].join("\n"),
    card: {
      kind: "pnr_tracking_preview",
      booking,
      title: isHi ? "PNR स्थिति सारांश" : "PNR Status Summary",
      bullets,
    },
    quickReplies: getAllNavigationQuickReplies(lang, true),
  };
}

function buildTrackTrainTurn(
  state: ChatState,
  booking: MockBookingRecord,
  lang: ChatLanguage
): ChatTurnResult {
  const isHi = lang === "hi";
  const tracking = mockRailwayRepository.getTrackingPreview(booking);
  const replyText = isHi
    ? `**ट्रेन ट्रैकिंग झलक**

• **ट्रेन:** ${booking.trainNumber} ${booking.trainNameHi}
• **वर्तमान स्थान:** ${tracking.currentLocationHi}
• **पिछला स्टेशन:** ${tracking.lastCrossedStation}
• **अगला स्टेशन:** ${tracking.nextStation} (अनुमानित: ${tracking.estimatedArrival})
• लाइव रेलवे ट्रैकिंग अभी सक्रिय नहीं है — यह आगामी सुविधा की झलक है।`
    : `**Train Tracking Preview**

• **Train:** ${booking.trainNumber} ${booking.trainName}
• **Location:** ${tracking.currentLocation}
• **Last Crossed:** ${tracking.lastCrossedStation}
• **Next Station:** ${tracking.nextStation} (Est: ${tracking.estimatedArrival})
• Live railway tracking is not operational yet — this is a preview of the upcoming companion view.`;

  return {
    nextState: { ...state, step: "subview" },
    replyText,
    card: {
      kind: "train_tracking_preview",
      booking,
      tracking,
      title: isHi ? "ट्रेन ट्रैकिंग झलक" : "Train Tracking Companion",
    },
    quickReplies: getAllNavigationQuickReplies(lang, true),
  };
}

function buildArrivalReminderTurn(
  state: ChatState,
  booking: MockBookingRecord,
  lang: ChatLanguage,
  selectedMinutes: 15 | 30 | null = state.reminderMinutes
): ChatTurnResult {
  const isHi = lang === "hi";
  const dest = isHi
    ? `${booking.destinationNameHi} (${booking.destinationCode})`
    : `${booking.destinationName} (${booking.destinationCode})`;

  const bullets = isHi
    ? [
        `**गंतव्य स्टेशन:** ${dest} (निर्धारित आगमन: ${booking.arrivalTime})`,
        selectedMinutes
          ? `**चुनी गई प्राथमिकता:** आगमन से **${selectedMinutes} मिनट पहले**।`
          : "कृपया नीचे **15 मिनट** या **30 मिनट** पहले का रिमाइंडर चुनें।",
        "भविष्य में यह रिमाइंडर ट्रेन की वास्तविक देरी के अनुसार अपने आप अपडेट होगा।",
        "**सीमा:** ब्राउज़र बंद होने या फोन लॉक होने पर अलार्म नहीं बजेगा; बैकग्राउंड अलार्म के लिए अतिरिक्त अनुमतियों की आवश्यकता होगी।",
      ]
    : [
        `**Destination Station:** ${dest} (Scheduled arrival: ${booking.arrivalTime})`,
        selectedMinutes
          ? `**Selected Preference:** **${selectedMinutes} minutes before arrival**.`
          : "Choose **15 minutes** or **30 minutes** before arrival below.",
        "In future phases, this reminder will adjust dynamically for actual train delays.",
        "**Limitation:** This will **not** ring when your browser is closed or phone is locked; reliable background alarms require additional permissions in a later phase.",
      ];

  return {
    nextState: {
      ...state,
      step: "arrival_reminder",
      reminderMinutes: selectedMinutes,
    },
    replyText: [
      isHi ? "**गंतव्य आगमन रिमाइंडर**" : "**Destination Arrival Reminder**",
      ...bullets.map((b) => `• ${b}`),
    ].join("\n"),
    card: {
      kind: "arrival_reminder",
      booking,
      selectedMinutes,
      title: isHi ? "गंतव्य आगमन रिमाइंडर" : "Destination Arrival Reminder",
      bullets,
    },
    quickReplies: isHi
      ? [
          { label: "15 मिनट पहले", value: "reminder 15" },
          { label: "30 मिनट पहले", value: "reminder 30" },
          ...getAllNavigationQuickReplies(lang, true),
        ]
      : [
          { label: "15 Minutes Before Arrival", value: "reminder 15" },
          { label: "30 Minutes Before Arrival", value: "reminder 30" },
          ...getAllNavigationQuickReplies(lang, true),
        ],
  };
}

function buildReservationChartTurn(
  state: ChatState,
  booking: MockBookingRecord,
  lang: ChatLanguage
): ChatTurnResult {
  const isHi = lang === "hi";
  const chart = mockRailwayRepository.getReservationChart(booking);
  const statusText = getChartStatusLabel(chart.chartStatus, lang);
  const vacantList = chart.vacantBerthDetails ?? [];
  const vacantNowCount = vacantList.filter(
    (v) => v.availabilityKind === "vacant_now"
  ).length;
  const vacantLaterCount = vacantList.filter(
    (v) => v.availabilityKind === "vacant_later"
  ).length;

  const replyText = isHi
    ? `**रिजर्वेशन चार्ट और खाली सीटें**

• **ट्रेन:** ${booking.trainNumber} ${booking.trainNameHi}
• **चार्ट स्थिति:** ${statusText}
• **मार्ग खंड:** ${chart.boardingStation} → ${chart.destinationStation}
• **खाली बर्थ:** ${vacantNowCount} अभी खाली • ${vacantLaterCount} अगले स्टेशनों पर खाली होंगी (TTE से संपर्क करें)
• **गोपनीयता:** कोई यात्री नाम नहीं दिखाया गया है; लाइव चार्ट के लिए आधिकारिक IRCTC वेबसाइट देखें।`
    : `**Reservation Chart & Vacant Berths**

• **Train:** ${booking.trainNumber} ${booking.trainName}
• **Chart Status:** ${statusText}
• **Segment:** ${chart.boardingStation} → ${chart.destinationStation}
• **Vacant Berths:** ${vacantNowCount} vacant from boarding • ${vacantLaterCount} becoming vacant at upcoming stations (consult TTE)
• **Privacy:** No real passenger names are shown. Live charts can be checked on the official IRCTC charts portal.`;

  return {
    nextState: { ...state, step: "subview" },
    replyText,
    card: {
      kind: "reservation_chart",
      booking,
      chart,
      title: isHi
        ? "रिजर्वेशन चार्ट और खाली बर्थ (TTE मार्गदर्शन)"
        : "Reservation Chart & Station-Wise Vacant Berths",
    },
    quickReplies: [
      {
        label: isHi
          ? "आधिकारिक IRCTC चार्ट देखें"
          : "Open Official IRCTC Charts",
        value: "visit irctc charts",
        externalUrl: OFFICIAL_IRCTC_CHARTS_URL,
      },
      ...getAllNavigationQuickReplies(lang, true),
    ],
  };
}

function buildContextualSubActionTurn(
  state: ChatState,
  booking: MockBookingRecord,
  lang: ChatLanguage,
  intent:
    | "understand_status"
    | "understand_rac"
    | "compare_wl_types"
    | "what_should_i_do"
    | "refund_process"
    | "cancellation_status"
    | "coach_berth"
    | "journey_details"
): ChatTurnResult {
  const isHi = lang === "hi";

  if (intent === "compare_wl_types") {
    const bullets = isHi
      ? [
          "**GNWL (General Waiting List — अक्सर GLWL भी कहा जाता है):** शुरुआती या मुख्य स्टेशनों की बुकिंग के लिए; सामान्यतः सबसे बड़ा कोटा।",
          "**RLWL (Remote Location Waiting List):** बीच के प्रमुख स्टेशनों के लिए अलग कोटा; केवल उसी स्टेशन के रद्दीकरण पर निर्भर।",
          "**RLGN (Remote Location General WL):** रिमोट लोकेशन बुकिंग जब सामान्य कोटा संरचना में आती है।",
          "**PQWL (Pooled Quota Waiting List):** कई छोटे मध्यवर्ती स्टेशनों का साझा कोटा; सीमित गति।",
          "**TQWL (Tatkal WL — पुराना नाम CKWL):** तत्काल बुकिंग का WL; यह RAC में नहीं जाता और केवल तत्काल रद्दीकरण पर कन्फर्म होता है।",
          "**RSWL (Roadside Station WL):** शुरुआती स्टेशन के पास वाले रोडसाइड स्टेशनों का कोटा।",
          "**RQWL (Request WL):** जब दो स्टेशनों के बीच कोई मानक कोटा लागू न हो।",
          "**REGRET:** यह टिकट स्थिति नहीं है — यह उपलब्धता परिणाम है कि उस ट्रेन/श्रेणी में अब WL बुकिंग भी बंद है।",
        ]
      : [
          "**GNWL (General Waiting List — often called GLWL):** Issued for origin or major originating stations; draws from the primary quota.",
          "**RLWL (Remote Location Waiting List):** Issued for major intermediate stations; depends only on cancellations within that remote quota.",
          "**RLGN (Remote Location General WL):** Remote-location waiting list tied to general allocation rules rather than pooled quota.",
          "**PQWL (Pooled Quota Waiting List):** Shared across several small/intermediate stations; usually moves slower than GNWL.",
          "**TQWL (Tatkal Waiting List — formerly CKWL):** For Tatkal tickets; does not pass through RAC and confirms only on Tatkal cancellations.",
          "**RSWL (Roadside Station Waiting List):** Issued for roadside stations near the train's origin.",
          "**RQWL (Request Waiting List):** Issued when no general, remote, or pooled quota exists between two stations.",
          "**REGRET:** Not an issued ticket status — an availability result meaning even waitlist bookings are closed.",
        ];

    return {
      nextState: { ...state, step: "subview" },
      replyText: [
        isHi ? "**भारतीय रेल के सभी WL प्रकारों में अंतर**" : "**Waiting List Types Explained (GNWL, RLWL, PQWL, TQWL, RSWL, RQWL)**",
        ...bullets.map((b) => `• ${b}`),
      ].join("\n"),
      card: {
        kind: "status_explanation",
        title: isHi
          ? "सभी वेटिंग लिस्ट (WL) प्रकारों में अंतर"
          : "Waiting List (WL) Types Comparison",
        tone: booking.colorTone,
        badgeText: booking.statusCode,
        bullets,
      },
      quickReplies: [
        {
          label: isHi
            ? "वैकल्पिक ट्रेनें खोजें"
            : "Find Alternative Trains and Routes",
          value: "find alternatives",
          prominent: true,
        },
        ...getAllNavigationQuickReplies(lang, true),
      ],
    };
  }

  if (intent === "coach_berth") {
    const coachLines = booking.passengers.map((p) =>
      isHi
        ? `• **${p.passengerLabelHi}:** ${p.currentStatus} ${p.coach ? `— कोच **${p.coach}**, बर्थ **${p.berth}** (${p.berthType ?? ""})` : ""}`
        : `• **${p.passengerLabel}:** ${p.currentStatus} ${p.coach ? `— Coach **${p.coach}**, Berth **${p.berth}** (${p.berthType ?? ""})` : ""}`
    );
    return {
      nextState: { ...state, step: "subview" },
      replyText: [
        isHi ? "**कोच और बर्थ विवरण**" : "**Coach & Berth Details**",
        ...coachLines,
      ].join("\n"),
      card: {
        kind: "status_explanation",
        title: isHi ? "कोच और बर्थ विवरण" : "Coach & Berth Details",
        tone: booking.colorTone,
        badgeText: booking.currentStatus,
        bullets: coachLines.map((l) => l.replace(/^• /, "")),
      },
      quickReplies: getAllNavigationQuickReplies(lang, true),
    };
  }

  if (intent === "journey_details") {
    const bullets = isHi
      ? [
          `**ट्रेन:** ${booking.trainNumber} ${booking.trainNameHi}`,
          `**बोर्डिंग:** ${booking.sourceNameHi} (${booking.sourceCode}) — ${booking.departureTime}`,
          `**गंतव्य:** ${booking.destinationNameHi} (${booking.destinationCode}) — ${booking.arrivalTime}`,
          `**तारीख और अवधि:** ${booking.journeyDate} • ${booking.duration}`,
          `**श्रेणी / कोटा / प्रकार:** ${booking.travelClass} • ${booking.bookingQuota} • ${booking.ticketType}`,
        ]
      : [
          `**Train:** ${booking.trainNumber} ${booking.trainName}`,
          `**Boarding:** ${booking.sourceName} (${booking.sourceCode}) at ${booking.departureTime}`,
          `**Destination:** ${booking.destinationName} (${booking.destinationCode}) at ${booking.arrivalTime}`,
          `**Date & Duration:** ${booking.journeyDate} • ${booking.duration}`,
          `**Class / Quota / Type:** ${booking.travelClass} • ${booking.bookingQuota} • ${booking.ticketType}`,
        ];
    return {
      nextState: { ...state, step: "subview" },
      replyText: [
        isHi ? "**यात्रा विवरण**" : "**Journey Details**",
        ...bullets.map((b) => `• ${b}`),
      ].join("\n"),
      card: {
        kind: "status_explanation",
        title: isHi ? "यात्रा विवरण" : "Journey Details",
        tone: booking.colorTone,
        badgeText: `${booking.sourceCode} → ${booking.destinationCode}`,
        bullets,
      },
      quickReplies: getAllNavigationQuickReplies(lang, true),
    };
  }

  if (intent === "refund_process" || intent === "cancellation_status") {
    const isCancelled = booking.statusCode === "CAN";
    const bullets = isHi
      ? isCancelled
        ? [
            `**रद्दीकरण स्थिति:** PNR **${booking.pnr}** रद्द (${booking.currentStatus}) है।`,
            `**मूल बुकिंग स्थिति:** ${booking.bookingStatus}`,
            "**ई-टिकट रिफंड:** रद्दीकरण शुल्क कटने के बाद शेष राशि 3–7 कार्यदिवसों में मूल खाते में वापस आती है।",
            "**काउंटर टिकट:** यदि काउंटर से बुक किया गया है, तो रिफंड रेलवे PRS काउंटर से लेना होता है।",
          ]
        : [
            "**पूर्णतः वेटलिस्ट ई-टिकट:** चार्ट बनने के बाद भी कन्फर्म न होने पर यह स्वतः रद्द हो जाता है।",
            "**रिफंड समय:** पूरा किराया (नियमानुसार सेवा/क्लर्केज कटौती के बाद) मूल भुगतान माध्यम में स्वतः वापस आता है।",
            "**सत्यापन:** लाइव रिफंड स्टेटस के लिए आधिकारिक IRCTC वेबसाइट या ऐप देखें।",
          ]
      : isCancelled
        ? [
            `**Cancellation Status:** PNR **${booking.pnr}** is Cancelled (${booking.currentStatus}).`,
            `**Original Booking Status:** ${booking.bookingStatus}`,
            "**E-Ticket Refund:** Refund (after applicable cancellation charges) is credited to the original payment source within ~3–7 working days.",
            "**Counter Ticket:** Counter tickets must be cancelled and refunded at a railway PRS counter within official timelines.",
          ]
        : [
            "**Fully Waitlisted E-Ticket:** Automatically cancelled after chart preparation if no berth/RAC is allotted.",
            "**Automatic Refund:** Refund is initiated automatically to your original payment method after applicable clerkage charges.",
            "**Verify Official Status:** Always check your IRCTC booking history for exact refund credit status.",
          ];

    return {
      nextState: { ...state, step: "subview" },
      replyText: [
        isHi ? "**रद्दीकरण और रिफंड मार्गदर्शन**" : "**Cancellation & Refund Guidance**",
        ...bullets.map((b) => `• ${b}`),
      ].join("\n"),
      card: {
        kind: "status_explanation",
        title: isHi
          ? intent === "cancellation_status"
            ? "रद्दीकरण स्थिति"
            : "रिफंड प्रक्रिया"
          : intent === "cancellation_status"
            ? "Cancellation Status"
            : "Refund Process",
        tone: "red",
        badgeText: booking.statusCode,
        bullets,
        externalLink: {
          label: isHi
            ? "आधिकारिक IRCTC वेबसाइट खोलें"
            : "Visit Official IRCTC Website",
          url: OFFICIAL_IRCTC_URL,
        },
      },
      quickReplies: [
        {
          label: isHi
            ? "वैकल्पिक ट्रेनें खोजें"
            : "Find Alternative Trains and Routes",
          value: "find alternatives",
          prominent: true,
        },
        ...getAllNavigationQuickReplies(lang, true),
      ],
    };
  }

  if (intent === "what_should_i_do") {
    const bullets = isHi
      ? booking.statusCode === "MIXED"
        ? [
            "सबसे पहले हर यात्री की अलग स्थिति देखें कि कौन कन्फर्म है और कौन वेटलिस्ट में।",
            "मिश्रित स्थिति और टिकट प्रकार (ई-टिकट/काउंटर) के अनुसार आधिकारिक रेलवे बोर्डिंग नियम जांचें।",
            "वेटलिस्ट यात्री के लिए पहले से वैकल्पिक ट्रेन या अगली तारीख के विकल्प तैयार रखें।",
          ]
        : [
            "चार्ट तैयार होने से पहले बैकअप के रूप में **वैकल्पिक ट्रेनें** जरूर देख लें।",
            "तत्काल (Tatkal) या अन्य श्रेणी में उपलब्धता की तुलना करें।",
            "बिना विश्वसनीय डेटा के किसी अनुमान पर तुरंत पुराना टिकट रद्द न करें; पहले आधिकारिक IRCTC पर स्थिति जांचें।",
          ]
      : booking.statusCode === "MIXED"
        ? [
            "Check each passenger's individual status (confirmed vs RAC vs waitlisted).",
            "Verify boarding rules for mixed-status tickets on official IRCTC/railway guidelines before travel.",
            "Search alternative trains now so waitlisted passengers have a safe backup plan.",
          ]
        : [
            "Explore **alternative trains and routes** early so you are not stuck right before chart preparation.",
            "Check nearby boarding/destination stations or alternate travel classes.",
            "Do not cancel or rebook hastily without checking official IRCTC availability first.",
          ];

    return {
      nextState: { ...state, step: "subview" },
      replyText: [
        isHi ? "**अगला सही कदम क्या हो?**" : "**What Should I Do?**",
        ...bullets.map((b) => `• ${b}`),
      ].join("\n"),
      card: {
        kind: "status_explanation",
        title: isHi ? "सुझाए गए अगले कदम" : "Recommended Next Steps",
        tone: booking.colorTone,
        badgeText: booking.currentStatus,
        bullets,
      },
      quickReplies: [
        {
          label: isHi
            ? "वैकल्पिक ट्रेनें खोजें"
            : "Find Alternative Trains and Routes",
          value: "find alternatives",
          prominent: true,
        },
        ...getAllNavigationQuickReplies(lang, true),
      ],
    };
  }

  // understand_status or understand_rac
  const { bullets, knowMore } = buildTicketMeaning(booking, lang);
  return {
    nextState: { ...state, step: "subview" },
    replyText: [
      isHi ? "**टिकट स्थिति की सरल व्याख्या**" : "**Ticket Status Explanation**",
      ...bullets.map((b) => `• ${b}`),
    ].join("\n"),
    card: {
      kind: "status_explanation",
      title:
        intent === "understand_rac"
          ? isHi
            ? "RAC स्थिति की व्याख्या"
            : "Understanding RAC Status"
          : isHi
            ? "आपकी टिकट स्थिति की व्याख्या"
            : "Understanding Your Ticket Status",
      tone: booking.colorTone,
      badgeText: booking.currentStatus,
      bullets,
      knowMore,
    },
    quickReplies: getAllNavigationQuickReplies(lang, true),
  };
}

function getMainMenuTurn(
  state: ChatState,
  lang: ChatLanguage
): ChatTurnResult {
  const replyText =
    lang === "hi"
      ? `**मैं आपकी कैसे मदद कर सकता हूँ?**

नीचे से एक विकल्प चुनें, या सीधे अपना **10-अंकों का PNR नंबर** लिखें।`
      : `**How can I help you?**

Choose an option below, or enter a **10-digit PNR number** directly.`;

  return {
    nextState: {
      ...state,
      step: "main_menu",
      language: lang,
      previousStep: state.step,
    },
    replyText,
    quickReplies: getMainMenuQuickReplies(lang),
  };
}

function buildGeneralStatusGuideTurn(
  state: ChatState,
  lang: ChatLanguage
): ChatTurnResult {
  const isHi = lang === "hi";
  const bullets = isHi
    ? [
        "**CNF (Confirmed):** कन्फर्म सीट/बर्थ आवंटित; आप यात्रा कर सकते हैं।",
        "**RAC (Reservation Against Cancellation):** साझा सीट पर यात्रा संभव; पूरी बर्थ की गारंटी नहीं।",
        "**GNWL (अक्सर GLWL):** शुरुआती स्टेशनों से सामान्य प्रतीक्षा सूची; मुख्य कोटा से संबंधित।",
        "**RLWL / RLGN:** मध्यवर्ती बड़े स्टेशनों का रिमोट लोकेशन कोटा।",
        "**PQWL / RSWL / RQWL:** पूल्ड, रोडसाइड या रिक्वेस्ट कोटा की प्रतीक्षा सूची।",
        "**TQWL (पूर्व CKWL):** तत्काल प्रतीक्षा सूची; सीधे CNF होती है (RAC नहीं)।",
        "**CAN / चार्टेड WL ई-टिकट:** यात्रा के लिए मान्य नहीं।",
        "**REGRET:** यह जारी टिकट स्थिति नहीं है — सीट खोजते समय बुकिंग बंद होने का परिणाम है।",
      ]
    : [
        "**CNF (Confirmed):** Confirmed seat/berth allotted for travel.",
        "**RAC (Reservation Against Cancellation):** Shared seating allowed; full berth not guaranteed unless upgraded.",
        "**GNWL (often called GLWL):** General Waiting List from origin/major stations; primary quota.",
        "**RLWL / RLGN:** Remote Location Waiting List for major intermediate stations.",
        "**PQWL / RSWL / RQWL:** Pooled, Roadside, or Request quota waiting lists.",
        "**TQWL (formerly CKWL):** Tatkal Waiting List; upgrades directly to CNF without RAC.",
        "**CAN / Charted WL E-Ticket:** Not valid for boarding.",
        "**REGRET:** Not a ticket status — an availability search result meaning bookings are closed.",
      ];

  return {
    nextState: {
      ...state,
      step: "subview",
      previousStep: state.step,
    },
    replyText: [
      isHi ? "**भारतीय रेल टिकट स्थिति गाइड**" : "**Railway Ticket Status Guide**",
      ...bullets.map((b) => `• ${b}`),
    ].join("\n"),
    card: {
      kind: "status_explanation",
      title: isHi ? "रेलवे टिकट स्थितियां समझें" : "Understand Railway Ticket Statuses",
      tone: "neutral",
      badgeText: isHi ? "त्वरित गाइड" : "Status Guide",
      bullets,
    },
    quickReplies: [
      {
        label: isHi ? "अपनी टिकट स्थिति जांचें" : "Check My Ticket Status",
        value: "check ticket status",
        prominent: true,
      },
      ...getAllNavigationQuickReplies(lang, Boolean(state.activePnr)),
    ],
  };
}

function buildTrackedTicketsStage1Turn(
  state: ChatState,
  lang: ChatLanguage
): ChatTurnResult {
  const isHi = lang === "hi";
  const bullets = isHi
    ? [
        "आपका भाषा और सक्रिय सत्र अब **Supabase** के माध्यम से सुरक्षित रूप से सहेजा जा रहा है।",
        "पूर्ण **Opt-in PNR ट्रैकिंग**, स्टेटस इतिहास और इन-ऐप सूचनाएं **Stage 4** में सक्रिय होंगी।",
        "तब तक आप किसी भी डेमो PNR (**0000000001**–**0000000017**) की स्थिति जांच सकते हैं और वैकल्पिक ट्रेनें खोज सकते हैं।",
      ]
    : [
        "Your session and language preferences are persisted securely for your browser session.",
        "Full **opt-in PNR tracking**, status history, and the in-app notification centre will be activated in **Stage 4**.",
        "Meanwhile, check any demo PNR (**0000000001**–**0000000017**) or explore alternative trains below.",
      ];

  return {
    nextState: {
      ...state,
      step: "subview",
      previousStep: state.step,
    },
    replyText: [
      isHi ? "**मेरे ट्रैक किए गए टिकट**" : "**My Tracked Tickets**",
      ...bullets.map((b) => `• ${b}`),
    ].join("\n"),
    card: {
      kind: "status_explanation",
      title: isHi ? "मेरे ट्रैक किए गए टिकट" : "My Tracked Tickets",
      tone: "blue",
      badgeText: isHi ? "Stage 4 में पूर्ण ट्रैकिंग" : "Opt-in Tracking (Stage 4)",
      bullets,
    },
    quickReplies: [
      {
        label: isHi ? "अपनी टिकट स्थिति जांचें" : "Check My Ticket Status",
        value: "check ticket status",
        prominent: true,
      },
      ...getAllNavigationQuickReplies(lang, Boolean(state.activePnr)),
    ],
  };
}

/**
 * Handles explicit UI action buttons (Help, Change Language, Restart, Main Menu, etc.).
 */
export function runChatAction(
  state: ChatState,
  action: ChatActionType
): ChatTurnResult {
  const activeLanguage: ChatLanguage = state.language ?? "en";
  const booking = getActiveBooking(state.activePnr);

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
        ...state,
        step: "awaiting_language",
        language: null,
        activePnr: null,
        previousStep: null,
      },
      replyText: `Please choose your preferred language:\nकृपया अपनी पसंदीदा भाषा चुनें:`,
      quickReplies: LANGUAGE_PROMPT_QUICK_REPLIES,
    };
  }

  if (action === "main_menu") {
    return getMainMenuTurn(state, activeLanguage);
  }

  if (action === "enter_pnr") {
    return {
      nextState: {
        ...state,
        step: "awaiting_pnr",
        language: activeLanguage,
        previousStep: state.step,
      },
      replyText: getAskPnrMessage(activeLanguage),
      quickReplies: getDemoPnrQuickReplies(),
    };
  }

  if (action === "back") {
    if (booking && state.step !== "ticket_shown") {
      return buildTicketTurnResult(state, booking, activeLanguage);
    }
    return getMainMenuTurn(state, activeLanguage);
  }

  if ((action === "view_ticket" || action === "back_to_options") && booking) {
    return buildTicketTurnResult(state, booking, activeLanguage);
  }

  if (action === "help") {
    const quickReplies =
      state.step === "awaiting_language"
        ? LANGUAGE_PROMPT_QUICK_REPLIES
        : state.step === "main_menu"
          ? getMainMenuQuickReplies(activeLanguage)
          : state.step === "awaiting_pnr" || !booking
            ? getDemoPnrQuickReplies()
            : getContextualQuickRepliesForBooking(booking, activeLanguage);

    return {
      nextState: state,
      replyText: getHelpMessage(state.language),
      quickReplies,
    };
  }

  return getMainMenuTurn(state, activeLanguage);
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
        replyText: `Please select a language to begin: tap **English** or **हिंदी**, or type **1** or **2**.\n\nकृपया शुरू करने के लिए भाषा चुनें: **English** या **हिंदी** पर टैप करें, या **1** या **2** लिखें।`,
        quickReplies: LANGUAGE_PROMPT_QUICK_REPLIES,
      };
    }

    return getMainMenuTurn(
      {
        ...state,
        language: chosenLanguage,
        activePnr: null,
      },
      chosenLanguage
    );
  }

  const activeLanguage: ChatLanguage = state.language ?? "en";

  if (
    normalized === "main menu" ||
    normalized === "menu" ||
    trimmed === "मुख्य मेनू"
  ) {
    return runChatAction(state, "main_menu");
  }

  if (
    normalized === "back" ||
    normalized === "previous" ||
    trimmed === "पिछला विकल्प"
  ) {
    return runChatAction(state, "back");
  }

  if (
    normalized === "check ticket status" ||
    normalized === "check my ticket status" ||
    normalized === "enter another pnr" ||
    normalized === "new pnr" ||
    trimmed === "अपनी टिकट स्थिति जांचें" ||
    trimmed === "दूसरा PNR दर्ज करें"
  ) {
    return runChatAction(state, "enter_pnr");
  }

  if (
    normalized === "understand railway status" ||
    normalized === "understand railway ticket status" ||
    trimmed === "रेलवे टिकट स्थिति समझें"
  ) {
    return buildGeneralStatusGuideTurn(state, activeLanguage);
  }

  if (
    normalized === "tracked tickets" ||
    normalized === "my tracked tickets" ||
    trimmed === "मेरे ट्रैक किए गए टिकट"
  ) {
    return buildTrackedTicketsStage1Turn(state, activeLanguage);
  }

  // If user types a 10-digit PNR at any step after language selection, look it up!
  if (/^\d{10}$/.test(trimmed)) {
    const lookup = mockRailwayRepository.lookupPnr(trimmed);

    if (lookup.kind === "error") {
      const bullets =
        activeLanguage === "hi"
          ? [
              `PNR **${lookup.pnr}** का डेटा अभी प्राप्त नहीं हो सका (${lookup.errorCode})।`,
              lookup.reasonHi,
              "कृपया पुनः प्रयास करें या दूसरा डेमो PNR आज़माएं।",
            ]
          : [
              `Unable to retrieve details for PNR **${lookup.pnr}** (${lookup.errorCode}).`,
              lookup.reasonEn,
              "Please retry or choose another demonstration PNR.",
            ];
      return {
        nextState: {
          ...state,
          step: "awaiting_pnr",
          activePnr: null,
        },
        replyText: [
          activeLanguage === "hi"
            ? "**डेटा प्राप्त करने में त्रुटि**"
            : "**Unable to Retrieve PNR Details**",
          ...bullets.map((b) => `• ${b}`),
        ].join("\n"),
        card: {
          kind: "retrieval_error",
          pnr: lookup.pnr,
          errorCode: lookup.errorCode,
          title:
            activeLanguage === "hi"
              ? "PNR डेटा प्राप्त नहीं हो सका"
              : "Data Retrieval Failed",
          bullets,
        },
        quickReplies: [
          {
            label:
              activeLanguage === "hi"
                ? `पुनः प्रयास करें (${lookup.pnr})`
                : `Retry (${lookup.pnr})`,
            value: lookup.pnr,
          },
          ...getDemoPnrQuickReplies().slice(0, 3),
        ],
      };
    }

    if (lookup.kind === "not_found") {
      return {
        nextState: {
          ...state,
          step: "awaiting_pnr",
          activePnr: null,
        },
        replyText: getUnknownPnrMessage(activeLanguage),
        quickReplies: getDemoPnrQuickReplies(),
      };
    }

    return buildTicketTurnResult(
      {
        ...state,
        alternativePrefs: createDefaultAlternativePreferences(),
        reminderMinutes: null,
      },
      lookup.booking,
      activeLanguage
    );
  }

  const activeBooking = getActiveBooking(state.activePnr);

  if (
    !activeBooking &&
    (normalized === "find alternatives" ||
      normalized === "find alternative trains" ||
      trimmed === "वैकल्पिक ट्रेनें खोजें")
  ) {
    return {
      nextState: {
        ...state,
        step: "awaiting_pnr",
        previousStep: state.step,
      },
      replyText:
        activeLanguage === "hi"
          ? "**वैकल्पिक ट्रेनें खोजें**\n\nपहले अपना 10-अंकों का PNR दर्ज करें (या नीचे से एक चुनें) ताकि हम आपका मार्ग, तारीख और श्रेणी अपने आप ले सकें।"
          : "**Find Alternative Trains**\n\nEnter or pick a 10-digit PNR below so we can pre-fill your route, date, and class automatically. *(Manual search without a PNR will be added in Stage 3.)*",
      quickReplies: [
        ...getDemoPnrQuickReplies(),
        {
          label: activeLanguage === "hi" ? "मुख्य मेनू" : "Main Menu",
          value: "main menu",
        },
      ],
    };
  }

  // Handle contextual actions when a ticket is active
  if (activeBooking) {
    if (
      normalized === "back to options" ||
      normalized === "view ticket" ||
      trimmed === "टिकट विकल्पों पर वापस जाएं" ||
      trimmed === "टिकट विवरण फिर से देखें"
    ) {
      return buildTicketTurnResult(state, activeBooking, activeLanguage);
    }

    if (
      normalized === "find alternatives" ||
      normalized === "find alternative trains and routes" ||
      normalized === "find alternative journeys" ||
      normalized === "alternatives"
    ) {
      return buildAlternativesPreferencesTurn(state, activeBooking, activeLanguage);
    }

    if (normalized === "show alternatives") {
      return buildAlternativesResultsTurn(
        state,
        activeBooking,
        state.alternativePrefs,
        activeLanguage
      );
    }

    if (
      normalized === "confirmation chances" ||
      normalized === "check confirmation chances"
    ) {
      return buildConfirmationChancesTurn(state, activeBooking, activeLanguage);
    }

    if (normalized === "track pnr" || normalized === "track my pnr") {
      return buildTrackPnrTurn(state, activeBooking, activeLanguage);
    }

    if (normalized === "track train" || normalized === "track my train") {
      return buildTrackTrainTurn(state, activeBooking, activeLanguage);
    }

    if (
      normalized === "arrival reminder" ||
      normalized === "set arrival reminder"
    ) {
      return buildArrivalReminderTurn(state, activeBooking, activeLanguage);
    }

    if (normalized === "reminder 15" || normalized === "15") {
      return buildArrivalReminderTurn(state, activeBooking, activeLanguage, 15);
    }

    if (normalized === "reminder 30" || normalized === "30") {
      return buildArrivalReminderTurn(state, activeBooking, activeLanguage, 30);
    }

    if (
      normalized === "reservation chart" ||
      normalized === "view reservation chart" ||
      normalized === "vacant seats" ||
      normalized === "see vacant seats"
    ) {
      return buildReservationChartTurn(state, activeBooking, activeLanguage);
    }

    if (
      normalized === "compare wl types" ||
      normalized === "wl types"
    ) {
      return buildContextualSubActionTurn(
        state,
        activeBooking,
        activeLanguage,
        "compare_wl_types"
      );
    }

    if (
      normalized === "understand status" ||
      normalized === "understand my ticket status"
    ) {
      return buildContextualSubActionTurn(
        state,
        activeBooking,
        activeLanguage,
        "understand_status"
      );
    }

    if (normalized === "understand rac") {
      return buildContextualSubActionTurn(
        state,
        activeBooking,
        activeLanguage,
        "understand_rac"
      );
    }

    if (normalized === "what should i do") {
      return buildContextualSubActionTurn(
        state,
        activeBooking,
        activeLanguage,
        "what_should_i_do"
      );
    }

    if (
      normalized === "refund process" ||
      normalized === "understand refund process"
    ) {
      return buildContextualSubActionTurn(
        state,
        activeBooking,
        activeLanguage,
        "refund_process"
      );
    }

    if (
      normalized === "cancellation status" ||
      normalized === "view cancellation status"
    ) {
      return buildContextualSubActionTurn(
        state,
        activeBooking,
        activeLanguage,
        "cancellation_status"
      );
    }

    if (
      normalized === "coach berth" ||
      normalized === "view coach and berth details"
    ) {
      return buildContextualSubActionTurn(
        state,
        activeBooking,
        activeLanguage,
        "coach_berth"
      );
    }

    if (
      normalized === "journey details" ||
      normalized === "view journey details"
    ) {
      return buildContextualSubActionTurn(
        state,
        activeBooking,
        activeLanguage,
        "journey_details"
      );
    }
  }

  // Validate PNR strictly as a string so leading zeros are never lost.
  if (!isValidPnrFormat(trimmed)) {
    return {
      nextState: state,
      replyText: getInvalidPnrFormatMessage(activeLanguage),
      quickReplies: activeBooking
        ? getContextualQuickRepliesForBooking(activeBooking, activeLanguage)
        : state.step === "main_menu"
          ? getMainMenuQuickReplies(activeLanguage)
          : getDemoPnrQuickReplies(),
    };
  }

  return {
    nextState: state,
    replyText: getUnknownPnrMessage(activeLanguage),
    quickReplies: getDemoPnrQuickReplies(),
  };
}
