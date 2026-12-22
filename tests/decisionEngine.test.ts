import { describe, expect, it } from "vitest";
import {
  compareAlternatives,
  createDefaultConstraints,
  evaluateAlternative,
} from "@/lib/decisionEngine";
import { getDemoAlternatives, getDemoTicket, type AlternativeTrain } from "@/lib/railwayData";
import {
  createInitialMetrics,
  getTaskDurationSeconds,
} from "@/lib/usabilityMetrics";
import {
  createInitialChatState,
  hydrateChatStateFromSession,
  processChatInput,
} from "@/lib/webChatEngine";
import { parseTicketStatus } from "@/lib/ticketStatus";

describe("RailSaathi V2 Decision Engine & Data Provenance", () => {
  it("separates demo simulated data from unverified real-mode data", () => {
    const demoTicket = getDemoTicket("0000000001");
    expect(demoTicket?.provenance.mode).toBe("demo");
    expect(demoTicket?.provenance.verificationStatus).toBe("simulated");

    const unverifiedAlt: AlternativeTrain = {
      id: "real-1",
      trainNumber: "12951",
      trainName: "Tejas Rajdhani",
      boardingStation: "NDLS",
      destinationStation: "MMCT",
      departureTime: "16:55",
      arrivalTime: "08:35",
      duration: "15h 40m",
      travelClass: "3A",
      availabilityText: "Unverified",
      availableSeats: null,
      farePerPassenger: null,
      isConnecting: false,
      requiresDateFlexibility: false,
      provenance: {
        mode: "real_verified",
        source: "IRCTC",
        verificationStatus: "unverified",
        lastUpdated: new Date().toISOString(),
      },
    };

    const evaluated = evaluateAlternative(unverifiedAlt, createDefaultConstraints());
    expect(evaluated.matchStatus).toBe("unverified");
    expect(evaluated.totalGroupFare).toBeNull();
  });

  it("enforces group availability and budget constraints", () => {
    const alts = getDemoAlternatives();
    const constraints = {
      ...createDefaultConstraints("NDLS", "MMCT", "2026-12-20", 4),
      maxBudget: 8000,
    };

    const results = compareAlternatives(alts, constraints);
    // 12926 Paschim Express: 18 seats, 1680 * 4 = 6720 <= 8000 (tradeoff due to BDTS)
    const paschim = results.find((r) => r.alternative.trainNumber === "12926");
    expect(paschim?.matchStatus).toBe("tradeoff");
    expect(paschim?.totalGroupFare).toBe(6720);

    // 12954 August Kranti: 6 seats, 2790 * 4 = 11160 > 8000 -> fails_constraints
    const augustKranti = results.find((r) => r.alternative.trainNumber === "12954");
    expect(augustKranti?.matchStatus).toBe("fails_constraints");
  });

  it("enforces arrival deadline constraints", () => {
    const alts = getDemoAlternatives();
    const constraints = {
      ...createDefaultConstraints("NDLS", "MMCT", "2026-12-20", 1),
      latestArrivalTime: "10:30",
    };

    const results = compareAlternatives(alts, constraints);
    const paschim = results.find((r) => r.alternative.trainNumber === "12926");
    // Arrives 14:55 > 10:30
    expect(paschim?.matchStatus).toBe("fails_constraints");
  });

  it("computes privacy-safe usability metrics duration accurately", () => {
    const start = 100000;
    const metrics = createInitialMetrics(start);
    expect(getTaskDurationSeconds(metrics, start + 45000)).toBe(45);
  });

  it("never restores simulated alternatives after Demo -> Real Mode -> Reload", () => {
    const realInitial = createInitialChatState("real_verified");
    expect(realInitial.alternatives).toEqual([]);
    expect(realInitial.ticket).toBeNull();

    const customConstraints = {
      ...createDefaultConstraints("NDLS", "MMCT", "2026-12-22", 3),
      maxBudget: 9000,
      latestArrivalTime: "11:00",
    };

    const hydrated = hydrateChatStateFromSession({
      language: "hi",
      mode: "real_verified",
      journeyStep: "compare",
      constraints: customConstraints,
    });

    expect(hydrated.mode).toBe("real_verified");
    expect(hydrated.language).toBe("hi");
    expect(hydrated.journeyStep).toBe("compare");
    expect(hydrated.constraints).toEqual(customConstraints);
    expect(hydrated.alternatives).toEqual([]);
    expect(hydrated.ticket).toBeNull();
    expect(hydrated.activePnr).toBeNull();
  });

  it("never interprets mixed status '4 CNF, 2 RLWL' as fully confirmed", () => {
    const parsed = parseTicketStatus("4 CNF, 2 RLWL");
    expect(parsed.isMixed).toBe(true);
    expect(parsed.cnfCount).toBe(4);
    expect(parsed.racCount).toBe(0);
    expect(parsed.wlCount).toBe(2);
    expect(parsed.summaryEn).toContain("NOT fully confirmed");
    expect(parsed.summaryEn).toContain("Confirmed: 4, RAC: 0, Waitlisted: 2");
  });

  it("asks for clarification on ambiguous ticket status", () => {
    const parsed = parseTicketStatus("XYZ 99");
    expect(parsed.isRecognized).toBe(false);
    expect(parsed.summaryEn).toContain("IRCTC / NTES");
  });

  it("rejects invalid PNR-like inputs even after ticket_shown stage", () => {
    const initial = createInitialChatState("demo");
    const langRes = processChatInput(initial, "1");
    const ticketRes = processChatInput(langRes.nextState, "0000000001");
    expect(ticketRes.nextState.step).toBe("ticket_shown");

    const invalidRes = processChatInput(ticketRes.nextState, "12345");
    expect(invalidRes.replyText).toContain("valid 10-digit PNR");
  });
});
