/**
 * Stateless bilingual (English + Hindi) conversation logic for RailSaathi v0.1.
 * Kept independent of Twilio and HTTP transport so it can be unit-tested directly.
 */

export const WELCOME_MESSAGE = `Namaste! 🙏

Welcome to RailSaathi 🚆

Less uncertainty. Better travel decisions.

I am your railway ticket companion.

Please select your preferred language:

1. English
2. हिंदी`;

export const ENGLISH_RESPONSE = `Welcome to RailSaathi!

I can help you understand your waitlisted or RAC ticket and explore your travel options.

Ticket tracking will be available in the next development phase.

This is an educational prototype using simulated railway data.`;

export const HINDI_RESPONSE = `रेलसाथी में आपका स्वागत है! 🚆

मैं आपके वेटिंग लिस्ट या RAC टिकट की स्थिति समझने और यात्रा के दूसरे विकल्प खोजने में आपकी मदद करूँगा।

टिकट ट्रैकिंग अगले चरण में उपलब्ध होगी।

यह एक शैक्षणिक प्रोटोटाइप है जिसमें डेमो डेटा का उपयोग किया गया है।`;

export const HELP_RESPONSE = `RailSaathi Help 🚆 | रेलसाथी सहायता

Available commands:
• START (or Hi / Hello / Namaste) — Show welcome & language menu
• 1 — English introduction
• 2 — हिंदी परिचय (Hindi introduction)
• HELP — Show this help message

Coming in later phases: mock PNR tracking, status explanations, proactive alerts & alternative travel suggestions.
This is an educational prototype using simulated railway data.`;

export const INVALID_INPUT_RESPONSE = `Sorry, I didn't understand that. Please enter a valid option:
• 1 for English
• 2 for हिंदी
• START to restart
• HELP for commands

क्षमा करें, मैं यह संदेश समझ नहीं पाया। कृपया सही विकल्प भेजें:
• English के लिए 1
• हिंदी के लिए 2
• फिर से शुरू करने के लिए START
• सहायता के लिए HELP`;

const GREETING_TRIGGERS = new Set(["hi", "hello", "namaste", "start"]);

/**
 * Normalizes user input and returns the stateless WhatsApp reply for RailSaathi v0.1.
 */
export function getChatbotReply(rawInput: string): string {
  const normalized = rawInput.trim().toLowerCase().replace(/[.!?]+$/, "");

  if (GREETING_TRIGGERS.has(normalized)) {
    return WELCOME_MESSAGE;
  }

  if (normalized === "1") {
    return ENGLISH_RESPONSE;
  }

  if (normalized === "2") {
    return HINDI_RESPONSE;
  }

  if (normalized === "help") {
    return HELP_RESPONSE;
  }

  return INVALID_INPUT_RESPONSE;
}
