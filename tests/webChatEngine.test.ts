import { describe, expect, it } from "vitest";
import {
  BILINGUAL_WELCOME_MESSAGE,
  DEMO_PNR,
  LANGUAGE_PROMPT_QUICK_REPLIES,
  buildAlternativesResultsTurn,
  createDefaultAlternativePreferences,
  createInitialChatState,
  isValidPnrFormat,
  processChatInput,
  runChatAction,
} from "@/lib/webChatEngine";
import { mockRailwayRepository } from "@/lib/mockRailwayData";

describe("RailSaathi Phase 1.1 web chat engine", () => {
  it("starts in awaiting_language state with bilingual welcome and English/Hindi buttons", () => {
    const state = createInitialChatState();
    expect(state.step).toBe("awaiting_language");
    expect(state.language).toBeNull();
    expect(state.activePnr).toBeNull();
    expect(BILINGUAL_WELCOME_MESSAGE).toContain("RailSaathi");
    expect(BILINGUAL_WELCOME_MESSAGE).toContain("नमस्ते");
    expect(BILINGUAL_WELCOME_MESSAGE).not.toContain(
      "Demo Mode — Simulated Railway Data"
    );
    expect(LANGUAGE_PROMPT_QUICK_REPLIES.map((q) => q.value)).toEqual(["1", "2"]);
  });

  it("selects English or Hindi and opens the bilingual Main Menu, then shows clean PNR hints on Check My Ticket Status", () => {
    const initial = createInitialChatState();
    const en1 = processChatInput(initial, "1");
    expect(en1.nextState.language).toBe("en");
    expect(en1.nextState.step).toBe("main_menu");
    expect(en1.replyText).toContain("How can I help you?");
    expect(en1.quickReplies.map((q) => q.value)).toEqual([
      "check ticket status",
      "find alternatives",
      "tracked tickets",
      "understand railway status",
      "help",
    ]);

    const askPnr = processChatInput(en1.nextState, "check ticket status");
    expect(askPnr.nextState.step).toBe("awaiting_pnr");
    expect(askPnr.replyText).toContain("10-digit PNR");
    expect(askPnr.quickReplies.map((q) => q.label)).toEqual([
      "0000000001",
      "0000000002",
      "0000000003",
      "0000000004",
      "0000000005",
      "0000000006",
    ]);

    const hi1 = processChatInput(initial, "2");
    expect(hi1.nextState.language).toBe("hi");
    expect(hi1.nextState.step).toBe("main_menu");
    expect(hi1.replyText).toContain("कैसे मदद कर सकता हूँ");

    const hiAskPnr = processChatInput(hi1.nextState, "check ticket status");
    expect(hiAskPnr.nextState.step).toBe("awaiting_pnr");
    expect(hiAskPnr.replyText).toContain("10-अंकों का PNR");

    const hi2 = processChatInput(initial, "हिंदी");
    expect(hi2.nextState.language).toBe("hi");
  });

  it("validates PNR format strictly as a 10-digit string preserving leading zeros", () => {
    expect(isValidPnrFormat("0000000001")).toBe(true);
    expect(isValidPnrFormat(" 0000000012 ")).toBe(true);
    expect(isValidPnrFormat("1")).toBe(false);
    expect(isValidPnrFormat("000000001")).toBe(false);
    expect(isValidPnrFormat("12345abcde")).toBe(false);
    expect(isValidPnrFormat("")).toBe(false);
  });

  it("displays demo PNR 0000000001 (GNWL 12) with separate booking and current status in English & Hindi", () => {
    const enState = processChatInput(createInitialChatState(), "1").nextState;
    const enRes = processChatInput(enState, DEMO_PNR);
    expect(enRes.nextState.step).toBe("ticket_shown");
    expect(enRes.nextState.activePnr).toBe("0000000001");
    expect(enRes.card?.kind).toBe("ticket_summary");
    expect(enRes.replyText).toContain("Charminar Express");
    expect(enRes.replyText).toContain("GNWL 25");
    expect(enRes.replyText).toContain("GNWL 12");
    expect(enRes.replyText).toContain("Not prepared");

    const hiState = processChatInput(createInitialChatState(), "2").nextState;
    const hiRes = processChatInput(hiState, DEMO_PNR);
    expect(hiRes.nextState.step).toBe("ticket_shown");
    expect(hiRes.replyText).toContain("चारमीनार एक्सप्रेस");
    expect(hiRes.replyText).toContain("GNWL 12");
    expect(hiRes.replyText).toContain("तैयार नहीं");
  });

  it("handles unknown 10-digit PNRs without echoing or storing them and handles invalid formats", () => {
    const afterLang = processChatInput(createInitialChatState(), "1").nextState;
    const afterCheck = processChatInput(afterLang, "check ticket status").nextState;
    const unknown = processChatInput(afterCheck, "9876543210");
    expect(unknown.nextState.step).toBe("awaiting_pnr");
    expect(unknown.nextState.activePnr).toBeNull();
    expect(unknown.replyText).not.toContain("9876543210");

    const invalid = processChatInput(afterCheck, "ABC123");
    expect(invalid.nextState.step).toBe("awaiting_pnr");
    expect(invalid.replyText).toContain("10-digit PNR");
  });

  it("handles simulated data retrieval failure for 0000000007 without fabricating ticket details", () => {
    const afterLang = processChatInput(createInitialChatState(), "1").nextState;
    const errTurn = processChatInput(afterLang, "0000000007");
    expect(errTurn.card?.kind).toBe("retrieval_error");
    expect(errTurn.nextState.activePnr).toBeNull();
    expect(errTurn.quickReplies.some((q) => q.value === "0000000007")).toBe(true);
  });

  it("provides status-specific contextual actions and excludes irrelevant ones", () => {
    const enState = processChatInput(createInitialChatState(), "1").nextState;

    // Waitlisted (0000000001)
    const wlTurn = processChatInput(enState, "0000000001");
    const wlValues = wlTurn.quickReplies.map((q) => q.value);
    expect(wlValues).toContain("find alternatives");
    expect(wlValues).toContain("track pnr");
    expect(wlValues).toContain("confirmation chances");
    expect(wlValues).toContain("understand status");
    expect(wlValues).toContain("what should i do");
    expect(wlValues).not.toContain("track train");
    expect(wlValues).not.toContain("arrival reminder");
    expect(wlValues).not.toContain("reservation chart");

    // RAC (0000000003)
    const racTurn = processChatInput(enState, "0000000003");
    const racValues = racTurn.quickReplies.map((q) => q.value);
    expect(racValues).toContain("understand rac");
    expect(racValues).toContain("track pnr");
    expect(racValues).toContain("find alternatives");
    expect(racValues).toContain("journey details");
    expect(racValues).toContain("confirmation chances");
    expect(racTurn.replyText).toContain("full sleeping berth is not guaranteed");

    // Confirmed (0000000005)
    const cnfTurn = processChatInput(enState, "0000000005");
    const cnfValues = cnfTurn.quickReplies.map((q) => q.value);
    expect(cnfValues).toContain("coach berth");
    expect(cnfValues).toContain("track train");
    expect(cnfValues).toContain("reservation chart");
    expect(cnfValues).toContain("arrival reminder");
    expect(cnfValues).toContain("journey details");
    expect(cnfValues).not.toContain("confirmation chances");

    // Fully waitlisted e-ticket after chart preparation (0000000004)
    const chartedWlTurn = processChatInput(enState, "0000000004");
    const chartedValues = chartedWlTurn.quickReplies.map((q) => q.value);
    expect(chartedValues).toContain("understand status");
    expect(chartedValues).toContain("find alternatives");
    expect(chartedValues).toContain("refund process");
    expect(chartedValues).toContain("visit irctc");

    // Cancelled (0000000011)
    const canTurn = processChatInput(enState, "0000000011");
    const canValues = canTurn.quickReplies.map((q) => q.value);
    expect(canValues).toContain("cancellation status");
    expect(canValues).toContain("refund process");
    expect(canValues).toContain("find alternatives");
  });

  it("displays mixed passenger statuses without blanket travel eligibility claims", () => {
    const enState = processChatInput(createInitialChatState(), "1").nextState;
    const mixedTurn = processChatInput(enState, "0000000006");
    expect(mixedTurn.card?.kind).toBe("ticket_summary");
    if (mixedTurn.card?.kind === "ticket_summary") {
      expect(mixedTurn.card.booking.passengerCount).toBe(3);
      expect(mixedTurn.card.booking.passengers.map((p) => p.statusCode)).toEqual([
        "CNF",
        "RAC",
        "WL",
      ]);
    }
    expect(mixedTurn.replyText).toContain("verify with official railway rules");
  });

  it("shows reservation chart availability and station-wise vacant/upcoming-vacant seats for charted mixed booking 0000000013", () => {
    const enState = processChatInput(createInitialChatState(), "1").nextState;
    const chartedMixed = processChatInput(enState, "0000000013");
    expect(chartedMixed.card?.kind).toBe("ticket_summary");
    if (chartedMixed.card?.kind === "ticket_summary") {
      expect(chartedMixed.card.chartPreview?.chartStatus).toBe("prepared");
      expect(
        chartedMixed.card.chartPreview?.vacantBerthDetails?.length
      ).toBeGreaterThan(0);
    }
    expect(chartedMixed.quickReplies.map((q) => q.value)).toContain(
      "vacant seats"
    );

    const vacantTurn = processChatInput(chartedMixed.nextState, "vacant seats");
    expect(vacantTurn.card?.kind).toBe("reservation_chart");
    expect(vacantTurn.replyText).toContain("consult TTE");
  });

  it("explains differences between WL types (GNWL/GLWL, RLWL, RLGN, PQWL, TQWL, RSWL, RQWL) and charted counter tickets", () => {
    const enState = processChatInput(createInitialChatState(), "1").nextState;
    const wlTurn = processChatInput(enState, "0000000001");
    expect(wlTurn.quickReplies.map((q) => q.value)).toContain("compare wl types");

    const compareTurn = processChatInput(wlTurn.nextState, "compare wl types");
    expect(compareTurn.card?.kind).toBe("status_explanation");
    expect(compareTurn.replyText).toContain("GNWL");
    expect(compareTurn.replyText).toContain("RLWL");
    expect(compareTurn.replyText).toContain("RLGN");
    expect(compareTurn.replyText).toContain("PQWL");
    expect(compareTurn.replyText).toContain("TQWL");
    expect(compareTurn.replyText).toContain("RSWL");
    expect(compareTurn.replyText).toContain("REGRET");

    const counterCharted = processChatInput(enState, "0000000016");
    expect(counterCharted.replyText).toContain("do NOT auto-cancel online");
  });

  it("runs alternative journey preference flow without re-asking booking fields", () => {
    const enState = processChatInput(createInitialChatState(), "1").nextState;
    const wlTurn = processChatInput(enState, "0000000001");
    const prefsTurn = processChatInput(wlTurn.nextState, "find alternatives");
    expect(prefsTurn.nextState.step).toBe("alternatives_prefs");
    expect(prefsTurn.card?.kind).toBe("alternatives_preferences");
    expect(prefsTurn.replyText).toContain("Hyderabad (HYB)");
    expect(prefsTurn.replyText).toContain("Chennai (MAS)");

    const lookup = mockRailwayRepository.lookupPnr("0000000001");
    expect(lookup.kind).toBe("found");
    if (lookup.kind === "found") {
      const prefs = {
        ...createDefaultAlternativePreferences(),
        travelDate: true,
        connectingTrains: true,
      };
      const resultsTurn = buildAlternativesResultsTurn(
        prefsTurn.nextState,
        lookup.booking,
        prefs,
        "en"
      );
      expect(resultsTurn.card?.kind).toBe("alternatives_results");
      if (resultsTurn.card?.kind === "alternatives_results") {
        expect(resultsTurn.card.alternatives.length).toBeGreaterThan(2);
      }
      expect(resultsTurn.replyText).toContain("sample data");
    }
  });

  it("does not fabricate confirmation percentages or predictions", () => {
    const enState = processChatInput(createInitialChatState(), "1").nextState;
    const wlTurn = processChatInput(enState, "0000000002");
    const chancesTurn = processChatInput(
      wlTurn.nextState,
      "confirmation chances"
    );
    expect(chancesTurn.card?.kind).toBe("confirmation_chances");
    expect(chancesTurn.replyText).toContain(
      "Reliable confirmation estimates are not yet available"
    );
    expect(chancesTurn.replyText).not.toMatch(/\d+\s*%/);
  });

  it("clearly distinguishes simulated train tracking, arrival reminders, and mock charts", () => {
    const enState = processChatInput(createInitialChatState(), "1").nextState;
    const cnfTurn = processChatInput(enState, "0000000005");

    const trackTurn = processChatInput(cnfTurn.nextState, "track train");
    expect(trackTurn.card?.kind).toBe("train_tracking_preview");
    expect(trackTurn.replyText).toContain("not operational");

    const reminderTurn = processChatInput(cnfTurn.nextState, "arrival reminder");
    expect(reminderTurn.card?.kind).toBe("arrival_reminder");
    expect(reminderTurn.replyText).toContain("not** ring when your browser is closed");

    const set15Turn = processChatInput(reminderTurn.nextState, "reminder 15");
    expect(set15Turn.nextState.reminderMinutes).toBe(15);

    const chartTurn = processChatInput(cnfTurn.nextState, "reservation chart");
    expect(chartTurn.card?.kind).toBe("reservation_chart");
    expect(chartTurn.replyText).toContain("No real passenger names");
  });

  it("supports Help, Change Language, Main Menu, View Ticket, Back, and Restart navigation actions", () => {
    const afterLang = processChatInput(createInitialChatState(), "1").nextState;
    const afterPnr = processChatInput(afterLang, "0000000001").nextState;

    const helpRes = runChatAction(afterPnr, "help");
    expect(helpRes.nextState).toEqual(afterPnr);
    expect(helpRes.replyText).toContain("RailSaathi Help");

    const mainMenuRes = runChatAction(afterPnr, "main_menu");
    expect(mainMenuRes.nextState.step).toBe("main_menu");
    expect(mainMenuRes.replyText).toContain("How can I help you?");

    const statusGuideRes = processChatInput(
      mainMenuRes.nextState,
      "understand railway status"
    );
    expect(statusGuideRes.card?.kind).toBe("status_explanation");

    const trackedRes = processChatInput(
      mainMenuRes.nextState,
      "tracked tickets"
    );
    expect(trackedRes.card?.kind).toBe("status_explanation");

    const backToTicket = runChatAction(afterPnr, "back");
    expect(backToTicket.nextState.step).toBe("main_menu");

    const viewRes = runChatAction(afterPnr, "view_ticket");
    expect(viewRes.nextState.step).toBe("ticket_shown");
    expect(viewRes.card?.kind).toBe("ticket_summary");

    const counterWl = processChatInput(afterLang, "0000000017");
    expect(counterWl.card?.kind).toBe("ticket_summary");
    expect(counterWl.replyText).toContain("Counter Ticket");
    expect(counterWl.replyText).toContain("Simulated railway data");

    const changeLangRes = runChatAction(afterPnr, "change_language");
    expect(changeLangRes.nextState.step).toBe("awaiting_language");
    expect(changeLangRes.nextState.language).toBeNull();

    const restartRes = runChatAction(afterPnr, "restart");
    expect(restartRes.resetHistory).toBe(true);
    expect(restartRes.nextState).toEqual(createInitialChatState());
  });
});
