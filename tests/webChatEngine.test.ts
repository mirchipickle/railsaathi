import { describe, expect, it } from "vitest";
import {
  BILINGUAL_WELCOME_MESSAGE,
  DEMO_PNR,
  LANGUAGE_PROMPT_QUICK_REPLIES,
  createInitialChatState,
  isValidPnrFormat,
  processChatInput,
  runChatAction,
} from "@/lib/webChatEngine";

describe("RailSaathi Phase 1 web chat engine", () => {
  it("starts in awaiting_language state with bilingual welcome and English/Hindi buttons", () => {
    const state = createInitialChatState();
    expect(state).toMatchObject({
      step: "awaiting_language",
      language: null,
      activePnr: null,
      mode: "demo",
      journeyStep: "status",
    });
    expect(BILINGUAL_WELCOME_MESSAGE).toContain("RailSaathi");
    expect(BILINGUAL_WELCOME_MESSAGE).toContain("नमस्ते");
    expect(LANGUAGE_PROMPT_QUICK_REPLIES.map((q) => q.value)).toEqual([
      "1",
      "2",
    ]);
  });

  it("selects English via '1' or 'English' and asks for a 10-digit PNR", () => {
    const initial = createInitialChatState();
    const res1 = processChatInput(initial, "1");
    expect(res1.nextState.language).toBe("en");
    expect(res1.nextState.step).toBe("awaiting_pnr");
    expect(res1.replyText).toContain("10-digit PNR");
    expect(res1.replyText).toContain(DEMO_PNR);

    const res2 = processChatInput(initial, "English");
    expect(res2.nextState.language).toBe("en");
    expect(res2.nextState.step).toBe("awaiting_pnr");
  });

  it("selects Hindi via '2' or 'हिंदी' and asks in Hindi for a 10-digit PNR", () => {
    const initial = createInitialChatState();
    const res1 = processChatInput(initial, "2");
    expect(res1.nextState.language).toBe("hi");
    expect(res1.nextState.step).toBe("awaiting_pnr");
    expect(res1.replyText).toContain("10-अंकों का PNR");
    expect(res1.replyText).toContain(DEMO_PNR);

    const res2 = processChatInput(initial, "हिंदी");
    expect(res2.nextState.language).toBe("hi");
    expect(res2.nextState.step).toBe("awaiting_pnr");
  });

  it("validates PNR format strictly as a 10-digit string preserving leading zeros", () => {
    expect(isValidPnrFormat("0000000001")).toBe(true);
    expect(isValidPnrFormat(" 0000000001 ")).toBe(true);
    expect(isValidPnrFormat("1")).toBe(false);
    expect(isValidPnrFormat("000000001")).toBe(false);
    expect(isValidPnrFormat("00000000001")).toBe(false);
    expect(isValidPnrFormat("12345abcde")).toBe(false);
    expect(isValidPnrFormat("")).toBe(false);
  });

  it("accepts demo PNR 0000000001 in English and shows sample waitlisted ticket explanation", () => {
    const afterLang = processChatInput(createInitialChatState(), "1").nextState;
    const result = processChatInput(afterLang, "0000000001");

    expect(result.nextState.step).toBe("ticket_shown");
    expect(result.nextState.activePnr).toBe("0000000001");
    expect(result.replyText).toContain("0000000001");
    expect(result.replyText).toContain("WL 14");
    expect(result.replyText).toContain("Simulated Data");
  });

  it("accepts demo PNR 0000000001 in Hindi and shows explanation in Hindi", () => {
    const afterLang = processChatInput(createInitialChatState(), "2").nextState;
    const result = processChatInput(afterLang, "0000000001");

    expect(result.nextState.step).toBe("ticket_shown");
    expect(result.nextState.activePnr).toBe("0000000001");
    expect(result.replyText).toContain("0000000001");
    expect(result.replyText).toContain("WL 14");
    expect(result.replyText).toContain("टिकट स्थिति");
  });

  it("rejects unknown 10-digit PNRs without storing them", () => {
    const afterLang = processChatInput(createInitialChatState(), "1").nextState;
    const result = processChatInput(afterLang, "9876543210");

    expect(result.nextState.step).toBe("awaiting_pnr");
    expect(result.nextState.activePnr).toBeNull();
    expect(result.replyText).toContain("0000000001");
    expect(result.replyText).not.toContain("9876543210");
  });

  it("rejects invalid PNR formats (including '1' after language is already selected)", () => {
    const afterLang = processChatInput(createInitialChatState(), "1").nextState;
    const shortInput = processChatInput(afterLang, "1");
    expect(shortInput.nextState.step).toBe("awaiting_pnr");
    expect(shortInput.replyText).toContain("valid 10-digit PNR");

    const alphaInput = processChatInput(afterLang, "ABC1234567");
    expect(alphaInput.nextState.step).toBe("awaiting_pnr");
    expect(alphaInput.replyText).toContain("valid 10-digit PNR");
  });

  it("supports Help, Change Language, and Restart Conversation actions", () => {
    const afterLang = processChatInput(createInitialChatState(), "1").nextState;
    const afterPnr = processChatInput(afterLang, "0000000001").nextState;

    const helpRes = runChatAction(afterPnr, "help");
    expect(helpRes.nextState).toEqual(afterPnr);
    expect(helpRes.replyText).toContain("RailSaathi Help");
    expect(helpRes.replyText).toContain("0000000001");

    const changeLangRes = runChatAction(afterPnr, "change_language");
    expect(changeLangRes.nextState.step).toBe("awaiting_language");
    expect(changeLangRes.nextState.language).toBeNull();
    expect(changeLangRes.quickReplies.map((q) => q.value)).toEqual(["1", "2"]);

    const switchToHindi = processChatInput(changeLangRes.nextState, "2");
    expect(switchToHindi.nextState.language).toBe("hi");
    expect(switchToHindi.nextState.step).toBe("awaiting_pnr");

    const restartRes = runChatAction(afterPnr, "restart");
    expect(restartRes.resetHistory).toBe(true);
    expect(restartRes.nextState).toEqual(createInitialChatState());
    expect(restartRes.replyText).toBe(BILINGUAL_WELCOME_MESSAGE);
  });
});
