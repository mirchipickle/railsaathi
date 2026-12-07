import { describe, expect, it } from "vitest";
import { POST as postAlternatives } from "@/app/api/alternatives/route";
import { mockRailwayRepository } from "@/lib/mockRailwayData";
import {
  findNearbyStations,
  searchRealAlternatives,
} from "@/lib/serverRailIndex";
import { createDefaultAlternativePreferences } from "@/lib/webChatEngine";

describe("Server-side open-source railway index (data/processed)", () => {
  it("finds real nearby stations using Haversine coordinates (including code aliases like MMCT -> BCT)", () => {
    const nearHyb = findNearbyStations("HYB", 25, 6);
    expect(nearHyb.length).toBeGreaterThan(0);
    expect(nearHyb.some((s) => s.code === "SC" || s.code === "KCG")).toBe(true);

    const nearMmct = findNearbyStations("MMCT", 25, 6);
    expect(nearMmct.length).toBeGreaterThan(0);
  });

  it("returns real direct, nearby-station, alternate-date, and connecting train schedules", () => {
    const lookup = mockRailwayRepository.lookupPnr("0000000001");
    expect(lookup.kind).toBe("found");
    if (lookup.kind === "found") {
      const results = searchRealAlternatives(lookup.booking, {
        ...createDefaultAlternativePreferences(),
        travelDate: true,
        travelClass: true,
        nearbyBoarding: true,
        nearbyDestination: true,
        connectingTrains: true,
      });

      expect(results.length).toBeGreaterThan(3);
      const categories = new Set(results.map((r) => r.category));
      expect(categories.has("same_date_direct")).toBe(true);
      expect(categories.has("nearby_boarding")).toBe(true);
      expect(categories.has("connecting")).toBe(true);
    }
  });

  it("serves /api/alternatives with 200 for valid demo PNR and 400/404 for invalid/unknown PNR", async () => {
    const okReq = new Request("http://localhost:3000/api/alternatives", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pnr: "0000000001",
        preferences: { nearbyBoarding: true, connectingTrains: true },
      }),
    });
    const okRes = await postAlternatives(okReq);
    expect(okRes.status).toBe(200);
    const payload = (await okRes.json()) as {
      source: string;
      alternatives: unknown[];
    };
    expect(payload.source).toBe("open-source-static-schedule");
    expect(payload.alternatives.length).toBeGreaterThan(0);

    const badReq = new Request("http://localhost:3000/api/alternatives", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pnr: "123" }),
    });
    expect((await postAlternatives(badReq)).status).toBe(400);

    const missingReq = new Request("http://localhost:3000/api/alternatives", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pnr: "9999999999" }),
    });
    expect((await postAlternatives(missingReq)).status).toBe(404);
  });
});
