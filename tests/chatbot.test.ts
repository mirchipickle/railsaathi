import { describe, expect, it } from "vitest";
import {
  ENGLISH_RESPONSE,
  HELP_RESPONSE,
  HINDI_RESPONSE,
  INVALID_INPUT_RESPONSE,
  WELCOME_MESSAGE,
  getChatbotReply,
} from "@/lib/chatbot";

describe("RailSaathi stateless chatbot logic", () => {
  it.each(["Hi", "hi", "Hello", "HELLO", "Namaste", "namaste", "START", " start "])(
    "returns the exact welcome message for greeting '%s'",
    (input) => {
      expect(getChatbotReply(input)).toBe(WELCOME_MESSAGE);
    }
  );

  it("returns the exact English response when user sends '1'", () => {
    expect(getChatbotReply("1")).toBe(ENGLISH_RESPONSE);
    expect(getChatbotReply(" 1 ")).toBe(ENGLISH_RESPONSE);
  });

  it("returns the exact Hindi response when user sends '2'", () => {
    expect(getChatbotReply("2")).toBe(HINDI_RESPONSE);
    expect(getChatbotReply(" 2 ")).toBe(HINDI_RESPONSE);
  });

  it.each(["HELP", "help", "Help"])(
    "returns the bilingual help message for '%s'",
    (input) => {
      const reply = getChatbotReply(input);
      expect(reply).toBe(HELP_RESPONSE);
      expect(reply).toContain("START");
      expect(reply).toContain("HELP");
    }
  );

  it.each(["PNR 1234567890", "3", "random text", ""])(
    "returns a friendly bilingual fallback for unrecognized input '%s'",
    (input) => {
      const reply = getChatbotReply(input);
      expect(reply).toBe(INVALID_INPUT_RESPONSE);
      expect(reply).toContain("1");
      expect(reply).toContain("2");
      expect(reply).toContain("START");
      expect(reply).toContain("HELP");
    }
  );
});
