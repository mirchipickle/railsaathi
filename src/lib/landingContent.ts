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
    testChatbot: string;
    roadmap: string;
    apiHealth: string;
  };
  hero: {
    badgePrimary: string;
    badgeSecondary: string;
    headlineLine1: string;
    headlineLine2: string;
    intro: string;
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
    bannerBadge: "Educational Prototype • v0.1",
    bannerText:
      "Uses simulated railway data only — not affiliated with IRCTC or Indian Railways.",
    nav: {
      benefits: "Benefits",
      testChatbot: "Test Chatbot",
      roadmap: "Roadmap",
      apiHealth: "API Health",
    },
    hero: {
      badgePrimary: "WhatsApp Decision Assistant",
      badgeSecondary: "Version 0.1 Foundation",
      headlineLine1: "Less uncertainty.",
      headlineLine2: "Better travel decisions.",
      intro:
        "RailSaathi is a bilingual English and Hindi WhatsApp-based decision assistant designed for Indian railway passengers holding waitlisted and RAC tickets. Instead of refreshing PNR apps repeatedly and guessing railway rules, passengers get calm, clear guidance in one familiar chat.",
      primaryCta: "How to Test on WhatsApp",
      secondaryCta: "See What's Live vs Planned",
    },
    preview: {
      title: "RailSaathi WhatsApp Preview",
      subtitle: "Illustrative v0.1 chat flow",
      badge: "Mock Data",
      userGreeting: "Hi",
      botMenu:
        "Namaste!\n\nWelcome to RailSaathi\nLess uncertainty. Better travel decisions.\n\nPlease select your preferred language:\n1. English\n2. हिंदी",
      userChoice: "1",
      botReply:
        "Welcome to RailSaathi!\nI can help you understand your waitlisted or RAC ticket and explore your travel options.\nTicket tracking will be available in the next development phase.",
    },
    benefitsSection: {
      eyebrow: "Why RailSaathi",
      heading: "Built around three passenger needs",
      subheading:
        "Designed to reduce waitlisted travel stress, eliminate repeated manual checking, and clarify backup options in simple language.",
      items: [
        {
          id: "understand",
          title: "Understand your ticket",
          status: "Foundations in v0.1 • Rules coming next",
          description:
            "Clear, jargon-free explanations of WL, PQWL, RLWL, and RAC ticket rules so you know exactly where you stand.",
        },
        {
          id: "informed",
          title: "Stay informed",
          status: "Coming in a later development phase",
          description:
            "Proactive WhatsApp notifications when your simulated ticket status changes and timely journey milestone reminders before chart preparation.",
        },
        {
          id: "alternatives",
          title: "Explore alternatives",
          status: "Coming in a later development phase",
          description:
            "Actionable backup suggestions across nearby boarding stations, alternative trains, travel classes, and nearby dates before it gets too late.",
        },
      ],
    },
    testingSection: {
      eyebrow: "Testing Version 0.1",
      heading: "How to test the WhatsApp chatbot",
      intro:
        "Version 0.1 runs statelessly via Twilio WhatsApp Sandbox once the app is connected to a public HTTPS URL (covered in the project README). Send any of the supported messages on the right to verify the onboarding flow.",
      noticeTitle: "Educational Prototype Notice",
      noticeBody:
        "RailSaathi is a Product Management educational prototype. All upcoming railway schedules, PNR statuses, and alerts use simulated mock data—never real IRCTC passenger data.",
      commandsTitle: "Supported WhatsApp Commands (v0.1)",
      commands: [
        {
          command: "Hi / Hello / Namaste / START",
          result:
            "Receives the RailSaathi welcome greeting and asks you to choose English (1) or हिंदी (2).",
        },
        {
          command: "1",
          result:
            "Displays the English introduction and clearly states that ticket tracking is coming in the next phase.",
        },
        {
          command: "2",
          result:
            "Displays the Hindi introduction and educational prototype notice.",
        },
        {
          command: "HELP",
          result:
            "Shows a bilingual summary of all supported commands and upcoming features.",
        },
      ],
      fallbackNotePrefix:
        "Any unrecognized message receives a friendly bilingual prompt guiding the passenger back to ",
      fallbackNoteSuffix: ".",
    },
    roadmapSection: {
      heading: "Development Scope & Next Phases",
      subheading:
        "We are building RailSaathi step by step so each layer is tested and reliable.",
      groups: [
        {
          phase: "Version 0.1 (Current)",
          state: "Live Now",
          isCurrent: true,
          items: [
            "Product landing page & educational prototype disclosures",
            "Twilio WhatsApp webhook (/api/whatsapp) with signature verification",
            "Stateless English & Hindi greeting, menu, HELP, and fallback replies",
            "Health-check endpoint (/api/health) & automated test suite",
          ],
        },
        {
          phase: "Later Development Phases",
          state: "Planned",
          isCurrent: false,
          items: [
            "Persistent language preference & conversation sessions in Supabase",
            "Simulated PNR tracking & plain-language WL / RAC status explanations",
            "Proactive status-change alerts & journey milestone reminders",
            "Simulated alternative trains, nearby stations, classes, and dates",
          ],
        },
      ],
    },
    footer: {
      prototypeNote:
        "RailSaathi v0.1 • Educational Prototype using simulated railway data.",
      healthLabel: "Health endpoint:",
    },
  },
  hi: {
    logoSubtitle: "रेल टिकट साथी",
    bannerBadge: "शैक्षणिक प्रोटोटाइप • v0.1",
    bannerText:
      "केवल डेमो रेलवे डेटा का उपयोग — IRCTC या भारतीय रेलवे से संबद्ध नहीं।",
    nav: {
      benefits: "मुख्य लाभ",
      testChatbot: "चैटबॉट टेस्ट",
      roadmap: "रोडमैप",
      apiHealth: "API स्वास्थ्य",
    },
    hero: {
      badgePrimary: "WhatsApp यात्रा निर्णय सहायक",
      badgeSecondary: "संस्करण 0.1 आधार",
      headlineLine1: "कम अनिश्चितता।",
      headlineLine2: "बेहतर यात्रा निर्णय।",
      intro:
        "रेलसाथी वेटिंग लिस्ट (WL) और RAC टिकट वाले भारतीय रेल यात्रियों के लिए एक द्विभाषी (English और हिंदी) WhatsApp निर्णय सहायक है। बार-बार PNR स्टेटस जांचने और कठिन नियमों में उलझने के बजाय, यात्रियों को एक परिचित चैट में सरल और स्पष्ट मार्गदर्शन मिलता है।",
      primaryCta: "WhatsApp पर टेस्ट कैसे करें",
      secondaryCta: "मौजूदा और आगामी सुविधाएं देखें",
    },
    preview: {
      title: "रेलसाथी WhatsApp प्रीव्यू",
      subtitle: "v0.1 चैट प्रवाह का उदाहरण",
      badge: "डेमो डेटा",
      userGreeting: "Namaste",
      botMenu:
        "Namaste!\n\nWelcome to RailSaathi\nLess uncertainty. Better travel decisions.\n\nकृपया अपनी पसंदीदा भाषा चुनें:\n1. English\n2. हिंदी",
      userChoice: "2",
      botReply:
        "रेलसाथी में आपका स्वागत है!\nमैं आपके वेटिंग लिस्ट या RAC टिकट की स्थिति समझने और यात्रा के दूसरे विकल्प खोजने में आपकी मदद करूँगा।\nटिकट ट्रैकिंग अगले चरण में उपलब्ध होगी।",
    },
    benefitsSection: {
      eyebrow: "रेलसाथी क्यों",
      heading: "यात्रियों की तीन मुख्य जरूरतों के लिए निर्मित",
      subheading:
        "वेटिंग टिकट की चिंता कम करने, बार-बार जांच से बचाने और सरल भाषा में यात्रा विकल्प समझाने के लिए डिज़ाइन किया गया।",
      items: [
        {
          id: "understand",
          title: "अपना टिकट समझें",
          status: "v0.1 आधार तैयार • नियम अगले चरण में",
          description:
            "WL, PQWL, RLWL और RAC टिकट नियमों की सरल और स्पष्ट व्याख्या, ताकि आप जान सकें कि आपकी टिकट की वास्तविक स्थिति क्या है।",
        },
        {
          id: "informed",
          title: "समय पर जानकारी पाएं",
          status: "आगामी विकास चरण में उपलब्ध",
          description:
            "डेमो टिकट स्थिति बदलने पर सक्रिय WhatsApp सूचनाएं और चार्ट बनने से पहले समय पर यात्रा अनुस्मारक।",
        },
        {
          id: "alternatives",
          title: "बेहतर विकल्प खोजें",
          status: "आगामी विकास चरण में उपलब्ध",
          description:
            "देरी होने से पहले नजदीकी बोर्डिंग स्टेशनों, वैकल्पिक ट्रेनों, यात्रा श्रेणियों और आसपास की तारीखों के व्यावहारिक सुझाव।",
        },
      ],
    },
    testingSection: {
      eyebrow: "संस्करण 0.1 परीक्षण",
      heading: "WhatsApp चैटबॉट को कैसे टेस्ट करें",
      intro:
        "पब्लिक HTTPS URL से जुड़ने के बाद संस्करण 0.1 Twilio WhatsApp Sandbox के माध्यम से स्टेटलेस रूप में चलता है (विवरण README में है)। ऑनबोर्डिंग प्रवाह जांचने के लिए दाईं ओर दिए गए कोई भी संदेश भेजें।",
      noticeTitle: "शैक्षणिक प्रोटोटाइप सूचना",
      noticeBody:
        "रेलसाथी एक प्रोडक्ट मैनेजमेंट शैक्षणिक प्रोटोटाइप है। सभी आगामी ट्रेन शेड्यूल, PNR स्टेटस और अलर्ट केवल डेमो डेटा का उपयोग करते हैं — वास्तविक IRCTC यात्री डेटा का नहीं।",
      commandsTitle: "समर्थित WhatsApp कमांड (v0.1)",
      commands: [
        {
          command: "Hi / Hello / Namaste / START",
          result:
            "रेलसाथी का स्वागत संदेश दिखाता है और English (1) या हिंदी (2) चुनने के लिए कहता है।",
        },
        {
          command: "1",
          result:
            "अंग्रेजी परिचय दिखाता है और बताता है कि टिकट ट्रैकिंग अगले चरण में आएगी।",
        },
        {
          command: "2",
          result:
            "हिंदी परिचय और शैक्षणिक प्रोटोटाइप की जानकारी दिखाता है।",
        },
        {
          command: "HELP",
          result:
            "सभी समर्थित कमांड और आगामी सुविधाओं का द्विभाषी सारांश दिखाता है।",
        },
      ],
      fallbackNotePrefix:
        "कोई भी अनपेक्षित संदेश भेजने पर यात्री को एक सरल द्विभाषी उत्तर मिलता है जो ",
      fallbackNoteSuffix: " चुनने का मार्गदर्शन करता है।",
    },
    roadmapSection: {
      heading: "विकास दायरा और अगले चरण",
      subheading:
        "हम रेलसाथी को चरणबद्ध तरीके से बना रहे हैं ताकि हर हिस्सा विश्वसनीय और परीक्षित हो।",
      groups: [
        {
          phase: "संस्करण 0.1 (वर्तमान)",
          state: "अभी लाइव",
          isCurrent: true,
          items: [
            "प्रोडक्ट लैंडिंग पेज और शैक्षणिक प्रोटोटाइप प्रकटीकरण",
            "सिग्नेचर सत्यापन के साथ Twilio WhatsApp वेबहुक (/api/whatsapp)",
            "स्टेटलेस English और हिंदी स्वागत, मेनू, HELP और फ़ॉलबैक उत्तर",
            "हेल्थ-चेक एंडपॉइंट (/api/health) और स्वचालित टेस्ट सूट",
          ],
        },
        {
          phase: "आगामी विकास चरण",
          state: "योजनाबद्ध",
          isCurrent: false,
          items: [
            "Supabase में स्थायी भाषा प्राथमिकता और चैट सत्र",
            "डेमो PNR ट्रैकिंग और WL / RAC स्थिति की सरल व्याख्या",
            "सक्रिय स्टेटस बदलाव अलर्ट और यात्रा अनुस्मारक",
            "डेमो वैकल्पिक ट्रेनें, नजदीकी स्टेशन, श्रेणियां और तारीखें",
          ],
        },
      ],
    },
    footer: {
      prototypeNote:
        "रेलसाथी v0.1 • डेमो रेलवे डेटा पर आधारित शैक्षणिक प्रोटोटाइप।",
      healthLabel: "हेल्थ एंडपॉइंट:",
    },
  },
};
