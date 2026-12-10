import { describe, expect, it } from "vitest";
import {
  DEMO_PNR_CATALOG,
  mockRailwayRepository,
  type TicketStatusCode,
} from "@/lib/mockRailwayData";

describe("Simulated railway dataset & repository separation", () => {
  it("contains all 17 demo PNRs from 0000000001 to 0000000017", () => {
    const catalog = mockRailwayRepository.getAllDemoPnrs();
    expect(catalog).toHaveLength(17);
    expect(catalog.map((d) => d.pnr)).toEqual([
      "0000000001",
      "0000000002",
      "0000000003",
      "0000000004",
      "0000000005",
      "0000000006",
      "0000000007",
      "0000000008",
      "0000000009",
      "0000000010",
      "0000000011",
      "0000000012",
      "0000000013",
      "0000000014",
      "0000000015",
      "0000000016",
      "0000000017",
    ]);
    expect(DEMO_PNR_CATALOG).toHaveLength(17);
  });

  it("returns expected status codes and color tones for each demo PNR", () => {
    const expectations: Array<{
      pnr: string;
      statusCode: TicketStatusCode;
      colorTone: string;
      chartStatus: string;
    }> = [
      { pnr: "0000000001", statusCode: "GNWL", colorTone: "amber", chartStatus: "not_prepared" },
      { pnr: "0000000002", statusCode: "WL", colorTone: "amber", chartStatus: "not_prepared" },
      { pnr: "0000000003", statusCode: "RAC", colorTone: "blue", chartStatus: "not_prepared" },
      { pnr: "0000000004", statusCode: "WL", colorTone: "red", chartStatus: "prepared" },
      { pnr: "0000000005", statusCode: "CNF", colorTone: "green", chartStatus: "prepared" },
      { pnr: "0000000006", statusCode: "MIXED", colorTone: "amber", chartStatus: "not_prepared" },
      { pnr: "0000000008", statusCode: "RLWL", colorTone: "amber", chartStatus: "not_prepared" },
      { pnr: "0000000009", statusCode: "PQWL", colorTone: "amber", chartStatus: "not_prepared" },
      { pnr: "0000000010", statusCode: "TQWL", colorTone: "amber", chartStatus: "not_prepared" },
      { pnr: "0000000011", statusCode: "CAN", colorTone: "red", chartStatus: "not_prepared" },
      { pnr: "0000000012", statusCode: "RQWL", colorTone: "amber", chartStatus: "not_prepared" },
      { pnr: "0000000013", statusCode: "MIXED", colorTone: "amber", chartStatus: "prepared" },
      { pnr: "0000000014", statusCode: "RSWL", colorTone: "amber", chartStatus: "not_prepared" },
      { pnr: "0000000015", statusCode: "RLGN", colorTone: "amber", chartStatus: "not_prepared" },
      { pnr: "0000000016", statusCode: "WL", colorTone: "red", chartStatus: "prepared" },
      { pnr: "0000000017", statusCode: "WL", colorTone: "amber", chartStatus: "not_prepared" },
    ];

    for (const exp of expectations) {
      const res = mockRailwayRepository.lookupPnr(exp.pnr);
      expect(res.kind).toBe("found");
      if (res.kind === "found") {
        expect(res.booking.statusCode).toBe(exp.statusCode);
        expect(res.booking.colorTone).toBe(exp.colorTone);
        expect(res.booking.chartStatus).toBe(exp.chartStatus);
        expect(res.booking.bookingStatus.length).toBeGreaterThan(0);
        expect(res.booking.currentStatus.length).toBeGreaterThan(0);
      }
    }
  });

  it("simulates a data retrieval failure for 0000000007 and not_found for unknown PNRs", () => {
    const errRes = mockRailwayRepository.lookupPnr("0000000007");
    expect(errRes.kind).toBe("error");

    const unknownRes = mockRailwayRepository.lookupPnr("9999999999");
    expect(unknownRes.kind).toBe("not_found");
  });

  it("represents REGRET only as an availability result in alternatives, never as an issued ticket status", () => {
    const res = mockRailwayRepository.lookupPnr("0000000001");
    expect(res.kind).toBe("found");
    if (res.kind === "found") {
      const alts = mockRailwayRepository.getAlternativesForBooking(res.booking);
      const regretAlt = alts.find((a) => a.availabilityType === "REGRET");
      expect(regretAlt).toBeDefined();
      expect(regretAlt?.availabilityLabel).toContain("REGRET");
    }
  });

  it("includes station-wise vacant and becoming-vacant berths for charted partially confirmed booking 0000000013", () => {
    const res = mockRailwayRepository.lookupPnr("0000000013");
    expect(res.kind).toBe("found");
    if (res.kind === "found") {
      const chart = mockRailwayRepository.getReservationChart(res.booking);
      expect(chart.chartStatus).toBe("prepared");
      const details = chart.vacantBerthDetails ?? [];
      expect(details.some((d) => d.availabilityKind === "vacant_now")).toBe(true);
      expect(details.some((d) => d.availabilityKind === "vacant_later")).toBe(true);
    }
  });
});
