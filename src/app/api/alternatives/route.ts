import { NextResponse } from "next/server";
import { mockRailwayRepository } from "@/lib/mockRailwayData";
import { searchRealAlternatives } from "@/lib/serverRailIndex";
import {
  createDefaultAlternativePreferences,
  type AlternativePreferences,
} from "@/lib/webChatEngine";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as {
      pnr?: string;
      preferences?: Partial<AlternativePreferences>;
    };

    const pnr = typeof body.pnr === "string" ? body.pnr.trim() : "";
    if (!/^\d{10}$/.test(pnr)) {
      return NextResponse.json(
        { error: "Valid 10-digit PNR is required." },
        { status: 400 }
      );
    }

    const lookup = mockRailwayRepository.lookupPnr(pnr);
    if (lookup.kind !== "found") {
      return NextResponse.json(
        { error: "Demo PNR not found." },
        { status: 404 }
      );
    }

    const prefs: AlternativePreferences = {
      ...createDefaultAlternativePreferences(),
      ...(body.preferences ?? {}),
    };

    const alternatives = searchRealAlternatives(lookup.booking, prefs);

    return NextResponse.json(
      {
        pnr,
        source: "open-source-static-schedule",
        alternatives,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error searching alternatives:", error);
    return NextResponse.json(
      { error: "Unable to search alternatives." },
      { status: 500 }
    );
  }
}
