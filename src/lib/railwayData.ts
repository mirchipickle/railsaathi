/**
 * Reliable Data & Provenance Layer for RailSaathi V2
 *
 * Strictly separates:
 * - Demo Mode (simulated educational scenarios)
 * - Real Journey Mode (user-provided data verified on authorized platforms)
 *
 * Never substitutes simulated fares or availability when real data is missing.
 */

export type DataMode = "demo" | "real_verified";

export type VerificationStatus = "simulated" | "verified" | "unverified";

export type TrainClass = "1A" | "2A" | "3A" | "SL" | "CC" | "any";

export interface DataProvenance {
  mode: DataMode;
  source: string;
  verificationStatus: VerificationStatus;
  lastUpdated: string;
}

export interface TicketInfo {
  /** Masked or demo-only identifier; real PNRs are never persisted to storage. */
  pnrDisplay: string;
  trainNumber: string;
  trainName: string;
  origin: string;
  destination: string;
  travelDate: string;
  travelClass: Exclude<TrainClass, "any">;
  currentStatus: string;
  passengers: number;
  provenance: DataProvenance;
}

export interface AlternativeTrain {
  id: string;
  trainNumber: string;
  trainName: string;
  boardingStation: string;
  destinationStation: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  travelClass: Exclude<TrainClass, "any">;
  /** e.g. "AVL 12", "RAC 4", "WL 3", or "Unavailable / Unverified" */
  availabilityText: string;
  /** Numeric available confirmed seats if known; null if WL or unverified */
  availableSeats: number | null;
  /** Fare per passenger in INR; null if unverified */
  farePerPassenger: number | null;
  isConnecting: boolean;
  requiresDateFlexibility: boolean;
  provenance: DataProvenance;
}

export const AUTHORIZED_PLATFORMS = [
  {
    name: "IRCTC Official",
    url: "https://www.irctc.co.in/nget/train-search",
    purposeEn: "Book tickets, check live availability & fares",
    purposeHi: "टिकट बुक करें, लाइव उपलब्धता और किराया देखें",
  },
  {
    name: "NTES (National Train Enquiry)",
    url: "https://enquiry.indianrail.gov.in/mntes/",
    purposeEn: "Check official train schedules & running status",
    purposeHi: "आधिकारिक ट्रेन समय-सारणी और रनिंग स्टेटस देखें",
  },
] as const;

export function getDemoTicket(pnr: string): TicketInfo | null {
  const now = new Date().toISOString();
  if (pnr === "0000000001") {
    return {
      pnrDisplay: "0000000001 (Demo)",
      trainNumber: "12952",
      trainName: "Mumbai Rajdhani Express",
      origin: "NDLS",
      destination: "MMCT",
      travelDate: "2026-12-20",
      travelClass: "3A",
      currentStatus: "WL 14",
      passengers: 2,
      provenance: {
        mode: "demo",
        source: "RailSaathi Demo Dataset",
        verificationStatus: "simulated",
        lastUpdated: now,
      },
    };
  }

  if (pnr === "0000000002") {
    return {
      pnrDisplay: "0000000002 (Demo)",
      trainNumber: "12954",
      trainName: "August Kranti Rajdhani",
      origin: "NZM",
      destination: "MMCT",
      travelDate: "2026-12-20",
      travelClass: "3A",
      currentStatus: "RAC 8",
      passengers: 1,
      provenance: {
        mode: "demo",
        source: "RailSaathi Demo Dataset",
        verificationStatus: "simulated",
        lastUpdated: now,
      },
    };
  }

  if (pnr === "0000000003") {
    return {
      pnrDisplay: "0000000003 (Demo)",
      trainNumber: "12138",
      trainName: "Punjab Mail",
      origin: "NDLS",
      destination: "CSMT",
      travelDate: "2026-12-20",
      travelClass: "3A",
      currentStatus: "CNF",
      passengers: 1,
      provenance: {
        mode: "demo",
        source: "RailSaathi Demo Dataset",
        verificationStatus: "simulated",
        lastUpdated: now,
      },
    };
  }

  return null;
}

export function getDemoAlternatives(): AlternativeTrain[] {
  const now = new Date().toISOString();
  const simProvenance: DataProvenance = {
    mode: "demo",
    source: "RailSaathi Demo Dataset",
    verificationStatus: "simulated",
    lastUpdated: now,
  };

  return [
    {
      id: "demo-12954",
      trainNumber: "12954",
      trainName: "August Kranti Rajdhani",
      boardingStation: "NZM",
      destinationStation: "MMCT",
      departureTime: "17:15",
      arrivalTime: "10:05",
      duration: "16h 50m",
      travelClass: "3A",
      availabilityText: "AVL 6",
      availableSeats: 6,
      farePerPassenger: 2790,
      isConnecting: false,
      requiresDateFlexibility: false,
      provenance: simProvenance,
    },
    {
      id: "demo-12926",
      trainNumber: "12926",
      trainName: "Paschim Express",
      boardingStation: "NDLS",
      destinationStation: "BDTS",
      departureTime: "16:35",
      arrivalTime: "14:55",
      duration: "22h 20m",
      travelClass: "3A",
      availabilityText: "AVL 18",
      availableSeats: 18,
      farePerPassenger: 1680,
      isConnecting: false,
      requiresDateFlexibility: false,
      provenance: simProvenance,
    },
    {
      id: "demo-22222",
      trainNumber: "22222",
      trainName: "CSMT Rajdhani",
      boardingStation: "NZM",
      destinationStation: "CSMT",
      departureTime: "16:55",
      arrivalTime: "11:15",
      duration: "18h 20m",
      travelClass: "2A",
      availabilityText: "AVL 2",
      availableSeats: 2,
      farePerPassenger: 3950,
      isConnecting: false,
      requiresDateFlexibility: false,
      provenance: simProvenance,
    },
    {
      id: "demo-12904",
      trainNumber: "12904",
      trainName: "Golden Temple Mail",
      boardingStation: "NZM",
      destinationStation: "MMCT",
      departureTime: "04:00",
      arrivalTime: "23:35",
      duration: "19h 35m",
      travelClass: "SL",
      availabilityText: "AVL 24",
      availableSeats: 24,
      farePerPassenger: 640,
      isConnecting: false,
      requiresDateFlexibility: true,
      provenance: simProvenance,
    },
  ];
}
