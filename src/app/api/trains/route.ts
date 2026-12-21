import { NextResponse } from "next/server";
import trainsData from "../../../../data/processed/trains.min.json";
import schedulesData from "../../../../data/processed/schedules.min.json";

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

type StopTuple = [string, string, string, number];
const TRAINS = trainsData as RawTrainRecord[];
const SCHEDULES = schedulesData as unknown as Record<string, StopTuple[]>;
const TRAIN_BY_NO = new Map(TRAINS.map((t) => [t.no, t]));

const STATION_ALIASES: Record<string, string[]> = {
  MMCT: ["MMCT", "BCT", "BDTS", "CSMT", "CSTM", "LTT"],
  BCT: ["BCT", "MMCT", "BDTS", "CSMT", "CSTM", "LTT"],
  CSMT: ["CSMT", "CSTM", "MMCT", "BCT", "LTT"],
  CSTM: ["CSTM", "CSMT", "MMCT", "BCT", "LTT"],
  NDLS: ["NDLS", "NZM", "DLI", "DEE", "ANVT"],
  NZM: ["NZM", "NDLS", "DLI", "DEE", "ANVT"],
};

const CITY_TO_CODE: Record<string, string> = {
  ASANSOL: "ASN",
  BHUBANESWAR: "BBS",
  BHUWANESHWAR: "BBS",
  DELHI: "NDLS",
  "NEW DELHI": "NDLS",
  MUMBAI: "MMCT",
  KOLKATA: "HWH",
  HOWRAH: "HWH",
  CHENNAI: "MAS",
  BENGALURU: "SBC",
  BANGALORE: "SBC",
  HYDERABAD: "SC",
  SECUNDERABAD: "SC",
  PATNA: "PNBE",
  JAIPUR: "JP",
  AHMEDABAD: "ADI",
};

function expandStation(code: string): string[] {
  const upper = code.trim().toUpperCase();
  const mapped = CITY_TO_CODE[upper] ?? upper;
  return STATION_ALIASES[mapped] ?? [mapped];
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const from = (searchParams.get("from") ?? "").trim().toUpperCase();
  const to = (searchParams.get("to") ?? "").trim().toUpperCase();

  if (from && to) {
    const fromSet = new Set(expandStation(from));
    const toSet = new Set(expandStation(to));
    const direct = TRAINS.filter(
      (t) => fromSet.has(t.fc.toUpperCase()) && toSet.has(t.tc.toUpperCase())
    );
    const seen = new Set(direct.map((t) => t.no));
    const viaStops: RawTrainRecord[] = [];

    if (direct.length < 10) {
      for (const [trainNo, stops] of Object.entries(SCHEDULES)) {
        if (seen.has(trainNo)) continue;
        const fromIdx = stops.findIndex((s) => fromSet.has(s[0].toUpperCase()));
        if (fromIdx === -1) continue;
        const toIdx = stops.findIndex(
          (s, idx) => idx > fromIdx && toSet.has(s[0].toUpperCase())
        );
        if (toIdx === -1) continue;

        const meta = TRAIN_BY_NO.get(trainNo);
        if (!meta) continue;
        viaStops.push({
          ...meta,
          fc: stops[fromIdx][0],
          tc: stops[toIdx][0],
          dep: stops[fromIdx][2] || meta.dep,
          arr: stops[toIdx][1] || meta.arr,
        });
        seen.add(trainNo);
        if (direct.length + viaStops.length >= 10) break;
      }
    }

    return NextResponse.json({ trains: [...direct, ...viaStops].slice(0, 10) });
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
