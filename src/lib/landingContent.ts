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
    bannerBadge: "Educational Prototype • Phase 1",
    bannerText:
      "Conversational web prototype using simulated railway data — not an official WhatsApp or IRCTC service.",
    nav: {
      benefits: "Benefits",
      howToTry: "Try Demo",
      roadmap: "Roadmap",
      apiHealth: "API Health",
      startChat: "Start Chat",
    },
    hero: {
      badgePrimary: "Bilingual Conversational Web App",
      badgeSecondary: "Phase 1 • Demo Mode",
      headlineLine1: "Less uncertainty.",
      headlineLine2: "Better travel decisions.",
      intro:
        "RailSaathi is a bilingual English and Hindi conversational web assistant for Indian railway passengers holding waitlisted (WL) and RAC tickets. Understand your ticket status clearly and decide what to do next in a familiar chat interface.",
      disclaimer:
        "This is an educational conversational web prototype using simulated railway data, not an official WhatsApp or IRCTC service.",
      primaryCta: "Start Chat",
      secondaryCta: "See What's Live vs Planned",
    },
    preview: {
      title: "RailSaathi Web Chat Preview",
      subtitle: "Illustrative Phase 1 conversation",
      badge: "Demo Data",
      userGreeting: "English (1)",
      botMenu:
        "Please enter a 10-digit PNR number (for example, demo PNR 0000000001).",
      userChoice: "0000000001",
      botReply:
        "Train 12952 (Demo) • Status: WL 14\n14 passengers ahead in this simulated queue. Final berth allotment happens at chart preparation.",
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
          status: "Demo WL explanation live in Phase 1",
          description:
            "Clear, jargon-free explanations of waitlisted (WL) and RAC ticket status in English and Hindi so you know where you stand.",
        },
        {
          id: "informed",
          title: "Stay informed",
          status: "Coming in a later phase",
          description:
            "Simulated ticket-status tracking and timely journey milestone reminders before chart preparation.",
        },
        {
          id: "alternatives",
          title: "Explore alternatives",
          status: "Coming in a later phase",
          description:
            "Backup suggestions across nearby boarding stations, alternative trains, travel classes, and nearby dates before it gets too late.",
        },
      ],
    },
    testingSection: {
      eyebrow: "Try Phase 1 Now",
      heading: "How to try the RailSaathi web chat",
      intro:
        "Click Start Chat to open the WhatsApp-inspired conversational web interface directly in your browser. No external messaging setup or Twilio credentials are required.",
      noticeTitle: "Simulated Railway Data Only",
      noticeBody:
        "This educational prototype does not connect to IRCTC, live railway APIs, or WhatsApp. Real PNR numbers are never stored or transmitted—only demonstration PNR 0000000001 is supported in Phase 1.",
      commandsTitle: "What you can try inside /chat",
      commands: [
        {
          command: "English / हिंदी (or 1 / 2)",
          result:
            "Select your preferred conversation language using buttons or by typing 1 or 2.",
        },
        {
          command: "0000000001",
          result:
            "Displays a clearly labelled sample waitlisted ticket (WL 14) and a plain-language explanation.",
        },
        {
          command: "Help",
          result:
            "Shows step-by-step guidance in your chosen language without losing your place.",
        },
        {
          command: "Change Language / Restart",
          result:
            "Switch between English and हिंदी anytime or start a fresh conversation.",
        },
      ],
      tryNowCta: "Start Chat Now",
      fallbackNotePrefix:
        "Leading zeros are preserved during 10-digit PNR validation — try entering ",
      fallbackNoteSuffix: " inside the chat.",
    },
    roadmapSection: {
      heading: "Development Scope & Next Phases",
      subheading:
        "We are building RailSaathi step by step so each layer is tested and reliable.",
      groups: [
        {
          phase: "Phase 1 (Current)",
          state: "Live Now",
          isCurrent: true,
          items: [
            "Mobile-first WhatsApp-inspired web chat interface (/chat)",
            "Bilingual English & हिंदी onboarding (buttons or 1 / 2 input)",
            "String-safe 10-digit PNR validation with demo PNR 0000000001",
            "Working Help, Change Language, and Restart Conversation actions",
          ],
        },
        {
          phase: "Later Development Phases",
          state: "Planned",
          isCurrent: false,
          items: [
            "Persistent sessions & language preferences with Supabase",
            "Expanded simulated PNR scenarios (RAC, confirmed, high WL)",
            "Journey milestone reminders & simulated status-change alerts",
            "Simulated alternative trains, nearby stations, classes, and dates",
          ],
        },
      ],
    },
    footer: {
      prototypeNote:
        "RailSaathi Phase 1 • Conversational web prototype using simulated railway data. Not an official WhatsApp or IRCTC service.",
      healthLabel: "Health endpoint:",
    },
  },
  hi: {
    logoSubtitle: "रेल टिकट साथी",
    bannerBadge: "शैक्षणिक प्रोटोटाइप • Phase 1",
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
      badgeSecondary: "Phase 1 • डेमो मोड",
      headlineLine1: "कम अनिश्चितता।",
      headlineLine2: "बेहतर यात्रा निर्णय।",
      intro:
        "रेलसाथी वेटिंग लिस्ट (WL) और RAC टिकट वाले भारतीय रेल यात्रियों के लिए एक द्विभाषी (English और हिंदी) संवादात्मक वेब सहायक है। एक परिचित चैट अनुभव में अपनी टिकट स्थिति को स्पष्ट रूप से समझें और अगला सही कदम तय करें।",
      disclaimer:
        "यह डेमो रेलवे डेटा का उपयोग करने वाला एक शैक्षणिक संवादात्मक वेब प्रोटोटाइप है, कोई आधिकारिक WhatsApp या IRCTC सेवा नहीं।",
      primaryCta: "चैट शुरू करें",
      secondaryCta: "मौजूदा और आगामी सुविधाएं देखें",
    },
    preview: {
      title: "रेलसाथी वेब चैट प्रीव्यू",
      subtitle: "Phase 1 चैट प्रवाह का उदाहरण",
      badge: "डेमो डेटा",
      userGreeting: "हिंदी (2)",
      botMenu:
        "कृपया अपना 10-अंकों का PNR नंबर दर्ज करें (उदाहरण: डेमो PNR 0000000001)।",
      userChoice: "0000000001",
      botReply:
        "ट्रेन 12952 (डेमो) • स्थिति: WL 14\nइस डेमो कतार में आपसे पहले 14 यात्री हैं। अंतिम सीट आवंटन चार्ट बनने पर होता है।",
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
          status: "Phase 1 में डेमो WL व्याख्या लाइव",
          description:
            "English और हिंदी में वेटिंग लिस्ट (WL) और RAC टिकट स्थिति की सरल और स्पष्ट व्याख्या, ताकि आप अपनी वास्तविक स्थिति समझ सकें।",
        },
        {
          id: "informed",
          title: "समय पर जानकारी पाएं",
          status: "आगामी चरण में उपलब्ध",
          description:
            "डेमो टिकट स्थिति ट्रैकिंग और चार्ट तैयार होने से पहले समय पर यात्रा अनुस्मारक।",
        },
        {
          id: "alternatives",
          title: "बेहतर विकल्प खोजें",
          status: "आगामी चरण में उपलब्ध",
          description:
            "देरी होने से पहले नजदीकी बोर्डिंग स्टेशनों, वैकल्पिक ट्रेनों, यात्रा श्रेणियों और आसपास की तारीखों के व्यावहारिक सुझाव।",
        },
      ],
    },
    testingSection: {
      eyebrow: "Phase 1 अभी आज़माएं",
      heading: "रेलसाथी वेब चैट कैसे आज़माएं",
      intro:
        "सीधे अपने ब्राउज़र में WhatsApp-प्रेरित संवादात्मक वेब इंटरफ़ेस खोलने के लिए 'चैट शुरू करें' पर क्लिक करें। इसके लिए किसी बाहरी मैसेजिंग या Twilio सेटअप की आवश्यकता नहीं है।",
      noticeTitle: "केवल डेमो रेलवे डेटा",
      noticeBody:
        "यह शैक्षणिक प्रोटोटाइप IRCTC, लाइव रेलवे API या WhatsApp से जुड़ा नहीं है। कोई वास्तविक PNR सेव या कहीं भेजा नहीं जाता — Phase 1 में केवल डेमो PNR 0000000001 समर्थित है।",
      commandsTitle: "/chat में आप क्या आज़मा सकते हैं",
      commands: [
        {
          command: "English / हिंदी (या 1 / 2)",
          result:
            "बटन दबाकर या 1 / 2 लिखकर अपनी पसंदीदा भाषा चुनें।",
        },
        {
          command: "0000000001",
          result:
            "स्पष्ट रूप से लेबल किया गया डेमो वेटिंग टिकट (WL 14) और सरल व्याख्या दिखाता है।",
        },
        {
          command: "सहायता (Help)",
          result:
            "बिना चैट खोए आपकी चुनी हुई भाषा में उपयोग के निर्देश दिखाता है।",
        },
        {
          command: "भाषा बदलें / फिर से शुरू करें",
          result:
            "कभी भी English और हिंदी के बीच स्विच करें या नई बातचीत शुरू करें।",
        },
      ],
      tryNowCta: "अभी चैट शुरू करें",
      fallbackNotePrefix:
        "10-अंकों की PNR जांच के दौरान शुरुआती शून्य सुरक्षित रहते हैं — चैट में ",
      fallbackNoteSuffix: " दर्ज करके देखें।",
    },
    roadmapSection: {
      heading: "विकास दायरा और अगले चरण",
      subheading:
        "हम रेलसाथी को चरणबद्ध तरीके से बना रहे हैं ताकि हर हिस्सा विश्वसनीय और परीक्षित हो।",
      groups: [
        {
          phase: "Phase 1 (वर्तमान)",
          state: "अभी लाइव",
          isCurrent: true,
          items: [
            "मोबाइल-प्रथम WhatsApp-प्रेरित वेब चैट इंटरफ़ेस (/chat)",
            "द्विभाषी English और हिंदी ऑनबोर्डिंग (बटन या 1 / 2 इनपुट)",
            "डेमो PNR 0000000001 के साथ स्ट्रिंग-सुरक्षित 10-अंकों का PNR सत्यापन",
            "काम करने वाले Help, Change Language और Restart विकल्प",
          ],
        },
        {
          phase: "आगामी विकास चरण",
          state: "योजनाबद्ध",
          isCurrent: false,
          items: [
            "Supabase के साथ स्थायी चैट सत्र और भाषा प्राथमिकता",
            "अधिक डेमो PNR परिदृश्य (RAC, कन्फर्म, हाई WL)",
            "यात्रा अनुस्मारक और डेमो स्टेटस बदलाव सूचनाएं",
            "डेमो वैकल्पिक ट्रेनें, नजदीकी स्टेशन, श्रेणियां और तारीखें",
          ],
        },
      ],
    },
    footer: {
      prototypeNote:
        "रेलसाथी Phase 1 • डेमो रेलवे डेटा पर आधारित संवादात्मक वेब प्रोटोटाइप। आधिकारिक WhatsApp या IRCTC सेवा नहीं।",
      healthLabel: "हेल्थ एंडपॉइंट:",
    },
  },
};
