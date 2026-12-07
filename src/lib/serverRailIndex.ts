/**
 * Server-side Indian Railways network search engine backed by compacted
 * open-source static datasets in data/processed/ (DataMeet CC0).
 *
 * Strictly server-only (uses node:fs). Never import this module into Client Components.
 */

import fs from "node:fs";
import path from "node:path";
import type {
  AlternativeCategory,
  AlternativeJourneyOption,
  AvailabilityStatusType,
  MockBookingRecord,
} from "@/lib/mockRailwayData";
import type { AlternativePreferences } from "@/lib/webChatEngine";

interface CompactStation {
  c: string;
  n: string;
  s: string;
  z: string;
  lat: number | null;
  lon: number | null;
}

interface CompactTrain {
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

// Tuple: [stationCode, arrivalHHMM, departureHHMM, dayNumber]
type ScheduleStop = [string, string, string, number];

interface RailIndexCache {
  stationsByCode: Map<string, CompactStation>;
  stationsWithCoords: CompactStation[];
  trainsByNo: Map<string, CompactTrain>;
  schedulesByTrain: Record<string, ScheduleStop[]>;
  stationToTrains: Map<string, string[]>;
}

const STATION_CODE_ALIASES: Record<string, string> = {
  MMCT: "BCT",
  CSMT: "CSTM",
  PRYJ: "ALD",
  DDU: "MGS",
  VGLJ: "JHS",
  BSBS: "MUV",
  SMVB: "BNC",
};

let cachedIndex: RailIndexCache | null = null;

function resolveCode(code: string): string {
  const upper = code.trim().toUpperCase();
  return STATION_CODE_ALIASES[upper] ?? upper;
}

function loadRailIndex(): RailIndexCache {
  if (cachedIndex) return cachedIndex;

  const dir = path.join(process.cwd(), "data", "processed");
  const stations: CompactStation[] = JSON.parse(
    fs.readFileSync(path.join(dir, "stations.min.json"), "utf8")
  );
  const trains: CompactTrain[] = JSON.parse(
    fs.readFileSync(path.join(dir, "trains.min.json"), "utf8")
  );
  const schedulesByTrain: Record<string, ScheduleStop[]> = JSON.parse(
    fs.readFileSync(path.join(dir, "schedules.min.json"), "utf8")
  );

  const stationsByCode = new Map<string, CompactStation>();
  const stationsWithCoords: CompactStation[] = [];
  for (const st of stations) {
    stationsByCode.set(st.c, st);
    if (typeof st.lat === "number" && typeof st.lon === "number") {
      stationsWithCoords.push(st);
    }
  }

  const trainsByNo = new Map<string, CompactTrain>();
  for (const tr of trains) {
    trainsByNo.set(tr.no, tr);
  }

  const stationToTrains = new Map<string, string[]>();
  for (const [trainNo, stops] of Object.entries(schedulesByTrain)) {
    for (const stop of stops) {
      const code = stop[0];
      let list = stationToTrains.get(code);
      if (!list) {
        list = [];
        stationToTrains.set(code, list);
      }
      list.push(trainNo);
    }
  }

  cachedIndex = {
    stationsByCode,
    stationsWithCoords,
    trainsByNo,
    schedulesByTrain,
    stationToTrains,
  };
  return cachedIndex;
}

function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findNearbyStations(
  stationCode: string,
  maxRadiusKm = 40,
  limit = 6
): Array<{ code: string; name: string; distanceKm: number }> {
  const idx = loadRailIndex();
  const canonical = resolveCode(stationCode);
  const origin = idx.stationsByCode.get(canonical);
  if (!origin || origin.lat === null || origin.lon === null) {
    return [];
  }

  const matches: Array<{ code: string; name: string; distanceKm: number }> = [];
  for (const st of idx.stationsWithCoords) {
    if (st.c === canonical || st.lat === null || st.lon === null) continue;
    if (!idx.stationToTrains.has(st.c)) continue;
    const dist = haversineKm(origin.lat, origin.lon, st.lat, st.lon);
    if (dist <= maxRadiusKm) {
      matches.push({ code: st.c, name: st.n, distanceKm: Math.round(dist) });
    }
  }

  matches.sort((a, b) => a.distanceKm - b.distanceKm);
  // Prefer stations with more trains passing through for useful alternatives
  const topCandidates = matches.slice(0, limit * 3);
  topCandidates.sort(
    (a, b) =>
      (idx.stationToTrains.get(b.code)?.length ?? 0) -
      (idx.stationToTrains.get(a.code)?.length ?? 0)
  );
  return topCandidates.slice(0, limit);
}

function parseHhMm(hhmm: string): number {
  if (!hhmm || !hhmm.includes(":")) return 0;
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

function computeStopDurationMinutes(
  fromStop: ScheduleStop,
  toStop: ScheduleStop
): number {
  const depMin = parseHhMm(fromStop[2] || fromStop[1]);
  const arrMin = parseHhMm(toStop[1] || toStop[2]);
  const dayDiff = Math.max(0, (toStop[3] || 1) - (fromStop[3] || 1));
  const raw = dayDiff * 1440 + (arrMin - depMin);
  return raw > 0 ? raw : 60;
}

function formatDuration(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hrs}h ${String(mins).padStart(2, "0")}m`;
}

function deterministicHash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function estimateFareInr(
  durationMinutes: number,
  travelClass: string,
  trainType: string
): number {
  const hours = Math.max(2, durationMinutes / 60);
  const ratePerHour: Record<string, number> = {
    "1A": 255,
    "2A": 175,
    "3A": 115,
    CC: 105,
    FC: 150,
    SL: 44,
  };
  const base = hours * (ratePerHour[travelClass] ?? 105);
  const premium = /Raj|Dur|Tej|Van|Sht/i.test(trainType) ? 1.25 : 1;
  return Math.round((base * premium) / 10) * 10;
}

function buildSimulatedAvailability(
  seed: string,
  forceRegret = false
): {
  availabilityType: AvailabilityStatusType;
  availabilityLabel: string;
  availabilityLabelHi: string;
} {
  if (forceRegret) {
    return {
      availabilityType: "REGRET",
      availabilityLabel: "REGRET (Booking Closed)",
      availabilityLabelHi: "REGRET (बुकिंग बंद)",
    };
  }
  const mod = deterministicHash(seed) % 10;
  if (mod < 6) {
    const seats = 4 + (deterministicHash(seed + "s") % 19);
    return {
      availabilityType: "AVAILABLE",
      availabilityLabel: `AVAILABLE ${seats}`,
      availabilityLabelHi: `${seats} सीट उपलब्ध`,
    };
  }
  if (mod < 9) {
    const rac = 2 + (deterministicHash(seed + "r") % 6);
    return {
      availabilityType: "RAC",
      availabilityLabel: `RAC ${rac}`,
      availabilityLabelHi: `RAC ${rac}`,
    };
  }
  const wl = 2 + (deterministicHash(seed + "w") % 7);
  return {
    availabilityType: "WL",
    availabilityLabel: `WL ${wl}`,
    availabilityLabelHi: `WL ${wl}`,
  };
}

function stationDisplayName(
  idx: RailIndexCache,
  code: string
): string {
  const resolved = resolveCode(code);
  const st = idx.stationsByCode.get(resolved);
  return st ? `${st.n} (${code})` : code;
}

interface DirectMatch {
  train: CompactTrain;
  fromStop: ScheduleStop;
  toStop: ScheduleStop;
  durationMinutes: number;
}

function findDirectTrainMatches(
  idx: RailIndexCache,
  rawFromCode: string,
  rawToCode: string
): DirectMatch[] {
  const fromCode = resolveCode(rawFromCode);
  const toCode = resolveCode(rawToCode);
  const fromList = idx.stationToTrains.get(fromCode);
  const toList = idx.stationToTrains.get(toCode);
  if (!fromList || !toList) return [];

  const toSet = new Set(toList);
  const matches: DirectMatch[] = [];
  const seen = new Set<string>();

  for (const trainNo of fromList) {
    if (seen.has(trainNo) || !toSet.has(trainNo)) continue;
    seen.add(trainNo);

    const stops = idx.schedulesByTrain[trainNo];
    const train = idx.trainsByNo.get(trainNo);
    if (!stops || !train) continue;

    const fromIdx = stops.findIndex((s) => s[0] === fromCode);
    const toIdx = stops.findIndex((s, i) => i > fromIdx && s[0] === toCode);
    if (fromIdx === -1 || toIdx === -1) continue;

    const fromStop = stops[fromIdx];
    const toStop = stops[toIdx];
    const durationMinutes = computeStopDurationMinutes(fromStop, toStop);

    matches.push({
      train,
      fromStop,
      toStop,
      durationMinutes,
    });
  }

  matches.sort((a, b) => a.durationMinutes - b.durationMinutes);
  return matches;
}

function toAlternativeOption(
  idx: RailIndexCache,
  match: DirectMatch,
  category: AlternativeCategory,
  travelClass: string,
  journeyDate: string,
  options?: { forceRegret?: boolean; idSuffix?: string }
): AlternativeJourneyOption {
  const depTime = match.fromStop[2] || match.fromStop[1] || match.train.dep;
  const arrTime = match.toStop[1] || match.toStop[2] || match.train.arr;
  const avail = buildSimulatedAvailability(
    `${match.train.no}-${category}-${travelClass}`,
    options?.forceRegret
  );

  return {
    id: `real-${match.train.no}-${category}-${travelClass}${options?.idSuffix ?? ""}`,
    category,
    trainNumber: match.train.no,
    trainName: match.train.n,
    trainNameHi: match.train.n,
    boardingStation: stationDisplayName(idx, match.fromStop[0]),
    boardingCode: match.fromStop[0],
    destinationStation: stationDisplayName(idx, match.toStop[0]),
    destinationCode: match.toStop[0],
    journeyDate,
    departureTime: depTime,
    arrivalTime: arrTime,
    duration: formatDuration(match.durationMinutes),
    durationMinutes: match.durationMinutes,
    travelClass,
    availabilityType: avail.availabilityType,
    availabilityLabel: avail.availabilityLabel,
    availabilityLabelHi: avail.availabilityLabelHi,
    estimatedFareInr: estimateFareInr(
      match.durationMinutes,
      travelClass,
      match.train.t
    ),
    connections: 0,
  };
}

function pickClassForTrain(
  train: CompactTrain,
  preferredClass: string
): string {
  if (train.cl.includes(preferredClass)) return preferredClass;
  if (train.cl.length > 0) return train.cl[0];
  return preferredClass;
}

function nextDateLabel(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return `${dateStr} (+1 day)`;
  parsed.setUTCDate(parsed.getUTCDate() + 1);
  return parsed.toISOString().slice(0, 10);
}

/**
 * Searches real Indian Railways schedules and nearby stations for alternative
 * travel options matching the passenger's booking and flexibility preferences.
 */
export function searchRealAlternatives(
  booking: MockBookingRecord,
  prefs: AlternativePreferences
): AlternativeJourneyOption[] {
  const idx = loadRailIndex();
  const results: AlternativeJourneyOption[] = [];
  const directMatches = findDirectTrainMatches(
    idx,
    booking.sourceCode,
    booking.destinationCode
  );
  const directTrainNumbers = new Set(directMatches.map((m) => m.train.no));

  // 1. Different direct trains on the same date
  const otherDirect = directMatches
    .filter((m) => m.train.no !== booking.trainNumber)
    .slice(0, 3);
  for (const m of otherDirect) {
    results.push(
      toAlternativeOption(
        idx,
        m,
        "same_date_direct",
        pickClassForTrain(m.train, booking.travelClass),
        booking.journeyDate
      )
    );
  }

  // 2. Different travel classes on the booked train
  if (prefs.travelClass) {
    const bookedTrainMatch =
      directMatches.find((m) => m.train.no === booking.trainNumber) ??
      directMatches[0];
    if (bookedTrainMatch) {
      const altClasses = bookedTrainMatch.train.cl.filter(
        (c) => c !== booking.travelClass
      );
      const chosenClasses =
        altClasses.length > 0
          ? altClasses.slice(0, 2)
          : [booking.travelClass === "2A" ? "3A" : "2A"];
      chosenClasses.forEach((cls, i) => {
        results.push(
          toAlternativeOption(
            idx,
            bookedTrainMatch,
            "different_class",
            cls,
            booking.journeyDate,
            { forceRegret: i === 1 && cls === "SL" }
          )
        );
      });
    }
  }

  // 3. Trains from nearby boarding stations (prefer trains not already serving origin, fallback to other trains)
  if (prefs.nearbyBoarding) {
    const nearbySrc = findNearbyStations(booking.sourceCode, 35, 6);
    let added = 0;
    for (const st of nearbySrc) {
      if (added >= 2) break;
      const allFromNearby = findDirectTrainMatches(
        idx,
        st.code,
        booking.destinationCode
      ).filter((m) => m.train.no !== booking.trainNumber);
      const distinctMatches = allFromNearby.filter(
        (m) => !directTrainNumbers.has(m.train.no)
      );
      const chosen = distinctMatches[0] ?? allFromNearby[0];
      if (chosen) {
        results.push(
          toAlternativeOption(
            idx,
            chosen,
            "nearby_boarding",
            pickClassForTrain(chosen.train, booking.travelClass),
            booking.journeyDate,
            { idSuffix: `-${st.code}` }
          )
        );
        added++;
      }
    }
  }

  // 4. Trains arriving at nearby destination stations (prefer trains not already serving destination)
  if (prefs.nearbyDestination) {
    const nearbyDst = findNearbyStations(booking.destinationCode, 35, 6);
    let added = 0;
    for (const st of nearbyDst) {
      if (added >= 2) break;
      const allToNearby = findDirectTrainMatches(
        idx,
        booking.sourceCode,
        st.code
      ).filter((m) => m.train.no !== booking.trainNumber);
      const distinctMatches = allToNearby.filter(
        (m) => !directTrainNumbers.has(m.train.no)
      );
      const chosen = distinctMatches[0] ?? allToNearby[0];
      if (chosen) {
        results.push(
          toAlternativeOption(
            idx,
            chosen,
            "nearby_destination",
            pickClassForTrain(chosen.train, booking.travelClass),
            booking.journeyDate,
            { idSuffix: `-${st.code}` }
          )
        );
        added++;
      }
    }
  }

  // 5. Trains on alternative dates
  if (prefs.travelDate && directMatches[0]) {
    results.push(
      toAlternativeOption(
        idx,
        directMatches[0],
        "alternate_date",
        pickClassForTrain(directMatches[0].train, booking.travelClass),
        nextDateLabel(booking.journeyDate),
        { idSuffix: "-nextday" }
      )
    );
  }

  // 6. Connecting train routes (1-stop via shared intermediate junction)
  if (prefs.connectingTrains) {
    const srcCode = resolveCode(booking.sourceCode);
    const dstCode = resolveCode(booking.destinationCode);
    const srcTrainNos = (idx.stationToTrains.get(srcCode) ?? []).slice(0, 25);
    const dstTrainSet = new Set(idx.stationToTrains.get(dstCode) ?? []);

    const usedPairs = new Set<string>();
    let addedConn = 0;
    for (const t1No of srcTrainNos) {
      if (addedConn >= 2) break;
      if (t1No === booking.trainNumber) continue;
      const stops1 = idx.schedulesByTrain[t1No];
      const tr1 = idx.trainsByNo.get(t1No);
      if (!stops1 || !tr1) continue;
      const s1Idx = stops1.findIndex((s) => s[0] === srcCode);
      if (s1Idx === -1) continue;

      for (let j = s1Idx + 1; j < stops1.length; j++) {
        if (addedConn >= 2) break;
        const hubStop = stops1[j];
        const hubCode = hubStop[0];
        if (hubCode === dstCode) continue;
        const leg1Min = computeStopDurationMinutes(stops1[s1Idx], hubStop);
        if (leg1Min < 90) continue;
        const hubTrains = idx.stationToTrains.get(hubCode) ?? [];

        for (const t2No of hubTrains) {
          if (t2No === t1No || directTrainNumbers.has(t2No) || !dstTrainSet.has(t2No)) continue;
          const pairKey = `${t1No}+${t2No}`;
          if (usedPairs.has(pairKey)) continue;
          const stops2 = idx.schedulesByTrain[t2No];
          const tr2 = idx.trainsByNo.get(t2No);
          if (!stops2 || !tr2) continue;
          const h2Idx = stops2.findIndex((s) => s[0] === hubCode);
          const d2Idx = stops2.findIndex((s, k) => k > h2Idx && s[0] === dstCode);
          if (h2Idx === -1 || d2Idx === -1) continue;

          const leg2Min = computeStopDurationMinutes(stops2[h2Idx], stops2[d2Idx]);
          if (leg2Min < 90) continue;

          const hubArrMin = parseHhMm(hubStop[1] || hubStop[2]);
          const hubDepMin = parseHhMm(stops2[h2Idx][2] || stops2[h2Idx][1]);
          let layover = hubDepMin - hubArrMin;
          if (layover < 0) layover += 1440;
          if (layover < 45 || layover > 240) continue;

          usedPairs.add(pairKey);
          const totalMin = leg1Min + layover + leg2Min;
          const cls = pickClassForTrain(tr1, booking.travelClass);
          const avail = buildSimulatedAvailability(`conn-${t1No}-${t2No}-${cls}`);
          const hubName = stationDisplayName(idx, hubCode);

          results.push({
            id: `real-conn-${t1No}-${t2No}-${hubCode}`,
            category: "connecting",
            trainNumber: `${t1No} + ${t2No}`,
            trainName: `${tr1.n} + ${tr2.n}`,
            trainNameHi: `${tr1.n} + ${tr2.n}`,
            boardingStation: stationDisplayName(idx, srcCode),
            boardingCode: srcCode,
            destinationStation: stationDisplayName(idx, dstCode),
            destinationCode: dstCode,
            journeyDate: booking.journeyDate,
            departureTime: stops1[s1Idx][2] || stops1[s1Idx][1] || tr1.dep,
            arrivalTime: stops2[d2Idx][1] || stops2[d2Idx][2] || tr2.arr,
            duration: formatDuration(totalMin),
            durationMinutes: totalMin,
            travelClass: cls,
            availabilityType: avail.availabilityType,
            availabilityLabel: avail.availabilityLabel,
            availabilityLabelHi: avail.availabilityLabelHi,
            estimatedFareInr: estimateFareInr(totalMin, cls, tr1.t),
            connections: 1,
            transferDuration: formatDuration(layover),
            transferStation: hubName,
          });
          addedConn++;
          break;
        }
      }
    }
  }

  // Apply budget and max-duration filters when enabled
  const filtered = results.filter((opt) => {
    if (prefs.budget && prefs.maxBudgetInr && opt.estimatedFareInr > prefs.maxBudgetInr) {
      return false;
    }
    if (
      prefs.maxDuration &&
      prefs.maxDurationHours &&
      opt.durationMinutes > prefs.maxDurationHours * 60
    ) {
      return false;
    }
    return true;
  });

  return filtered.length > 0 ? filtered : results.slice(0, 3);
}
