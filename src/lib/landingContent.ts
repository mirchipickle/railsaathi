export type SiteLanguage = "en" | "hi";

export interface BenefitItem {
  id: "understand" | "informed" | "alternatives";
  title: string;
  status: string;
  description: string;
}

export interface CommandItem {
  command: string;
  result: string;
}

export interface RoadmapGroup {
  phase: string;
  state: string;
  isCurrent: boolean;
  items: string[];
}

export interface LandingCopy {
  logoSubtitle: string;
  bannerBadge: string;
  bannerText: string;
  nav: {
    benefits: string;
    howToTry: string;
    roadmap: string;
    apiHealth: string;
    startChat: string;
  };
  hero: {
    badgePrimary: string;
    badgeSecondary: string;
    headlineLine1: string;
    headlineLine2: string;
    intro: string;
    disclaimer: string;
    primaryCta: string;
    secondaryCta: string;
  };
  preview: {
    title: string;
    subtitle: string;
    badge: string;
    userGreeting: string;
    botMenu: string;
    userChoice: string;
    botReply: string;
  };
  benefitsSection: {
    eyebrow: string;
    heading: string;
    subheading: string;
    items: BenefitItem[];
  };
  testingSection: {
    eyebrow: string;
    heading: string;
    intro: string;
    noticeTitle: string;
    noticeBody: string;
    commandsTitle: string;
    commands: CommandItem[];
    tryNowCta: string;
    fallbackNotePrefix: string;
    fallbackNoteSuffix: string;
  };
  roadmapSection: {
    heading: string;
    subheading: string;
    groups: RoadmapGroup[];
  };
  footer: {
    prototypeNote: string;
    healthLabel: string;
  };
}

export const LANDING_COPY: Record<SiteLanguage, LandingCopy> = {
  en: {
    logoSubtitle: "Ticket Companion",
    bannerBadge: "Educational Prototype • V2",
    bannerText:
      "Dual-mode railway decision assistant: Demo Mode (simulated data) & Real Journey Mode (manually entered, user-verified data — no live IRCTC API).",
    nav: {
      benefits: "Benefits",
      howToTry: "Try Demo",
      roadmap: "Roadmap",
      apiHealth: "API Health",
      startChat: "Start Chat",
    },
    hero: {
      badgePrimary: "Bilingual Conversational Web App",
      badgeSecondary: "V2 • Demo & Real Modes",
      headlineLine1: "Less uncertainty.",
      headlineLine2: "Better travel decisions.",
      intro:
        "RailSaathi V2 is a bilingual English and Hindi decision assistant for Indian railway passengers. Compare alternatives by group fare, seat availability, total budget, and arrival deadlines—in Demo Mode (simulated) or Real Journey Mode (manually entered from IRCTC/NTES).",
      disclaimer:
        "This is an educational conversational web prototype using simulated railway data, not an official WhatsApp or IRCTC service.",
      primaryCta: "Start Chat",
      secondaryCta: "See What's Live vs Planned",
    },
    preview: {
      title: "RailSaathi Web Chat Preview",
      subtitle: "Illustrative Phase 1.1 conversation",
      badge: "Demo Data",
      userGreeting: "English (1)",
      botMenu:
        "Enter a 10-digit PNR number (demo PNRs: 0000000001 to 0000000016).",
      userChoice: "0000000001",
      botReply:
        "12760 Charminar Express (HYB → MAS) • 3A\nBooking: GNWL 25 | Current: GNWL 12\nYour waiting list position improved. Tap Find Alternatives or Track My PNR.",
    },
    benefitsSection: {
      eyebrow: "Why RailSaathi",
      heading: "Built around three passenger needs",
      subheading:
        "Designed to reduce waitlisted travel stress, clarify ticket statuses in concise bullet cards, and surface backup options in simple language.",
      items: [
        {
          id: "understand",
          title: "Understand your ticket",
          status: "16 demo PNR scenarios live in Phase 1.1",
          description:
            "Clear, jargon-free explanations of WL, GNWL, RLWL, RLGN, PQWL, TQWL, RQWL, RSWL, RAC, CNF, and mixed bookings in English and Hindi.",
        },
        {
          id: "informed",
          title: "Stay informed",
          status: "Foreground reminder & tracking previews ready",
          description:
            "Simulated PNR/train tracking previews, mock reservation chart status, and 15/30-minute foreground arrival reminder preferences.",
        },
        {
          id: "alternatives",
          title: "Explore alternatives",
          status: "Simulated alternative discovery live in Phase 1.1",
          description:
            "Preference-based backup trains across classes, nearby stations, alternate dates, and connecting routes with side-by-side comparison.",
        },
      ],
    },
    testingSection: {
      eyebrow: "Try Phase 1.1 Now",
      heading: "How to try the RailSaathi web chat",
      intro:
        "Click Start Chat to open the conversational web interface directly in your browser. Explore all 16 simulated PNR scenarios with no external setup required.",
      noticeTitle: "Simulated Railway Data Only",
      noticeBody:
        "This educational prototype does not connect to IRCTC, live railway APIs, or WhatsApp. Real PNR numbers are never stored or transmitted—only demonstration PNRs 0000000001 to 0000000016 are supported.",
      commandsTitle: "What you can try inside /chat",
      commands: [
        {
          command: "English / हिंदी (or 1 / 2)",
          result:
            "Select your preferred conversation language using buttons or by typing 1 or 2.",
        },
        {
          command: "0000000001 – 0000000016",
          result:
            "Inspect 16 simulated scenarios: GNWL, WL, RAC, charted WL (e-ticket & counter), CNF, mixed (charted & un-charted), retrieval error, RLWL, RLGN, PQWL, TQWL, RSWL, CAN, and RQWL.",
        },
        {
          command: "Find Alternatives",
          result:
            "Select travel flexibility preferences, compare simulated routes, and open IRCTC to book.",
        },
        {
          command: "Track / Chart / Reminder",
          result:
            "Preview simulated tracking, view mock reservation charts, or test a 15/30-min foreground arrival reminder.",
        },
      ],
      tryNowCta: "Start Chat Now",
      fallbackNotePrefix:
        "Leading zeros are preserved during 10-digit PNR validation — try entering ",
      fallbackNoteSuffix: " (or 0000000001–0000000016) inside the chat.",
    },
    roadmapSection: {
      heading: "Development Scope & Next Phases",
      subheading:
        "We are building RailSaathi step by step so each layer is tested, transparent, and reliable.",
      groups: [
        {
          phase: "Phase 1.1 (Current)",
          state: "Live Now",
          isCurrent: true,
          items: [
            "Compact color-coded ticket cards (Green CNF, Blue RAC, Amber WL, Red CAN/Charted WL)",
            "16 simulated PNR scenarios (0000000001–0000000016) & status-driven quick actions",
            "Conversational alternative discovery, flexibility preferences, and side-by-side comparison",
            "Honest confirmation-chance guardrails, simulated tracking/chart previews & 15/30m foreground reminder",
          ],
        },
        {
          phase: "Later Development Phases",
          state: "Planned",
          isCurrent: false,
          items: [
            "Phase 2: Persistent sessions, preferences & PNR records in Supabase",
            "Phase 3: Authorized live railway data, real-time tracking & background notifications",
            "Phase 4: Historical confirmation probability modeling & full alternative recommendations",
            "Verified passenger alert channels with explicit user opt-in",
          ],
        },
      ],
    },
    footer: {
      prototypeNote:
        "RailSaathi Phase 1.1 • Conversational web prototype using simulated railway data. Not an official WhatsApp or IRCTC service.",
      healthLabel: "Health endpoint:",
    },
  },
  hi: {
    logoSubtitle: "रेल टिकट साथी",
    bannerBadge: "शैक्षणिक प्रोटोटाइप • Phase 1.1",
    bannerText:
      "डेमो रेलवे डेटा पर आधारित संवादात्मक वेब प्रोटोटाइप — आधिकारिक WhatsApp या IRCTC सेवा नहीं।",
    nav: {
      benefits: "मुख्य लाभ",
      howToTry: "डेमो आज़माएं",
      roadmap: "रोडमैप",
      apiHealth: "API स्वास्थ्य",
      startChat: "चैट शुरू करें",
    },
    hero: {
      badgePrimary: "द्विभाषी संवादात्मक वेब ऐप",
      badgeSecondary: "Phase 1.1 • डेमो मोड",
      headlineLine1: "कम अनिश्चितता।",
      headlineLine2: "बेहतर यात्रा निर्णय।",
      intro:
        "रेलसाथी भारतीय रेल यात्रियों के लिए एक द्विभाषी (English और हिंदी) संवादात्मक वेब सहायक है। कॉम्पैक्ट कार्ड में WL, RLWL, PQWL, TQWL, RQWL, RAC, CNF और मिश्रित टिकट स्थिति समझें और डेमो वैकल्पिक ट्रेनें खोजें।",
      disclaimer:
        "यह डेमो रेलवे डेटा का उपयोग करने वाला एक शैक्षणिक संवादात्मक वेब प्रोटोटाइप है, कोई आधिकारिक WhatsApp या IRCTC सेवा नहीं।",
      primaryCta: "चैट शुरू करें",
      secondaryCta: "मौजूदा और आगामी सुविधाएं देखें",
    },
    preview: {
      title: "रेलसाथी वेब चैट प्रीव्यू",
      subtitle: "Phase 1.1 चैट प्रवाह का उदाहरण",
      badge: "डेमो डेटा",
      userGreeting: "हिंदी (2)",
      botMenu:
        "10-अंकों का PNR दर्ज करें (डेमो PNR: 0000000001 से 0000000016)।",
      userChoice: "0000000001",
      botReply:
        "12760 चारमीनार एक्सप्रेस (HYB → MAS) • 3A\nबुकिंग: GNWL 25 | वर्तमान: GNWL 12\nआपकी स्थिति में सुधार हुआ है। वैकल्पिक ट्रेनें देखें।",
    },
    benefitsSection: {
      eyebrow: "रेलसाथी क्यों",
      heading: "यात्रियों की तीन मुख्य जरूरतों के लिए निर्मित",
      subheading:
        "वेटिंग टिकट की चिंता कम करने, संक्षिप्त बुलेट कार्ड में स्थिति समझाने और बैकअप विकल्प दिखाने के लिए डिज़ाइन किया गया।",
      items: [
        {
          id: "understand",
          title: "अपना टिकट समझें",
          status: "Phase 1.1 में 16 डेमो PNR परिदृश्य लाइव",
          description:
            "English और हिंदी में WL, GNWL, RLWL, RLGN, PQWL, TQWL, RQWL, RSWL, RAC, CNF और मिश्रित बुकिंग की सरल और स्पष्ट व्याख्या।",
        },
        {
          id: "informed",
          title: "समय पर जानकारी पाएं",
          status: "रिमाइंडर व ट्रैकिंग झलक उपलब्ध",
          description:
            "डेमो ट्रेन/PNR ट्रैकिंग झलक, मॉक रिजर्वेशन चार्ट स्थिति और 15/30-मिनट फोरग्राउंड आगमन रिमाइंडर प्राथमिकता।",
        },
        {
          id: "alternatives",
          title: "बेहतर विकल्प खोजें",
          status: "Phase 1.1 में डेमो वैकल्पिक खोज लाइव",
          description:
            "प्राथमिकताओं के आधार पर अन्य श्रेणियों, नजदीकी स्टेशनों, वैकल्पिक तारीखों और कनेक्टिंग ट्रेनों की तुलना।",
        },
      ],
    },
    testingSection: {
      eyebrow: "Phase 1.1 अभी आज़माएं",
      heading: "रेलसाथी वेब चैट कैसे आज़माएं",
      intro:
        "सीधे अपने ब्राउज़र में संवादात्मक वेब इंटरफ़ेस खोलने के लिए 'चैट शुरू करें' पर क्लिक करें। सभी 16 डेमो PNR परिदृश्य बिना किसी बाहरी सेटअप के जांचें।",
      noticeTitle: "केवल डेमो रेलवे डेटा",
      noticeBody:
        "यह शैक्षणिक प्रोटोटाइप IRCTC, लाइव रेलवे API या WhatsApp से जुड़ा नहीं है। कोई वास्तविक PNR सेव या भेजा नहीं जाता — केवल डेमो PNR 0000000001 से 0000000016 समर्थित हैं।",
      commandsTitle: "/chat में आप क्या आज़मा सकते हैं",
      commands: [
        {
          command: "English / हिंदी (या 1 / 2)",
          result:
            "बटन दबाकर या 1 / 2 लिखकर अपनी पसंदीदा भाषा चुनें।",
        },
        {
          command: "0000000001 – 0000000016",
          result:
            "16 डेमो स्थितियां देखें: GNWL, WL, RAC, चार्ट के बाद WL (ई-टिकट व काउंटर), CNF, मिश्रित (चार्ट के पहले/बाद), त्रुटि, RLWL, RLGN, PQWL, TQWL, RSWL, CAN व RQWL।",
        },
        {
          command: "वैकल्पिक ट्रेनें खोजें",
          result:
            "यात्रा लचीलापन चुनें, डेमो विकल्पों की तुलना करें और बुकिंग के लिए IRCTC खोलें।",
        },
        {
          command: "ट्रैकिंग / चार्ट / रिमाइंडर",
          result:
            "डेमो ट्रेन ट्रैकिंग झलक, मॉक चार्ट देखें या 15/30 मिनट का फोरग्राउंड अलार्म टेस्ट करें।",
        },
      ],
      tryNowCta: "अभी चैट शुरू करें",
      fallbackNotePrefix:
        "10-अंकों की PNR जांच के दौरान शुरुआती शून्य सुरक्षित रहते हैं — चैट में ",
      fallbackNoteSuffix: " (या 0000000001–0000000016) दर्ज करके देखें।",
    },
    roadmapSection: {
      heading: "विकास दायरा और अगले चरण",
      subheading:
        "हम रेलसाथी को चरणबद्ध तरीके से बना रहे हैं ताकि हर हिस्सा विश्वसनीय, पारदर्शी और परीक्षित हो।",
      groups: [
        {
          phase: "Phase 1.1 (वर्तमान)",
          state: "अभी लाइव",
          isCurrent: true,
          items: [
            "रंग-कोडित कॉम्पैक्ट टिकट कार्ड (हरा CNF, नीला RAC, पीला WL, लाल CAN/चार्टेड WL)",
            "16 डेमो PNR परिदृश्य (0000000001–0000000016) और स्थिति-आधारित त्वरित विकल्प",
            "संवादात्मक वैकल्पिक ट्रेन खोज, लचीलापन प्राथमिकताएं और साइड-बाई-साइड तुलना",
            "बिना अनुमानित % के ईमानदार कन्फर्मेशन मार्गदर्शन, डेमो ट्रैकिंग/चार्ट और 15/30m फोरग्राउंड रिमाइंडर",
          ],
        },
        {
          phase: "आगामी विकास चरण",
          state: "योजनाबद्ध",
          isCurrent: false,
          items: [
            "Phase 2: Supabase के साथ स्थायी सत्र, प्राथमिकताएं और PNR रिकॉर्ड",
            "Phase 3: अधिकृत लाइव रेलवे डेटा, रीयल-टाइम ट्रैकिंग और बैकग्राउंड सूचनाएं",
            "Phase 4: ऐतिहासिक कन्फर्मेशन मॉडलिंग और पूर्ण वैकल्पिक अनुशंसाएं",
            "स्पष्ट उपयोगकर्ता सहमति के साथ सत्यापित यात्री अलर्ट चैनल",
          ],
        },
      ],
    },
    footer: {
      prototypeNote:
        "रेलसाथी Phase 1.1 • डेमो रेलवे डेटा पर आधारित संवादात्मक वेब प्रोटोटाइप। आधिकारिक WhatsApp या IRCTC सेवा नहीं।",
      healthLabel: "हेल्थ एंडपॉइंट:",
    },
  },
};
