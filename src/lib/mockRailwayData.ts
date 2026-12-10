/**
 * Simulated Railway Dataset & Repository Layer for RailSaathi Phase 1.1.
 *
 * Kept strictly separated from UI components and conversation logic so this
 * module can be replaced with a Supabase-backed repository in Phase 2.
 *
 * IMPORTANT: All data in this file is simulated for educational/prototype use.
 * Never store or transmit real passenger information or real PNRs here.
 */

export type TicketStatusCode =
  | "CNF"
  | "RAC"
  | "WL"
  | "GNWL"
  | "RLWL"
  | "RLGN"
  | "PQWL"
  | "TQWL"
  | "RQWL"
  | "RSWL"
  | "CAN"
  | "MIXED";

export type TicketColorTone = "green" | "blue" | "amber" | "red";

/**
 * Availability results returned when searching trains (never an issued ticket status).
 * REGRET means no further waitlisted booking is permitted for that train/class.
 */
export type AvailabilityStatusType = "AVAILABLE" | "RAC" | "WL" | "REGRET";

export type TicketType = "E-Ticket" | "Counter Ticket";
export type ChartStatus = "prepared" | "not_prepared";

export type AlternativeCategory =
  | "same_date_direct"
  | "different_class"
  | "nearby_boarding"
  | "nearby_destination"
  | "alternate_date"
  | "connecting";

export interface PassengerStatusRecord {
  passengerLabel: string;
  passengerLabelHi: string;
  bookingStatus: string;
  currentStatus: string;
  statusCode: Exclude<TicketStatusCode, "MIXED">;
  colorTone: TicketColorTone;
  coach?: string;
  berth?: string;
  berthType?: string;
}

export interface MockBookingRecord {
  pnr: string;
  trainNumber: string;
  trainName: string;
  trainNameHi: string;
  sourceCode: string;
  sourceName: string;
  sourceNameHi: string;
  destinationCode: string;
  destinationName: string;
  destinationNameHi: string;
  journeyDate: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  travelClass: string;
  bookingQuota: string;
  ticketType: TicketType;
  bookingStatus: string;
  currentStatus: string;
  statusCode: TicketStatusCode;
  colorTone: TicketColorTone;
  passengerCount: number;
  passengers: PassengerStatusRecord[];
  chartStatus: ChartStatus;
  coachSummary?: string;
  berthSummary?: string;
  isFullyWaitlistedAfterChart?: boolean;
  scenarioTag: string;
  scenarioTagHi: string;
  lastUpdatedAt?: string;
}

export function formatIstTimestamp(isoDate?: string): string {
  const date = isoDate ? new Date(isoDate) : new Date();
  if (Number.isNaN(date.getTime())) return "Simulated IST";
  return (
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(date) + " IST"
  );
}

export type PnrLookupResult =
  | { kind: "found"; booking: MockBookingRecord }
  | {
      kind: "error";
      pnr: string;
      errorCode: string;
      reasonEn: string;
      reasonHi: string;
    }
  | { kind: "not_found" };

export interface AlternativeJourneyOption {
  id: string;
  category: AlternativeCategory;
  trainNumber: string;
  trainName: string;
  trainNameHi: string;
  boardingStation: string;
  boardingCode: string;
  destinationStation: string;
  destinationCode: string;
  journeyDate: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  durationMinutes: number;
  travelClass: string;
  availabilityType: AvailabilityStatusType;
  availabilityLabel: string;
  availabilityLabelHi: string;
  estimatedFareInr: number;
  connections: number;
  transferDuration?: string;
  transferStation?: string;
}

export interface MockTrainTrackingPreview {
  trainNumber: string;
  currentLocation: string;
  currentLocationHi: string;
  lastCrossedStation: string;
  nextStation: string;
  scheduledArrival: string;
  estimatedArrival: string;
  delayMinutes: number;
  platform: string;
  upcomingStops: Array<{
    station: string;
    scheduledTime: string;
    estimatedTime: string;
  }>;
  destinationArrivalEstimate: string;
}

export interface MockReservationChartCoach {
  coach: string;
  travelClass: string;
  vacantBerths: number;
  racBerths: number;
  berthSummary: string;
  berthSummaryHi: string;
}

export interface StationVacantBerth {
  coach: string;
  berth: string;
  berthType: string;
  travelClass: string;
  availabilityKind: "vacant_now" | "vacant_later";
  fromStation: string;
  fromStationHi: string;
  toStation: string;
  toStationHi: string;
  occupiedUntil?: string;
  occupiedUntilHi?: string;
  tteNote: string;
  tteNoteHi: string;
}

export interface MockReservationChart {
  pnr: string;
  trainNumber: string;
  chartStatus: ChartStatus;
  preparedAtLabel?: string;
  preparedAtLabelHi?: string;
  boardingStation: string;
  destinationStation: string;
  coaches: MockReservationChartCoach[];
  vacantBerthDetails?: StationVacantBerth[];
}

export interface DemoPnrSummary {
  pnr: string;
  label: string;
  labelHi: string;
  tone: TicketColorTone | "neutral";
}

export const DEMO_PNR_CATALOG: DemoPnrSummary[] = [
  { pnr: "0000000001", label: "GNWL 12", labelHi: "GNWL 12", tone: "amber" },
  { pnr: "0000000002", label: "WL 25", labelHi: "WL 25", tone: "amber" },
  { pnr: "0000000003", label: "RAC 4", labelHi: "RAC 4", tone: "blue" },
  {
    pnr: "0000000004",
    label: "Charted WL E-Ticket",
    labelHi: "चार्ट के बाद WL ई-टिकट",
    tone: "red",
  },
  {
    pnr: "0000000005",
    label: "Confirmed (CNF)",
    labelHi: "कन्फर्म (CNF)",
    tone: "green",
  },
  {
    pnr: "0000000006",
    label: "Mixed Statuses",
    labelHi: "मिश्रित स्थिति",
    tone: "amber",
  },
  {
    pnr: "0000000007",
    label: "Retrieval Error",
    labelHi: "डेटा त्रुटि",
    tone: "red",
  },
  { pnr: "0000000008", label: "RLWL 8", labelHi: "RLWL 8", tone: "amber" },
  { pnr: "0000000009", label: "PQWL 6", labelHi: "PQWL 6", tone: "amber" },
  { pnr: "0000000010", label: "TQWL 10", labelHi: "TQWL 10", tone: "amber" },
  {
    pnr: "0000000011",
    label: "Cancelled (CAN)",
    labelHi: "रद्द टिकट (CAN)",
    tone: "red",
  },
  { pnr: "0000000012", label: "RQWL 5", labelHi: "RQWL 5", tone: "amber" },
  {
    pnr: "0000000013",
    label: "Charted Mixed (2 CNF, 1 WL)",
    labelHi: "चार्ट के बाद मिश्रित (2 CNF, 1 WL)",
    tone: "amber",
  },
  { pnr: "0000000014", label: "RSWL 4", labelHi: "RSWL 4", tone: "amber" },
  { pnr: "0000000015", label: "RLGN 7", labelHi: "RLGN 7", tone: "amber" },
  {
    pnr: "0000000016",
    label: "Charted WL Counter Ticket",
    labelHi: "चार्ट के बाद WL काउंटर टिकट",
    tone: "red",
  },
  {
    pnr: "0000000017",
    label: "Waitlisted Counter Ticket",
    labelHi: "वेटलिस्ट काउंटर टिकट",
    tone: "amber",
  },
];

const MOCK_BOOKINGS: Record<string, MockBookingRecord> = {
  "0000000001": {
    pnr: "0000000001",
    trainNumber: "12760",
    trainName: "Charminar Express",
    trainNameHi: "चारमीनार एक्सप्रेस",
    sourceCode: "HYB",
    sourceName: "Hyderabad",
    sourceNameHi: "हैदराबाद",
    destinationCode: "MAS",
    destinationName: "Chennai",
    destinationNameHi: "चेन्नई",
    journeyDate: "2026-12-18",
    departureTime: "18:00",
    arrivalTime: "07:50",
    duration: "13h 50m",
    travelClass: "3A",
    bookingQuota: "GN (General)",
    ticketType: "E-Ticket",
    bookingStatus: "GNWL 25",
    currentStatus: "GNWL 12",
    statusCode: "GNWL",
    colorTone: "amber",
    passengerCount: 1,
    passengers: [
      {
        passengerLabel: "Passenger 1",
        passengerLabelHi: "यात्री 1",
        bookingStatus: "GNWL 25",
        currentStatus: "GNWL 12",
        statusCode: "GNWL",
        colorTone: "amber",
      },
    ],
    chartStatus: "not_prepared",
    scenarioTag: "GNWL 12",
    scenarioTagHi: "GNWL 12",
  },
  "0000000002": {
    pnr: "0000000002",
    trainNumber: "12952",
    trainName: "Mumbai Rajdhani Express",
    trainNameHi: "मुंबई राजधानी एक्सप्रेस",
    sourceCode: "NDLS",
    sourceName: "New Delhi",
    sourceNameHi: "नई दिल्ली",
    destinationCode: "MMCT",
    destinationName: "Mumbai Central",
    destinationNameHi: "मुंबई सेंट्रल",
    journeyDate: "2026-12-19",
    departureTime: "16:55",
    arrivalTime: "08:35",
    duration: "15h 40m",
    travelClass: "3A",
    bookingQuota: "GN (General)",
    ticketType: "E-Ticket",
    bookingStatus: "WL 40",
    currentStatus: "WL 25",
    statusCode: "WL",
    colorTone: "amber",
    passengerCount: 1,
    passengers: [
      {
        passengerLabel: "Passenger 1",
        passengerLabelHi: "यात्री 1",
        bookingStatus: "WL 40",
        currentStatus: "WL 25",
        statusCode: "WL",
        colorTone: "amber",
      },
    ],
    chartStatus: "not_prepared",
    scenarioTag: "WL 25",
    scenarioTagHi: "WL 25",
  },
  "0000000003": {
    pnr: "0000000003",
    trainNumber: "12622",
    trainName: "Tamil Nadu Express",
    trainNameHi: "तमिलनाडु एक्सप्रेस",
    sourceCode: "NDLS",
    sourceName: "New Delhi",
    sourceNameHi: "नई दिल्ली",
    destinationCode: "MAS",
    destinationName: "Chennai Central",
    destinationNameHi: "चेन्नई सेंट्रल",
    journeyDate: "2026-12-17",
    departureTime: "21:05",
    arrivalTime: "06:15",
    duration: "33h 10m",
    travelClass: "SL",
    bookingQuota: "GN (General)",
    ticketType: "E-Ticket",
    bookingStatus: "RAC 11",
    currentStatus: "RAC 4",
    statusCode: "RAC",
    colorTone: "blue",
    passengerCount: 1,
    passengers: [
      {
        passengerLabel: "Passenger 1",
        passengerLabelHi: "यात्री 1",
        bookingStatus: "RAC 11",
        currentStatus: "RAC 4",
        statusCode: "RAC",
        colorTone: "blue",
        berthType: "Shared Side Lower (unless upgraded)",
      },
    ],
    chartStatus: "not_prepared",
    scenarioTag: "RAC 4",
    scenarioTagHi: "RAC 4",
  },
  "0000000004": {
    pnr: "0000000004",
    trainNumber: "12802",
    trainName: "Purushottam Express",
    trainNameHi: "पुरुषोत्तम एक्सप्रेस",
    sourceCode: "NDLS",
    sourceName: "New Delhi",
    sourceNameHi: "नई दिल्ली",
    destinationCode: "PURI",
    destinationName: "Puri",
    destinationNameHi: "पुरी",
    journeyDate: "2026-12-08",
    departureTime: "22:40",
    arrivalTime: "05:25",
    duration: "30h 45m",
    travelClass: "3A",
    bookingQuota: "GN (General)",
    ticketType: "E-Ticket",
    bookingStatus: "GNWL 36",
    currentStatus: "WL 18 (Chart Prepared — E-Ticket Auto-Cancelled)",
    statusCode: "WL",
    colorTone: "red",
    passengerCount: 1,
    passengers: [
      {
        passengerLabel: "Passenger 1",
        passengerLabelHi: "यात्री 1",
        bookingStatus: "GNWL 36",
        currentStatus: "WL 18 (Not Confirmed)",
        statusCode: "WL",
        colorTone: "red",
      },
    ],
    chartStatus: "prepared",
    isFullyWaitlistedAfterChart: true,
    scenarioTag: "Waitlisted E-Ticket After Chart",
    scenarioTagHi: "चार्ट के बाद वेटलिस्ट ई-टिकट",
  },
  "0000000005": {
    pnr: "0000000005",
    trainNumber: "12302",
    trainName: "Howrah Rajdhani Express",
    trainNameHi: "हावड़ा राजधानी एक्सप्रेस",
    sourceCode: "NDLS",
    sourceName: "New Delhi",
    sourceNameHi: "नई दिल्ली",
    destinationCode: "HWH",
    destinationName: "Howrah Jn",
    destinationNameHi: "हावड़ा जंक्शन",
    journeyDate: "2026-12-10",
    departureTime: "16:50",
    arrivalTime: "09:55",
    duration: "17h 05m",
    travelClass: "2A",
    bookingQuota: "GN (General)",
    ticketType: "E-Ticket",
    bookingStatus: "CNF",
    currentStatus: "CNF (A2 / 18 Lower)",
    statusCode: "CNF",
    colorTone: "green",
    passengerCount: 1,
    passengers: [
      {
        passengerLabel: "Passenger 1",
        passengerLabelHi: "यात्री 1",
        bookingStatus: "CNF",
        currentStatus: "CNF",
        statusCode: "CNF",
        colorTone: "green",
        coach: "A2",
        berth: "18",
        berthType: "Lower Berth",
      },
    ],
    chartStatus: "prepared",
    coachSummary: "A2",
    berthSummary: "18 (Lower Berth)",
    scenarioTag: "Confirmed (CNF)",
    scenarioTagHi: "कन्फर्म (CNF)",
  },
  "0000000006": {
    pnr: "0000000006",
    trainNumber: "12424",
    trainName: "Dibrugarh Rajdhani Express",
    trainNameHi: "डिब्रूगढ़ राजधानी एक्सप्रेस",
    sourceCode: "NDLS",
    sourceName: "New Delhi",
    sourceNameHi: "नई दिल्ली",
    destinationCode: "GHY",
    destinationName: "Guwahati",
    destinationNameHi: "गुवाहाटी",
    journeyDate: "2026-12-16",
    departureTime: "16:20",
    arrivalTime: "18:55",
    duration: "26h 35m",
    travelClass: "3A",
    bookingQuota: "GN (General)",
    ticketType: "E-Ticket",
    bookingStatus: "CNF / WL 5 / WL 6",
    currentStatus: "Mixed (1 CNF, 1 RAC 2, 1 WL 3)",
    statusCode: "MIXED",
    colorTone: "amber",
    passengerCount: 3,
    passengers: [
      {
        passengerLabel: "Passenger 1",
        passengerLabelHi: "यात्री 1",
        bookingStatus: "CNF",
        currentStatus: "CNF (B4 / 24)",
        statusCode: "CNF",
        colorTone: "green",
        coach: "B4",
        berth: "24",
        berthType: "Side Upper",
      },
      {
        passengerLabel: "Passenger 2",
        passengerLabelHi: "यात्री 2",
        bookingStatus: "WL 5",
        currentStatus: "RAC 2",
        statusCode: "RAC",
        colorTone: "blue",
      },
      {
        passengerLabel: "Passenger 3",
        passengerLabelHi: "यात्री 3",
        bookingStatus: "WL 6",
        currentStatus: "WL 3",
        statusCode: "WL",
        colorTone: "amber",
      },
    ],
    chartStatus: "not_prepared",
    coachSummary: "B4 (Passenger 1)",
    berthSummary: "24 Side Upper (Passenger 1)",
    scenarioTag: "Mixed Passenger Statuses",
    scenarioTagHi: "मिश्रित यात्री स्थिति",
  },
  "0000000008": {
    pnr: "0000000008",
    trainNumber: "12138",
    trainName: "Punjab Mail",
    trainNameHi: "पंजाब मेल",
    sourceCode: "BPL",
    sourceName: "Bhopal Jn",
    sourceNameHi: "भोपाल जंक्शन",
    destinationCode: "CSMT",
    destinationName: "Mumbai CSMT",
    destinationNameHi: "मुंबई सीएसएमटी",
    journeyDate: "2026-12-20",
    departureTime: "16:40",
    arrivalTime: "07:35",
    duration: "14h 55m",
    travelClass: "3A",
    bookingQuota: "GN (Remote Location)",
    ticketType: "E-Ticket",
    bookingStatus: "RLWL 15",
    currentStatus: "RLWL 8",
    statusCode: "RLWL",
    colorTone: "amber",
    passengerCount: 1,
    passengers: [
      {
        passengerLabel: "Passenger 1",
        passengerLabelHi: "यात्री 1",
        bookingStatus: "RLWL 15",
        currentStatus: "RLWL 8",
        statusCode: "RLWL",
        colorTone: "amber",
      },
    ],
    chartStatus: "not_prepared",
    scenarioTag: "RLWL 8",
    scenarioTagHi: "RLWL 8",
  },
  "0000000009": {
    pnr: "0000000009",
    trainNumber: "12724",
    trainName: "Telangana Express",
    trainNameHi: "तेलंगाना एक्सप्रेस",
    sourceCode: "AGC",
    sourceName: "Agra Cantt",
    sourceNameHi: "आगरा कैंट",
    destinationCode: "KZJ",
    destinationName: "Kazipet Jn",
    destinationNameHi: "काज़ीपेट जंक्शन",
    journeyDate: "2026-12-21",
    departureTime: "19:15",
    arrivalTime: "14:20",
    duration: "19h 05m",
    travelClass: "SL",
    bookingQuota: "PQ (Pooled Quota)",
    ticketType: "E-Ticket",
    bookingStatus: "PQWL 14",
    currentStatus: "PQWL 6",
    statusCode: "PQWL",
    colorTone: "amber",
    passengerCount: 1,
    passengers: [
      {
        passengerLabel: "Passenger 1",
        passengerLabelHi: "यात्री 1",
        bookingStatus: "PQWL 14",
        currentStatus: "PQWL 6",
        statusCode: "PQWL",
        colorTone: "amber",
      },
    ],
    chartStatus: "not_prepared",
    scenarioTag: "PQWL 6",
    scenarioTagHi: "PQWL 6",
  },
  "0000000010": {
    pnr: "0000000010",
    trainNumber: "12904",
    trainName: "Golden Temple Mail",
    trainNameHi: "गोल्डन टेम्पल मेल",
    sourceCode: "ASR",
    sourceName: "Amritsar Jn",
    sourceNameHi: "अमृतसर जंक्शन",
    destinationCode: "MMCT",
    destinationName: "Mumbai Central",
    destinationNameHi: "मुंबई सेंट्रल",
    journeyDate: "2026-12-09",
    departureTime: "18:55",
    arrivalTime: "23:35",
    duration: "28h 40m",
    travelClass: "3A",
    bookingQuota: "TQ (Tatkal)",
    ticketType: "E-Ticket",
    bookingStatus: "TQWL 17",
    currentStatus: "TQWL 10",
    statusCode: "TQWL",
    colorTone: "amber",
    passengerCount: 1,
    passengers: [
      {
        passengerLabel: "Passenger 1",
        passengerLabelHi: "यात्री 1",
        bookingStatus: "TQWL 17",
        currentStatus: "TQWL 10",
        statusCode: "TQWL",
        colorTone: "amber",
      },
    ],
    chartStatus: "not_prepared",
    scenarioTag: "TQWL 10",
    scenarioTagHi: "TQWL 10",
  },
  "0000000011": {
    pnr: "0000000011",
    trainNumber: "12628",
    trainName: "Karnataka Express",
    trainNameHi: "कर्नाटक एक्सप्रेस",
    sourceCode: "NDLS",
    sourceName: "New Delhi",
    sourceNameHi: "नई दिल्ली",
    destinationCode: "SBC",
    destinationName: "KSR Bengaluru",
    destinationNameHi: "केएसआर बेंगलुरु",
    journeyDate: "2026-12-22",
    departureTime: "20:20",
    arrivalTime: "12:00",
    duration: "39h 40m",
    travelClass: "2A",
    bookingQuota: "GN (General)",
    ticketType: "E-Ticket",
    bookingStatus: "CNF (A1 / 11)",
    currentStatus: "CAN (Cancelled)",
    statusCode: "CAN",
    colorTone: "red",
    passengerCount: 1,
    passengers: [
      {
        passengerLabel: "Passenger 1",
        passengerLabelHi: "यात्री 1",
        bookingStatus: "CNF (A1 / 11)",
        currentStatus: "CAN",
        statusCode: "CAN",
        colorTone: "red",
      },
    ],
    chartStatus: "not_prepared",
    scenarioTag: "Cancelled (CAN)",
    scenarioTagHi: "रद्द टिकट (CAN)",
  },
  "0000000012": {
    pnr: "0000000012",
    trainNumber: "11078",
    trainName: "Jhelum Express",
    trainNameHi: "झेलम एक्सप्रेस",
    sourceCode: "PUNE",
    sourceName: "Pune Jn",
    sourceNameHi: "पुणे जंक्शन",
    destinationCode: "JAT",
    destinationName: "Jammu Tawi",
    destinationNameHi: "जम्मू तवी",
    journeyDate: "2026-12-23",
    departureTime: "17:20",
    arrivalTime: "09:45",
    duration: "40h 25m",
    travelClass: "SL",
    bookingQuota: "GN (Roadside Quota)",
    ticketType: "Counter Ticket",
    bookingStatus: "RQWL 9",
    currentStatus: "RQWL 5",
    statusCode: "RQWL",
    colorTone: "amber",
    passengerCount: 1,
    passengers: [
      {
        passengerLabel: "Passenger 1",
        passengerLabelHi: "यात्री 1",
        bookingStatus: "RQWL 9",
        currentStatus: "RQWL 5",
        statusCode: "RQWL",
        colorTone: "amber",
      },
    ],
    chartStatus: "not_prepared",
    scenarioTag: "RQWL 5 (Counter Ticket)",
    scenarioTagHi: "RQWL 5 (काउंटर टिकट)",
  },
  "0000000013": {
    pnr: "0000000013",
    trainNumber: "12951",
    trainName: "Mumbai Tejas Rajdhani Express",
    trainNameHi: "मुंबई तेजस राजधानी एक्सप्रेस",
    sourceCode: "MMCT",
    sourceName: "Mumbai Central",
    sourceNameHi: "मुंबई सेंट्रल",
    destinationCode: "NDLS",
    destinationName: "New Delhi",
    destinationNameHi: "नई दिल्ली",
    journeyDate: "2026-12-09",
    departureTime: "17:00",
    arrivalTime: "08:32",
    duration: "15h 32m",
    travelClass: "3A",
    bookingQuota: "GN (General)",
    ticketType: "E-Ticket",
    bookingStatus: "CNF / CNF / GNWL 8",
    currentStatus: "Mixed (2 CNF, 1 WL 2) — Chart Prepared",
    statusCode: "MIXED",
    colorTone: "amber",
    passengerCount: 3,
    passengers: [
      {
        passengerLabel: "Passenger 1",
        passengerLabelHi: "यात्री 1",
        bookingStatus: "CNF",
        currentStatus: "CNF (B2 / 34 Lower)",
        statusCode: "CNF",
        colorTone: "green",
        coach: "B2",
        berth: "34",
        berthType: "Lower",
      },
      {
        passengerLabel: "Passenger 2",
        passengerLabelHi: "यात्री 2",
        bookingStatus: "CNF",
        currentStatus: "CNF (B2 / 35 Middle)",
        statusCode: "CNF",
        colorTone: "green",
        coach: "B2",
        berth: "35",
        berthType: "Middle",
      },
      {
        passengerLabel: "Passenger 3",
        passengerLabelHi: "यात्री 3",
        bookingStatus: "GNWL 8",
        currentStatus: "WL 2",
        statusCode: "WL",
        colorTone: "amber",
      },
    ],
    chartStatus: "prepared",
    coachSummary: "B2 (Passengers 1 & 2)",
    berthSummary: "34 Lower, 35 Middle",
    scenarioTag: "Partially Confirmed (Chart Prepared)",
    scenarioTagHi: "आंशिक कन्फर्म (चार्ट तैयार)",
  },
  "0000000014": {
    pnr: "0000000014",
    trainNumber: "12056",
    trainName: "Dehradun Jan Shatabdi Express",
    trainNameHi: "देहरादून जन शताब्दी एक्सप्रेस",
    sourceCode: "DDN",
    sourceName: "Dehradun",
    sourceNameHi: "देहरादून",
    destinationCode: "NDLS",
    destinationName: "New Delhi",
    destinationNameHi: "नई दिल्ली",
    journeyDate: "2026-12-24",
    departureTime: "05:00",
    arrivalTime: "11:10",
    duration: "06h 10m",
    travelClass: "CC",
    bookingQuota: "GN (Roadside Station)",
    ticketType: "E-Ticket",
    bookingStatus: "RSWL 10",
    currentStatus: "RSWL 4",
    statusCode: "RSWL",
    colorTone: "amber",
    passengerCount: 1,
    passengers: [
      {
        passengerLabel: "Passenger 1",
        passengerLabelHi: "यात्री 1",
        bookingStatus: "RSWL 10",
        currentStatus: "RSWL 4",
        statusCode: "RSWL",
        colorTone: "amber",
      },
    ],
    chartStatus: "not_prepared",
    scenarioTag: "RSWL 4",
    scenarioTagHi: "RSWL 4",
  },
  "0000000015": {
    pnr: "0000000015",
    trainNumber: "12860",
    trainName: "Gitanjali Express",
    trainNameHi: "गीतांजलि एक्सप्रेस",
    sourceCode: "NGP",
    sourceName: "Nagpur Jn",
    sourceNameHi: "नागपुर जंक्शन",
    destinationCode: "HWH",
    destinationName: "Howrah Jn",
    destinationNameHi: "हावड़ा जंक्शन",
    journeyDate: "2026-12-25",
    departureTime: "19:00",
    arrivalTime: "12:30",
    duration: "17h 30m",
    travelClass: "3A",
    bookingQuota: "GN (Remote General)",
    ticketType: "E-Ticket",
    bookingStatus: "RLGN 14",
    currentStatus: "RLGN 7",
    statusCode: "RLGN",
    colorTone: "amber",
    passengerCount: 1,
    passengers: [
      {
        passengerLabel: "Passenger 1",
        passengerLabelHi: "यात्री 1",
        bookingStatus: "RLGN 14",
        currentStatus: "RLGN 7",
        statusCode: "RLGN",
        colorTone: "amber",
      },
    ],
    chartStatus: "not_prepared",
    scenarioTag: "RLGN 7",
    scenarioTagHi: "RLGN 7",
  },
  "0000000016": {
    pnr: "0000000016",
    trainNumber: "12130",
    trainName: "Azad Hind Express",
    trainNameHi: "आज़ाद हिंद एक्सप्रेस",
    sourceCode: "PUNE",
    sourceName: "Pune Jn",
    sourceNameHi: "पुणे जंक्शन",
    destinationCode: "HWH",
    destinationName: "Howrah Jn",
    destinationNameHi: "हावड़ा जंक्शन",
    journeyDate: "2026-12-08",
    departureTime: "18:35",
    arrivalTime: "03:50",
    duration: "33h 15m",
    travelClass: "SL",
    bookingQuota: "GN (General)",
    ticketType: "Counter Ticket",
    bookingStatus: "GNWL 22",
    currentStatus: "WL 6 (Chart Prepared — Counter Ticket)",
    statusCode: "WL",
    colorTone: "red",
    passengerCount: 1,
    passengers: [
      {
        passengerLabel: "Passenger 1",
        passengerLabelHi: "यात्री 1",
        bookingStatus: "GNWL 22",
        currentStatus: "WL 6 (Not Confirmed)",
        statusCode: "WL",
        colorTone: "red",
      },
    ],
    chartStatus: "prepared",
    isFullyWaitlistedAfterChart: true,
    scenarioTag: "Charted WL Counter Ticket",
    scenarioTagHi: "चार्ट के बाद WL काउंटर टिकट",
  },
  "0000000017": {
    pnr: "0000000017",
    trainNumber: "12702",
    trainName: "Hussain Sagar Express",
    trainNameHi: "हुसैन सागर एक्सप्रेस",
    sourceCode: "HYB",
    sourceName: "Hyderabad",
    sourceNameHi: "हैदराबाद",
    destinationCode: "CSTM",
    destinationName: "Mumbai CSMT",
    destinationNameHi: "मुंबई सीएसएमटी",
    journeyDate: "2026-12-26",
    departureTime: "14:50",
    arrivalTime: "04:55",
    duration: "14h 05m",
    travelClass: "SL",
    bookingQuota: "GN (General)",
    ticketType: "Counter Ticket",
    bookingStatus: "GNWL 19",
    currentStatus: "WL 9",
    statusCode: "WL",
    colorTone: "amber",
    passengerCount: 1,
    passengers: [
      {
        passengerLabel: "Passenger 1",
        passengerLabelHi: "यात्री 1",
        bookingStatus: "GNWL 19",
        currentStatus: "WL 9",
        statusCode: "WL",
        colorTone: "amber",
      },
    ],
    chartStatus: "not_prepared",
    scenarioTag: "Waitlisted Counter Ticket",
    scenarioTagHi: "वेटलिस्ट काउंटर टिकट",
  },
};

export function getAllMockBookings(): MockBookingRecord[] {
  return Object.values(MOCK_BOOKINGS);
}

const RETRIEVAL_ERROR_PNRS: Record<
  string,
  { errorCode: string; reasonEn: string; reasonHi: string }
> = {
  "0000000007": {
    errorCode: "DATA_UNAVAILABLE",
    reasonEn:
      "The data service did not respond in time. No ticket details could be loaded.",
    reasonHi:
      "डेटा सेवा से समय पर उत्तर नहीं मिल सका। टिकट विवरण लोड नहीं हो पाया।",
  },
};

const ROUTE_ALTERNATIVES: Record<string, AlternativeJourneyOption[]> = {
  "HYB-MAS": [
    {
      id: "alt-hyb-mas-1",
      category: "same_date_direct",
      trainNumber: "12604",
      trainName: "Hyderabad - Chennai SF Express",
      trainNameHi: "हैदराबाद - चेन्नई सुपरफास्ट एक्सप्रेस",
      boardingStation: "Hyderabad (HYB)",
      boardingCode: "HYB",
      destinationStation: "Chennai Central (MAS)",
      destinationCode: "MAS",
      journeyDate: "2026-12-18",
      departureTime: "16:50",
      arrivalTime: "06:05",
      duration: "13h 15m",
      durationMinutes: 795,
      travelClass: "3A",
      availabilityType: "AVAILABLE",
      availabilityLabel: "AVAILABLE 14",
      availabilityLabelHi: "14 सीट उपलब्ध",
      estimatedFareInr: 1090,
      connections: 0,
    },
    {
      id: "alt-hyb-mas-2",
      category: "different_class",
      trainNumber: "12760",
      trainName: "Charminar Express",
      trainNameHi: "चारमीनार एक्सप्रेस",
      boardingStation: "Hyderabad (HYB)",
      boardingCode: "HYB",
      destinationStation: "Chennai Central (MAS)",
      destinationCode: "MAS",
      journeyDate: "2026-12-18",
      departureTime: "18:00",
      arrivalTime: "07:50",
      duration: "13h 50m",
      durationMinutes: 830,
      travelClass: "2A",
      availabilityType: "RAC",
      availabilityLabel: "RAC 3",
      availabilityLabelHi: "RAC 3",
      estimatedFareInr: 1580,
      connections: 0,
    },
    {
      id: "alt-hyb-mas-3",
      category: "different_class",
      trainNumber: "12760",
      trainName: "Charminar Express",
      trainNameHi: "चारमीनार एक्सप्रेस",
      boardingStation: "Hyderabad (HYB)",
      boardingCode: "HYB",
      destinationStation: "Chennai Central (MAS)",
      destinationCode: "MAS",
      journeyDate: "2026-12-18",
      departureTime: "18:00",
      arrivalTime: "07:50",
      duration: "13h 50m",
      durationMinutes: 830,
      travelClass: "SL",
      availabilityType: "REGRET",
      availabilityLabel: "REGRET (Booking Closed)",
      availabilityLabelHi: "REGRET (बुकिंग बंद)",
      estimatedFareInr: 415,
      connections: 0,
    },
    {
      id: "alt-hyb-mas-4",
      category: "nearby_boarding",
      trainNumber: "12734",
      trainName: "Narayanadri SF Express",
      trainNameHi: "नारायणाद्री सुपरफास्ट एक्सप्रेस",
      boardingStation: "Secunderabad Jn (SC)",
      boardingCode: "SC",
      destinationStation: "Chennai Central (MAS)",
      destinationCode: "MAS",
      journeyDate: "2026-12-18",
      departureTime: "18:25",
      arrivalTime: "07:10",
      duration: "12h 45m",
      durationMinutes: 765,
      travelClass: "3A",
      availabilityType: "AVAILABLE",
      availabilityLabel: "AVAILABLE 9",
      availabilityLabelHi: "9 सीट उपलब्ध",
      estimatedFareInr: 1120,
      connections: 0,
    },
    {
      id: "alt-hyb-mas-5",
      category: "nearby_destination",
      trainNumber: "17652",
      trainName: "Kacheguda - Chengalpattu Express",
      trainNameHi: "काचेगुडा - चेंगलपट्टु एक्सप्रेस",
      boardingStation: "Kacheguda (KCG)",
      boardingCode: "KCG",
      destinationStation: "Chennai Egmore (MS)",
      destinationCode: "MS",
      journeyDate: "2026-12-18",
      departureTime: "17:00",
      arrivalTime: "07:25",
      duration: "14h 25m",
      durationMinutes: 865,
      travelClass: "3A",
      availabilityType: "AVAILABLE",
      availabilityLabel: "AVAILABLE 6",
      availabilityLabelHi: "6 सीट उपलब्ध",
      estimatedFareInr: 1055,
      connections: 0,
    },
    {
      id: "alt-hyb-mas-6",
      category: "alternate_date",
      trainNumber: "12760",
      trainName: "Charminar Express",
      trainNameHi: "चारमीनार एक्सप्रेस",
      boardingStation: "Hyderabad (HYB)",
      boardingCode: "HYB",
      destinationStation: "Chennai Central (MAS)",
      destinationCode: "MAS",
      journeyDate: "2026-12-19",
      departureTime: "18:00",
      arrivalTime: "07:50",
      duration: "13h 50m",
      durationMinutes: 830,
      travelClass: "3A",
      availabilityType: "AVAILABLE",
      availabilityLabel: "AVAILABLE 22",
      availabilityLabelHi: "22 सीट उपलब्ध",
      estimatedFareInr: 1090,
      connections: 0,
    },
    {
      id: "alt-hyb-mas-7",
      category: "connecting",
      trainNumber: "12796 + 12655",
      trainName: "Intercity + Navjeevan SF (via Vijayawada)",
      trainNameHi: "इंटरसिटी + नवजीवन SF (विजयवाड़ा होकर)",
      boardingStation: "Secunderabad Jn (SC)",
      boardingCode: "SC",
      destinationStation: "Chennai Central (MAS)",
      destinationCode: "MAS",
      journeyDate: "2026-12-18",
      departureTime: "15:10",
      arrivalTime: "06:40",
      duration: "15h 30m",
      durationMinutes: 930,
      travelClass: "3A",
      availabilityType: "AVAILABLE",
      availabilityLabel: "AVAILABLE 11",
      availabilityLabelHi: "11 सीट उपलब्ध",
      estimatedFareInr: 1240,
      connections: 1,
      transferDuration: "1h 20m",
      transferStation: "Vijayawada Jn (BZA)",
    },
  ],
  "NDLS-MMCT": [
    {
      id: "alt-ndls-mmct-1",
      category: "same_date_direct",
      trainNumber: "12954",
      trainName: "August Kranti Tejas Rajdhani",
      trainNameHi: "अगस्त क्रांति तेजस राजधानी",
      boardingStation: "Hazrat Nizamuddin (NZM)",
      boardingCode: "NZM",
      destinationStation: "Mumbai Central (MMCT)",
      destinationCode: "MMCT",
      journeyDate: "2026-12-19",
      departureTime: "17:15",
      arrivalTime: "10:05",
      duration: "16h 50m",
      durationMinutes: 1010,
      travelClass: "3A",
      availabilityType: "AVAILABLE",
      availabilityLabel: "AVAILABLE 12",
      availabilityLabelHi: "12 सीट उपलब्ध",
      estimatedFareInr: 2350,
      connections: 0,
    },
    {
      id: "alt-ndls-mmct-2",
      category: "different_class",
      trainNumber: "12952",
      trainName: "Mumbai Rajdhani Express",
      trainNameHi: "मुंबई राजधानी एक्सप्रेस",
      boardingStation: "New Delhi (NDLS)",
      boardingCode: "NDLS",
      destinationStation: "Mumbai Central (MMCT)",
      destinationCode: "MMCT",
      journeyDate: "2026-12-19",
      departureTime: "16:55",
      arrivalTime: "08:35",
      duration: "15h 40m",
      durationMinutes: 940,
      travelClass: "2A",
      availabilityType: "RAC",
      availabilityLabel: "RAC 5",
      availabilityLabelHi: "RAC 5",
      estimatedFareInr: 3180,
      connections: 0,
    },
    {
      id: "alt-ndls-mmct-3",
      category: "nearby_destination",
      trainNumber: "12926",
      trainName: "Paschim Express",
      trainNameHi: "पश्चिम एक्सप्रेस",
      boardingStation: "New Delhi (NDLS)",
      boardingCode: "NDLS",
      destinationStation: "Bandra Terminus (BDTS)",
      destinationCode: "BDTS",
      journeyDate: "2026-12-19",
      departureTime: "16:35",
      arrivalTime: "14:40",
      duration: "22h 05m",
      durationMinutes: 1325,
      travelClass: "3A",
      availabilityType: "AVAILABLE",
      availabilityLabel: "AVAILABLE 18",
      availabilityLabelHi: "18 सीट उपलब्ध",
      estimatedFareInr: 1590,
      connections: 0,
    },
    {
      id: "alt-ndls-mmct-4",
      category: "alternate_date",
      trainNumber: "12952",
      trainName: "Mumbai Rajdhani Express",
      trainNameHi: "मुंबई राजधानी एक्सप्रेस",
      boardingStation: "New Delhi (NDLS)",
      boardingCode: "NDLS",
      destinationStation: "Mumbai Central (MMCT)",
      destinationCode: "MMCT",
      journeyDate: "2026-12-20",
      departureTime: "16:55",
      arrivalTime: "08:35",
      duration: "15h 40m",
      durationMinutes: 940,
      travelClass: "3A",
      availabilityType: "AVAILABLE",
      availabilityLabel: "AVAILABLE 27",
      availabilityLabelHi: "27 सीट उपलब्ध",
      estimatedFareInr: 2290,
      connections: 0,
    },
    {
      id: "alt-ndls-mmct-5",
      category: "connecting",
      trainNumber: "12002 + 12956",
      trainName: "Shatabdi + Jaipur SF (via Kota)",
      trainNameHi: "शताब्दी + जयपुर SF (कोटा होकर)",
      boardingStation: "New Delhi (NDLS)",
      boardingCode: "NDLS",
      destinationStation: "Mumbai Central (MMCT)",
      destinationCode: "MMCT",
      journeyDate: "2026-12-19",
      departureTime: "13:15",
      arrivalTime: "06:55",
      duration: "17h 40m",
      durationMinutes: 1060,
      travelClass: "3A",
      availabilityType: "WL",
      availabilityLabel: "WL 4",
      availabilityLabelHi: "WL 4",
      estimatedFareInr: 2150,
      connections: 1,
      transferDuration: "1h 10m",
      transferStation: "Kota Jn (KOTA)",
    },
  ],
  "MMCT-NDLS": [
    {
      id: "alt-mmct-ndls-1",
      category: "same_date_direct",
      trainNumber: "12953",
      trainName: "August Kranti Tejas Rajdhani",
      trainNameHi: "अगस्त क्रांति तेजस राजधानी",
      boardingStation: "Mumbai Central (MMCT)",
      boardingCode: "MMCT",
      destinationStation: "Hazrat Nizamuddin (NZM)",
      destinationCode: "NZM",
      journeyDate: "2026-12-09",
      departureTime: "17:10",
      arrivalTime: "09:43",
      duration: "16h 33m",
      durationMinutes: 993,
      travelClass: "3A",
      availabilityType: "AVAILABLE",
      availabilityLabel: "AVAILABLE 7",
      availabilityLabelHi: "7 सीट उपलब्ध",
      estimatedFareInr: 2340,
      connections: 0,
    },
    {
      id: "alt-mmct-ndls-2",
      category: "different_class",
      trainNumber: "12951",
      trainName: "Mumbai Tejas Rajdhani Express",
      trainNameHi: "मुंबई तेजस राजधानी एक्सप्रेस",
      boardingStation: "Mumbai Central (MMCT)",
      boardingCode: "MMCT",
      destinationStation: "New Delhi (NDLS)",
      destinationCode: "NDLS",
      journeyDate: "2026-12-09",
      departureTime: "17:00",
      arrivalTime: "08:32",
      duration: "15h 32m",
      durationMinutes: 932,
      travelClass: "2A",
      availabilityType: "RAC",
      availabilityLabel: "RAC 2",
      availabilityLabelHi: "RAC 2",
      estimatedFareInr: 3190,
      connections: 0,
    },
    {
      id: "alt-mmct-ndls-3",
      category: "nearby_boarding",
      trainNumber: "12925",
      trainName: "Paschim Express",
      trainNameHi: "पश्चिम एक्सप्रेस",
      boardingStation: "Bandra Terminus (BDTS)",
      boardingCode: "BDTS",
      destinationStation: "New Delhi (NDLS)",
      destinationCode: "NDLS",
      journeyDate: "2026-12-09",
      departureTime: "11:25",
      arrivalTime: "10:40",
      duration: "23h 15m",
      durationMinutes: 1395,
      travelClass: "3A",
      availabilityType: "AVAILABLE",
      availabilityLabel: "AVAILABLE 15",
      availabilityLabelHi: "15 सीट उपलब्ध",
      estimatedFareInr: 1590,
      connections: 0,
    },
  ],
  "NDLS-MAS": [
    {
      id: "alt-ndls-mas-1",
      category: "same_date_direct",
      trainNumber: "12616",
      trainName: "Grand Trunk Express",
      trainNameHi: "ग्रैंड ट्रंक एक्सप्रेस",
      boardingStation: "New Delhi (NDLS)",
      boardingCode: "NDLS",
      destinationStation: "Chennai Central (MAS)",
      destinationCode: "MAS",
      journeyDate: "2026-12-17",
      departureTime: "16:10",
      arrivalTime: "04:15",
      duration: "36h 05m",
      durationMinutes: 2165,
      travelClass: "SL",
      availabilityType: "AVAILABLE",
      availabilityLabel: "AVAILABLE 19",
      availabilityLabelHi: "19 सीट उपलब्ध",
      estimatedFareInr: 845,
      connections: 0,
    },
    {
      id: "alt-ndls-mas-2",
      category: "different_class",
      trainNumber: "12622",
      trainName: "Tamil Nadu Express",
      trainNameHi: "तमिलनाडु एक्सप्रेस",
      boardingStation: "New Delhi (NDLS)",
      boardingCode: "NDLS",
      destinationStation: "Chennai Central (MAS)",
      destinationCode: "MAS",
      journeyDate: "2026-12-17",
      departureTime: "21:05",
      arrivalTime: "06:15",
      duration: "33h 10m",
      durationMinutes: 1990,
      travelClass: "3A",
      availabilityType: "RAC",
      availabilityLabel: "RAC 6",
      availabilityLabelHi: "RAC 6",
      estimatedFareInr: 2180,
      connections: 0,
    },
  ],
  "NDLS-GHY": [
    {
      id: "alt-ndls-ghy-1",
      category: "nearby_boarding",
      trainNumber: "12506",
      trainName: "North East Express",
      trainNameHi: "नॉर्थ ईस्ट एक्सप्रेस",
      boardingStation: "Anand Vihar Terminal (ANVT)",
      boardingCode: "ANVT",
      destinationStation: "Kamakhya (KYQ)",
      destinationCode: "KYQ",
      journeyDate: "2026-12-16",
      departureTime: "07:40",
      arrivalTime: "16:25",
      duration: "32h 45m",
      durationMinutes: 1965,
      travelClass: "3A",
      availabilityType: "AVAILABLE",
      availabilityLabel: "AVAILABLE 10",
      availabilityLabelHi: "10 सीट उपलब्ध",
      estimatedFareInr: 1860,
      connections: 0,
    },
    {
      id: "alt-ndls-ghy-2",
      category: "alternate_date",
      trainNumber: "12424",
      trainName: "Dibrugarh Rajdhani Express",
      trainNameHi: "डिब्रूगढ़ राजधानी एक्सप्रेस",
      boardingStation: "New Delhi (NDLS)",
      boardingCode: "NDLS",
      destinationStation: "Guwahati (GHY)",
      destinationCode: "GHY",
      journeyDate: "2026-12-17",
      departureTime: "16:20",
      arrivalTime: "18:55",
      duration: "26h 35m",
      durationMinutes: 1595,
      travelClass: "3A",
      availabilityType: "AVAILABLE",
      availabilityLabel: "AVAILABLE 14",
      availabilityLabelHi: "14 सीट उपलब्ध",
      estimatedFareInr: 2690,
      connections: 0,
    },
  ],
};

function buildGenericSimulatedAlternatives(
  booking: MockBookingRecord
): AlternativeJourneyOption[] {
  const routeLabel = `${booking.sourceCode}-${booking.destinationCode}`;
  return [
    {
      id: `alt-${routeLabel}-direct`,
      category: "same_date_direct",
      trainNumber: "22990",
      trainName: `${booking.sourceName} - ${booking.destinationName} SF Express`,
      trainNameHi: `${booking.sourceNameHi} - ${booking.destinationNameHi} सुपरफास्ट एक्सप्रेस`,
      boardingStation: `${booking.sourceName} (${booking.sourceCode})`,
      boardingCode: booking.sourceCode,
      destinationStation: `${booking.destinationName} (${booking.destinationCode})`,
      destinationCode: booking.destinationCode,
      journeyDate: booking.journeyDate,
      departureTime: "19:30",
      arrivalTime: "10:15",
      duration: booking.duration,
      durationMinutes: 885,
      travelClass: booking.travelClass,
      availabilityType: "AVAILABLE",
      availabilityLabel: "AVAILABLE 8",
      availabilityLabelHi: "8 सीट उपलब्ध",
      estimatedFareInr: booking.travelClass === "SL" ? 640 : 1490,
      connections: 0,
    },
    {
      id: `alt-${routeLabel}-class`,
      category: "different_class",
      trainNumber: booking.trainNumber,
      trainName: booking.trainName,
      trainNameHi: booking.trainNameHi,
      boardingStation: `${booking.sourceName} (${booking.sourceCode})`,
      boardingCode: booking.sourceCode,
      destinationStation: `${booking.destinationName} (${booking.destinationCode})`,
      destinationCode: booking.destinationCode,
      journeyDate: booking.journeyDate,
      departureTime: booking.departureTime,
      arrivalTime: booking.arrivalTime,
      duration: booking.duration,
      durationMinutes: 900,
      travelClass: booking.travelClass === "2A" ? "3A" : "2A",
      availabilityType: "RAC",
      availabilityLabel: "RAC 4",
      availabilityLabelHi: "RAC 4",
      estimatedFareInr: booking.travelClass === "2A" ? 1380 : 2190,
      connections: 0,
    },
    {
      id: `alt-${routeLabel}-altdate`,
      category: "alternate_date",
      trainNumber: booking.trainNumber,
      trainName: booking.trainName,
      trainNameHi: booking.trainNameHi,
      boardingStation: `${booking.sourceName} (${booking.sourceCode})`,
      boardingCode: booking.sourceCode,
      destinationStation: `${booking.destinationName} (${booking.destinationCode})`,
      destinationCode: booking.destinationCode,
      journeyDate: "Next Day (+1 day)",
      departureTime: booking.departureTime,
      arrivalTime: booking.arrivalTime,
      duration: booking.duration,
      durationMinutes: 900,
      travelClass: booking.travelClass,
      availabilityType: "AVAILABLE",
      availabilityLabel: "AVAILABLE 16",
      availabilityLabelHi: "16 सीट उपलब्ध",
      estimatedFareInr: booking.travelClass === "SL" ? 620 : 1450,
      connections: 0,
    },
    {
      id: `alt-${routeLabel}-connecting`,
      category: "connecting",
      trainNumber: "12090 + 12450",
      trainName: "Connecting Express Route",
      trainNameHi: "कनेक्टिंग एक्सप्रेस मार्ग",
      boardingStation: `${booking.sourceName} (${booking.sourceCode})`,
      boardingCode: booking.sourceCode,
      destinationStation: `${booking.destinationName} (${booking.destinationCode})`,
      destinationCode: booking.destinationCode,
      journeyDate: booking.journeyDate,
      departureTime: "15:20",
      arrivalTime: "09:40",
      duration: "18h 20m",
      durationMinutes: 1100,
      travelClass: booking.travelClass,
      availabilityType: "AVAILABLE",
      availabilityLabel: "AVAILABLE 5",
      availabilityLabelHi: "5 सीट उपलब्ध",
      estimatedFareInr: booking.travelClass === "SL" ? 720 : 1620,
      connections: 1,
      transferDuration: "1h 15m",
      transferStation: "Intermediate Junction",
    },
  ];
}

const MOCK_TRACKING_PREVIEWS: Record<string, MockTrainTrackingPreview> = {
  "12302": {
    trainNumber: "12302",
    currentLocation: "Approaching Kanpur Central (CNB)",
    currentLocationHi: "कानपुर सेंट्रल (CNB) के पास",
    lastCrossedStation: "Prayagraj Jn (PRYJ)",
    nextStation: "Kanpur Central (CNB)",
    scheduledArrival: "21:45",
    estimatedArrival: "21:57",
    delayMinutes: 12,
    platform: "Platform 4",
    upcomingStops: [
      {
        station: "Kanpur Central (CNB)",
        scheduledTime: "21:45",
        estimatedTime: "21:57",
      },
      {
        station: "Pt. DD Upadhyaya Jn (DDU)",
        scheduledTime: "01:30",
        estimatedTime: "01:40",
      },
      {
        station: "Howrah Jn (HWH)",
        scheduledTime: "09:55",
        estimatedTime: "10:05",
      },
    ],
    destinationArrivalEstimate: "10:05 (+10 min delay)",
  },
  "12622": {
    trainNumber: "12622",
    currentLocation: "Crossed Jhansi Jn (VGLJ)",
    currentLocationHi: "वीरांगना लक्ष्मीबाई झाँसी (VGLJ) पार",
    lastCrossedStation: "VGL Jhansi (VGLJ)",
    nextStation: "Bhopal Jn (BPL)",
    scheduledArrival: "06:35",
    estimatedArrival: "06:50",
    delayMinutes: 15,
    platform: "Platform 2",
    upcomingStops: [
      {
        station: "Bhopal Jn (BPL)",
        scheduledTime: "06:35",
        estimatedTime: "06:50",
      },
      {
        station: "Nagpur Jn (NGP)",
        scheduledTime: "13:05",
        estimatedTime: "13:20",
      },
      {
        station: "Chennai Central (MAS)",
        scheduledTime: "06:15",
        estimatedTime: "06:30",
      },
    ],
    destinationArrivalEstimate: "06:30 (+15 min delay)",
  },
};

const MOCK_RESERVATION_CHARTS: Record<string, MockReservationChart> = {
  "0000000005": {
    pnr: "0000000005",
    trainNumber: "12302",
    chartStatus: "prepared",
    preparedAtLabel: "12:50 (4 hrs before departure)",
    preparedAtLabelHi: "12:50 (प्रस्थान से 4 घंटे पहले)",
    boardingStation: "New Delhi (NDLS)",
    destinationStation: "Howrah Jn (HWH)",
    coaches: [
      {
        coach: "A1",
        travelClass: "2A",
        vacantBerths: 1,
        racBerths: 0,
        berthSummary: "1 vacant berth (NDLS → CNB segment)",
        berthSummaryHi: "1 खाली बर्थ (NDLS → CNB खंड)",
      },
      {
        coach: "A2",
        travelClass: "2A",
        vacantBerths: 0,
        racBerths: 0,
        berthSummary: "Your allotted coach (Berth 18 Lower) — Full",
        berthSummaryHi: "आपका कोच (बर्थ 18 लोअर) — पूर्ण",
      },
      {
        coach: "B1",
        travelClass: "3A",
        vacantBerths: 2,
        racBerths: 0,
        berthSummary: "2 vacant berths (PRYJ → HWH segment)",
        berthSummaryHi: "2 खाली बर्थ (PRYJ → HWH खंड)",
      },
    ],
    vacantBerthDetails: [
      {
        coach: "A1",
        berth: "29",
        berthType: "Side Lower",
        travelClass: "2A",
        availabilityKind: "vacant_now",
        fromStation: "New Delhi (NDLS)",
        fromStationHi: "नई दिल्ली (NDLS)",
        toStation: "Kanpur Central (CNB)",
        toStationHi: "कानपुर सेंट्रल (CNB)",
        tteNote: "Vacant from boarding station until Kanpur; consult TTE before occupying.",
        tteNoteHi: "बोर्डिंग से कानपुर तक खाली; बैठने से पहले TTE से संपर्क करें।",
      },
      {
        coach: "B1",
        berth: "44",
        berthType: "Upper",
        travelClass: "3A",
        availabilityKind: "vacant_later",
        fromStation: "Prayagraj Jn (PRYJ)",
        fromStationHi: "प्रयागराज जंक्शन (PRYJ)",
        toStation: "Howrah Jn (HWH)",
        toStationHi: "हावड़ा जंक्शन (HWH)",
        occupiedUntil: "Prayagraj Jn (PRYJ)",
        occupiedUntilHi: "प्रयागराज जंक्शन (PRYJ)",
        tteNote: "Becomes vacant after Prayagraj; consult TTE for allotment.",
        tteNoteHi: "प्रयागराज के बाद खाली होगी; आवंटन हेतु TTE से पूछें।",
      },
    ],
  },
  "0000000013": {
    pnr: "0000000013",
    trainNumber: "12951",
    chartStatus: "prepared",
    preparedAtLabel: "13:00 (4 hrs before departure)",
    preparedAtLabelHi: "13:00 (प्रस्थान से 4 घंटे पहले)",
    boardingStation: "Mumbai Central (MMCT)",
    destinationStation: "New Delhi (NDLS)",
    coaches: [
      {
        coach: "B2",
        travelClass: "3A",
        vacantBerths: 1,
        racBerths: 0,
        berthSummary: "Passengers 1 & 2 allotted (34, 35) • 1 vacant berth (MMCT → BRC)",
        berthSummaryHi: "यात्री 1 व 2 आवंटित (34, 35) • 1 खाली बर्थ (MMCT → BRC)",
      },
      {
        coach: "B3",
        travelClass: "3A",
        vacantBerths: 1,
        racBerths: 0,
        berthSummary: "1 berth becomes vacant from Surat (ST → NDLS)",
        berthSummaryHi: "1 बर्थ सूरत से खाली होगी (ST → NDLS)",
      },
      {
        coach: "B4",
        travelClass: "3A",
        vacantBerths: 1,
        racBerths: 0,
        berthSummary: "1 vacant berth across full route (MMCT → NDLS)",
        berthSummaryHi: "पूरे मार्ग पर 1 खाली बर्थ (MMCT → NDLS)",
      },
      {
        coach: "B5",
        travelClass: "3A",
        vacantBerths: 1,
        racBerths: 0,
        berthSummary: "1 berth becomes vacant from Kota Jn (KOTA → NDLS)",
        berthSummaryHi: "1 बर्थ कोटा जंक्शन से खाली होगी (KOTA → NDLS)",
      },
    ],
    vacantBerthDetails: [
      {
        coach: "B4",
        berth: "52",
        berthType: "Middle",
        travelClass: "3A",
        availabilityKind: "vacant_now",
        fromStation: "Mumbai Central (MMCT)",
        fromStationHi: "मुंबई सेंट्रल (MMCT)",
        toStation: "New Delhi (NDLS)",
        toStationHi: "नई दिल्ली (NDLS)",
        tteNote: "Vacant across full journey — consult TTE immediately after boarding to request allotment for waitlisted passenger.",
        tteNoteHi: "पूरी यात्रा के लिए खाली — प्रतीक्षा सूची यात्री के लिए चढ़ने के बाद तुरंत TTE से संपर्क करें।",
      },
      {
        coach: "B2",
        berth: "41",
        berthType: "Side Lower",
        travelClass: "3A",
        availabilityKind: "vacant_now",
        fromStation: "Mumbai Central (MMCT)",
        fromStationHi: "मुंबई सेंट्रल (MMCT)",
        toStation: "Vadodara Jn (BRC)",
        toStationHi: "वडोदरा जंक्शन (BRC)",
        tteNote: "Vacant from Mumbai Central to Vadodara (same coach as Passengers 1 & 2) — ask TTE for temporary occupancy.",
        tteNoteHi: "मुंबई सेंट्रल से वडोदरा तक खाली (यात्री 1 व 2 के ही कोच में) — अस्थायी उपयोग हेतु TTE से बात करें।",
      },
      {
        coach: "B3",
        berth: "12",
        berthType: "Lower",
        travelClass: "3A",
        availabilityKind: "vacant_later",
        fromStation: "Surat (ST)",
        fromStationHi: "सूरत (ST)",
        toStation: "New Delhi (NDLS)",
        toStationHi: "नई दिल्ली (NDLS)",
        occupiedUntil: "Surat (ST)",
        occupiedUntilHi: "सूरत (ST)",
        tteNote: "Occupied MMCT → Surat; becomes vacant from Surat to New Delhi. Consult TTE to reserve/occupy from Surat.",
        tteNoteHi: "MMCT → सूरत तक भरी है; सूरत से नई दिल्ली तक खाली होगी। सूरत से बर्थ लेने हेतु TTE से बात करें।",
      },
      {
        coach: "B5",
        berth: "27",
        berthType: "Upper",
        travelClass: "3A",
        availabilityKind: "vacant_later",
        fromStation: "Kota Jn (KOTA)",
        fromStationHi: "कोटा जंक्शन (KOTA)",
        toStation: "New Delhi (NDLS)",
        toStationHi: "नई दिल्ली (NDLS)",
        occupiedUntil: "Kota Jn (KOTA)",
        occupiedUntilHi: "कोटा जंक्शन (KOTA)",
        tteNote: "Occupied MMCT → Kota Jn; becomes vacant from Kota Jn to New Delhi. Check with TTE.",
        tteNoteHi: "MMCT → कोटा तक भरी है; कोटा से नई दिल्ली तक खाली होगी। TTE से पुष्टि करें।",
      },
    ],
  },
};

/**
 * Repository interface designed for straightforward replacement with Supabase in Phase 2.
 */
export interface RailwayDataRepository {
  lookupPnr(pnr: string): PnrLookupResult;
  getAllDemoPnrs(): DemoPnrSummary[];
  getAlternativesForBooking(
    booking: MockBookingRecord
  ): AlternativeJourneyOption[];
  getTrackingPreview(
    booking: MockBookingRecord
  ): MockTrainTrackingPreview;
  getReservationChart(booking: MockBookingRecord): MockReservationChart;
}

export const mockRailwayRepository: RailwayDataRepository = {
  lookupPnr(pnr: string): PnrLookupResult {
    const cleanPnr = pnr.trim();
    if (RETRIEVAL_ERROR_PNRS[cleanPnr]) {
      return {
        kind: "error",
        pnr: cleanPnr,
        ...RETRIEVAL_ERROR_PNRS[cleanPnr],
      };
    }

    const booking = MOCK_BOOKINGS[cleanPnr];
    if (!booking) {
      return { kind: "not_found" };
    }

    return { kind: "found", booking };
  },

  getAllDemoPnrs(): DemoPnrSummary[] {
    return DEMO_PNR_CATALOG;
  },

  getAlternativesForBooking(
    booking: MockBookingRecord
  ): AlternativeJourneyOption[] {
    const key = `${booking.sourceCode}-${booking.destinationCode}`;
    return ROUTE_ALTERNATIVES[key] ?? buildGenericSimulatedAlternatives(booking);
  },

  getTrackingPreview(
    booking: MockBookingRecord
  ): MockTrainTrackingPreview {
    if (MOCK_TRACKING_PREVIEWS[booking.trainNumber]) {
      return MOCK_TRACKING_PREVIEWS[booking.trainNumber];
    }

    return {
      trainNumber: booking.trainNumber,
      currentLocation: `En route from ${booking.sourceName} (${booking.sourceCode})`,
      currentLocationHi: `${booking.sourceNameHi} (${booking.sourceCode}) से मार्ग में`,
      lastCrossedStation: `${booking.sourceName} (${booking.sourceCode})`,
      nextStation: "Intermediate Junction",
      scheduledArrival: booking.arrivalTime,
      estimatedArrival: booking.arrivalTime,
      delayMinutes: 0,
      platform: "Not assigned yet",
      upcomingStops: [
        {
          station: "Intermediate Junction",
          scheduledTime: "23:10",
          estimatedTime: "23:10",
        },
        {
          station: `${booking.destinationName} (${booking.destinationCode})`,
          scheduledTime: booking.arrivalTime,
          estimatedTime: booking.arrivalTime,
        },
      ],
      destinationArrivalEstimate: `${booking.arrivalTime} (On time)`,
    };
  },

  getReservationChart(booking: MockBookingRecord): MockReservationChart {
    if (MOCK_RESERVATION_CHARTS[booking.pnr]) {
      return MOCK_RESERVATION_CHARTS[booking.pnr];
    }

    return {
      pnr: booking.pnr,
      trainNumber: booking.trainNumber,
      chartStatus: booking.chartStatus,
      preparedAtLabel:
        booking.chartStatus === "prepared"
          ? "Prepared ~4 hrs before departure"
          : undefined,
      preparedAtLabelHi:
        booking.chartStatus === "prepared"
          ? "प्रस्थान से ~4 घंटे पहले तैयार"
          : undefined,
      boardingStation: `${booking.sourceName} (${booking.sourceCode})`,
      destinationStation: `${booking.destinationName} (${booking.destinationCode})`,
      coaches:
        booking.chartStatus === "prepared"
          ? [
              {
                coach: booking.coachSummary ?? "B1",
                travelClass: booking.travelClass,
                vacantBerths: 0,
                racBerths: 0,
                berthSummary: "Chart finalized — check official IRCTC chart for live coach layout",
                berthSummaryHi: "चार्ट तैयार — लाइव कोच स्थिति के लिए आधिकारिक IRCTC चार्ट देखें",
              },
            ]
          : [],
    };
  },
};
