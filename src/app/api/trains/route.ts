import { NextResponse } from "next/server";
import trainsData from "../../../../data/processed/trains.min.json";

export interface RawTrainRecord {
  no: string;
  n: string;
  fc: string;
  tc: string;
  dep: string;
  arr: string;
  dh: number;
  dm: number;
  dist: number;
  t: string;
  cl: string[];
}

const TRAINS = trainsData as RawTrainRecord[];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const from = (searchParams.get("from") ?? "").trim().toUpperCase();
  const to = (searchParams.get("to") ?? "").trim().toUpperCase();

  if (from && to) {
    const matches = TRAINS.filter(
      (t) => t.fc.toUpperCase() === from && t.tc.toUpperCase() === to
    ).slice(0, 10);
    return NextResponse.json({ trains: matches });
  }

  if (q.length >= 2) {
    const matches = TRAINS.filter(
      (t) =>
        t.no.toLowerCase().includes(q) || t.n.toLowerCase().includes(q)
    ).slice(0, 15);
    return NextResponse.json({ trains: matches });
  }

  return NextResponse.json({ trains: [] });
}
