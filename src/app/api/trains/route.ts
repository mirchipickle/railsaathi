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
    const matches = TRAINS.filter(
      (t) => fromSet.has(t.fc.toUpperCase()) && toSet.has(t.tc.toUpperCase())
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
