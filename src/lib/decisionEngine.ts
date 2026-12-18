/**
 * Constraint-Aware Decision Engine for RailSaathi V2
 *
 * Evaluates alternative trains against all mandatory and flexible user
 * constraints. Never recommends an unverified option as viable, and never
 * guarantees ticket confirmation or provides unsupported probabilities.
 */

import type { AlternativeTrain, TrainClass } from "./railwayData";

export interface TravelConstraints {
  origin: string;
  destination: string;
  travelDate: string;
  /** 24h HH:MM format (e.g. "12:00") or "any" */
  latestArrivalTime: string;
  passengers: number;
  /** Maximum total group budget in INR, or null if no limit */
  maxBudget: number | null;
  preferredClass: TrainClass;
  dateFlexible: boolean;
  stationFlexible: boolean;
  allowSplitOrConnecting: boolean;
}

export type MatchStatus =
  | "viable"
  | "tradeoff"
  | "fails_constraints"
  | "unverified";

export interface EvaluatedAlternative {
  alternative: AlternativeTrain;
  matchStatus: MatchStatus;
  totalGroupFare: number | null;
  reasonsEn: string[];
  reasonsHi: string[];
  tradeOffsEn: string[];
  tradeOffsHi: string[];
}

export function createDefaultConstraints(
  origin = "NDLS",
  destination = "MMCT",
  travelDate = "2026-12-20",
  passengers = 2
): TravelConstraints {
  return {
    origin,
    destination,
    travelDate,
    latestArrivalTime: "any",
    passengers,
    maxBudget: null,
    preferredClass: "3A",
    dateFlexible: false,
    stationFlexible: true,
    allowSplitOrConnecting: false,
  };
}

function parseTimeToMinutes(hhmm: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const mins = Number(match[2]);
  if (hours < 0 || hours > 23 || mins < 0 || mins > 59) return null;
  return hours * 60 + mins;
}

export function evaluateAlternative(
  alt: AlternativeTrain,
  constraints: TravelConstraints
): EvaluatedAlternative {
  const reasonsEn: string[] = [];
  const reasonsHi: string[] = [];
  const tradeOffsEn: string[] = [];
  const tradeOffsHi: string[] = [];

  const totalGroupFare =
    alt.farePerPassenger !== null
      ? alt.farePerPassenger * constraints.passengers
      : null;

  // 1. Verification check
  const isUnverified =
    alt.provenance.verificationStatus === "unverified" ||
    alt.availableSeats === null ||
    alt.farePerPassenger === null;

  if (isUnverified) {
    reasonsEn.push(
      "Availability or fare is unverified — verify on IRCTC before deciding."
    );
    reasonsHi.push(
      "उपलब्धता या किराया सत्यापित नहीं है — निर्णय लेने से पहले IRCTC पर जांचें।"
    );
    return {
      alternative: alt,
      matchStatus: "unverified",
      totalGroupFare,
      reasonsEn,
      reasonsHi,
      tradeOffsEn,
      tradeOffsHi,
    };
  }

  let fails = false;
  let hasTradeoff = false;

  // 2. Group availability check
  if (alt.availableSeats! < constraints.passengers) {
    if (constraints.allowSplitOrConnecting && alt.availableSeats! >= 1) {
      hasTradeoff = true;
      tradeOffsEn.push(
        `Only ${alt.availableSeats} seat(s) available for ${constraints.passengers} passengers (requires splitting group).`
      );
      tradeOffsHi.push(
        `${constraints.passengers} यात्रियों के लिए केवल ${alt.availableSeats} सीटें उपलब्ध हैं (समूह को अलग करना होगा)।`
      );
    } else {
      fails = true;
      reasonsEn.push(
        `Insufficient seats: ${alt.availableSeats} available, need ${constraints.passengers}.`
      );
      reasonsHi.push(
        `पर्याप्त सीटें नहीं: ${alt.availableSeats} उपलब्ध, ${constraints.passengers} चाहिए।`
      );
    }
  } else {
    reasonsEn.push(
      `Seats available (${alt.availabilityText}) for ${constraints.passengers} passenger(s).`
    );
    reasonsHi.push(
      `${constraints.passengers} यात्री(यों) के लिए सीटें उपलब्ध (${alt.availabilityText})।`
    );
  }

  // 3. Budget check
  if (constraints.maxBudget !== null && totalGroupFare !== null) {
    if (totalGroupFare > constraints.maxBudget) {
      fails = true;
      reasonsEn.push(
        `Total fare ₹${totalGroupFare} exceeds budget ₹${constraints.maxBudget}.`
      );
      reasonsHi.push(
        `कुल किराया ₹${totalGroupFare} आपके बजट ₹${constraints.maxBudget} से अधिक है।`
      );
    } else {
      reasonsEn.push(
        `Within budget: ₹${totalGroupFare} total (₹${alt.farePerPassenger}/pax).`
      );
      reasonsHi.push(
        `बजट के भीतर: कुल ₹${totalGroupFare} (₹${alt.farePerPassenger}/यात्री)।`
      );
    }
  }

  // 4. Arrival deadline check
  if (constraints.latestArrivalTime !== "any") {
    const deadlineMins = parseTimeToMinutes(constraints.latestArrivalTime);
    const arrivalMins = parseTimeToMinutes(alt.arrivalTime);
    if (deadlineMins !== null && arrivalMins !== null && arrivalMins > deadlineMins) {
      fails = true;
      reasonsEn.push(
        `Arrives at ${alt.arrivalTime}, after your ${constraints.latestArrivalTime} deadline.`
      );
      reasonsHi.push(
        `आगमन ${alt.arrivalTime} पर है, जो आपकी ${constraints.latestArrivalTime} समय-सीमा के बाद है।`
      );
    }
  }

  // 5. Station flexibility check
  const sameOrigin =
    alt.boardingStation.toUpperCase() === constraints.origin.toUpperCase();
  const sameDest =
    alt.destinationStation.toUpperCase() === constraints.destination.toUpperCase();

  if (!sameOrigin || !sameDest) {
    if (!constraints.stationFlexible) {
      fails = true;
      reasonsEn.push(
        `Uses alternate station (${alt.boardingStation} → ${alt.destinationStation}) and station flexibility is off.`
      );
      reasonsHi.push(
        `वैकल्पिक स्टेशन (${alt.boardingStation} → ${alt.destinationStation}) का उपयोग करता है।`
      );
    } else {
      hasTradeoff = true;
      tradeOffsEn.push(
        `Alternate station: ${alt.boardingStation} → ${alt.destinationStation}.`
      );
      tradeOffsHi.push(
        `वैकल्पिक स्टेशन: ${alt.boardingStation} → ${alt.destinationStation}।`
      );
    }
  }

  // 6. Date flexibility check
  if (alt.requiresDateFlexibility && !constraints.dateFlexible) {
    fails = true;
    reasonsEn.push("Requires date flexibility.");
    reasonsHi.push("यात्रा तिथि में लचीलापन आवश्यक है।");
  } else if (alt.requiresDateFlexibility) {
    hasTradeoff = true;
    tradeOffsEn.push("Requires flexible travel date.");
    tradeOffsHi.push("लचीली यात्रा तिथि आवश्यक है।");
  }

  // 7. Class preference check
  if (
    constraints.preferredClass !== "any" &&
    alt.travelClass !== constraints.preferredClass
  ) {
    hasTradeoff = true;
    tradeOffsEn.push(
      `Class is ${alt.travelClass} (preferred ${constraints.preferredClass}).`
    );
    tradeOffsHi.push(
      `श्रेणी ${alt.travelClass} है (पसंदीदा ${constraints.preferredClass})।`
    );
  }

  // 8. Connecting journey check
  if (alt.isConnecting) {
    if (!constraints.allowSplitOrConnecting) {
      fails = true;
      reasonsEn.push("Connecting journey not enabled in your constraints.");
      reasonsHi.push("कनेक्टिंग यात्रा आपकी शर्तों में सक्षम नहीं है।");
    } else {
      hasTradeoff = true;
      tradeOffsEn.push("Requires a connecting train transfer.");
      tradeOffsHi.push("कनेक्टिंग ट्रेन बदलनी होगी।");
    }
  }

  const matchStatus: MatchStatus = fails
    ? "fails_constraints"
    : hasTradeoff
      ? "tradeoff"
      : "viable";

  return {
    alternative: alt,
    matchStatus,
    totalGroupFare,
    reasonsEn,
    reasonsHi,
    tradeOffsEn,
    tradeOffsHi,
  };
}

export function compareAlternatives(
  alternatives: AlternativeTrain[],
  constraints: TravelConstraints
): EvaluatedAlternative[] {
  const rank: Record<MatchStatus, number> = {
    viable: 0,
    tradeoff: 1,
    unverified: 2,
    fails_constraints: 3,
  };

  return alternatives
    .map((alt) => evaluateAlternative(alt, constraints))
    .sort((a, b) => rank[a.matchStatus] - rank[b.matchStatus]);
}
