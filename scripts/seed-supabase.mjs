/**
 * Idempotent Supabase seed script for RailSaathi Stage 1.
 *
 * Loads .env.local, validates Supabase configuration, and seeds:
 * - simulation_config (Asia/Kolkata)
 * - railway_rules_kb (source-backed initial rules)
 * - stations, trains, and train_stops from data/processed/ (key corridors + demo PNR routes)
 * - mock_bookings (0000000001..0000000017), booking_passengers, booking_status_history, chart_preparation_events
 *
 * Usage: npm.cmd run db:seed
 */
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const eq = trimmed.indexOf("=");
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (
  !supabaseUrl ||
  !serviceKey ||
  supabaseUrl.includes("your-project-id") ||
  serviceKey.includes("your_supabase")
) {
  console.error(
    "Missing real NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local."
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const DEMO_BOOKINGS = [
  {
    pnr: "0000000001",
    train_number: "12760",
    train_name: "Charminar Express",
    train_name_hi: "चारमीनार एक्सप्रेस",
    source_code: "HYB",
    source_name: "Hyderabad",
    source_name_hi: "हैदराबाद",
    destination_code: "MAS",
    destination_name: "Chennai",
    destination_name_hi: "चेन्नई",
    journey_date: "2026-12-18",
    departure_time: "18:00",
    arrival_time: "07:50",
    duration: "13h 50m",
    travel_class: "3A",
    booking_quota: "GN (General)",
    ticket_type: "E-Ticket",
    booking_status: "GNWL 25",
    current_status: "GNWL 12",
    status_code: "GNWL",
    color_tone: "amber",
    passenger_count: 1,
    chart_status: "not_prepared",
    is_fully_waitlisted_after_chart: false,
    scenario_tag: "GNWL 12",
    scenario_tag_hi: "GNWL 12",
    passengers: [
      {
        id: "0000000001-p1",
        passenger_index: 1,
        passenger_label: "Passenger 1",
        passenger_label_hi: "यात्री 1",
        booking_status: "GNWL 25",
        current_status: "GNWL 12",
        status_code: "GNWL",
        color_tone: "amber",
      },
    ],
  },
  {
    pnr: "0000000002",
    train_number: "12952",
    train_name: "Mumbai Rajdhani Express",
    train_name_hi: "मुंबई राजधानी एक्सप्रेस",
    source_code: "NDLS",
    source_name: "New Delhi",
    source_name_hi: "नई दिल्ली",
    destination_code: "MMCT",
    destination_name: "Mumbai Central",
    destination_name_hi: "मुंबई सेंट्रल",
    journey_date: "2026-12-19",
    departure_time: "16:55",
    arrival_time: "08:35",
    duration: "15h 40m",
    travel_class: "3A",
    booking_quota: "GN (General)",
    ticket_type: "E-Ticket",
    booking_status: "WL 40",
    current_status: "WL 25",
    status_code: "WL",
    color_tone: "amber",
    passenger_count: 1,
    chart_status: "not_prepared",
    is_fully_waitlisted_after_chart: false,
    scenario_tag: "WL 25",
    scenario_tag_hi: "WL 25",
    passengers: [
      {
        id: "0000000002-p1",
        passenger_index: 1,
        passenger_label: "Passenger 1",
        passenger_label_hi: "यात्री 1",
        booking_status: "WL 40",
        current_status: "WL 25",
        status_code: "WL",
        color_tone: "amber",
      },
    ],
  },
  {
    pnr: "0000000003",
    train_number: "12622",
    train_name: "Tamil Nadu Express",
    train_name_hi: "तमिलनाडु एक्सप्रेस",
    source_code: "NDLS",
    source_name: "New Delhi",
    source_name_hi: "नई दिल्ली",
    destination_code: "MAS",
    destination_name: "Chennai Central",
    destination_name_hi: "चेन्नई सेंट्रल",
    journey_date: "2026-12-17",
    departure_time: "21:05",
    arrival_time: "06:15",
    duration: "33h 10m",
    travel_class: "SL",
    booking_quota: "GN (General)",
    ticket_type: "E-Ticket",
    booking_status: "RAC 11",
    current_status: "RAC 4",
    status_code: "RAC",
    color_tone: "blue",
    passenger_count: 1,
    chart_status: "not_prepared",
    is_fully_waitlisted_after_chart: false,
    scenario_tag: "RAC 4",
    scenario_tag_hi: "RAC 4",
    passengers: [
      {
        id: "0000000003-p1",
        passenger_index: 1,
        passenger_label: "Passenger 1",
        passenger_label_hi: "यात्री 1",
        booking_status: "RAC 11",
        current_status: "RAC 4",
        status_code: "RAC",
        color_tone: "blue",
        berth_type: "Shared Side Lower (unless upgraded)",
      },
    ],
  },
  {
    pnr: "0000000004",
    train_number: "12802",
    train_name: "Purushottam Express",
    train_name_hi: "पुरुषोत्तम एक्सप्रेस",
    source_code: "NDLS",
    source_name: "New Delhi",
    source_name_hi: "नई दिल्ली",
    destination_code: "PURI",
    destination_name: "Puri",
    destination_name_hi: "पुरी",
    journey_date: "2026-12-08",
    departure_time: "22:40",
    arrival_time: "05:25",
    duration: "30h 45m",
    travel_class: "3A",
    booking_quota: "GN (General)",
    ticket_type: "E-Ticket",
    booking_status: "GNWL 36",
    current_status: "WL 18 (Chart Prepared — E-Ticket Auto-Cancelled)",
    status_code: "WL",
    color_tone: "red",
    passenger_count: 1,
    chart_status: "prepared",
    is_fully_waitlisted_after_chart: true,
    scenario_tag: "Waitlisted E-Ticket After Chart",
    scenario_tag_hi: "चार्ट के बाद वेटलिस्ट ई-टिकट",
    passengers: [
      {
        id: "0000000004-p1",
        passenger_index: 1,
        passenger_label: "Passenger 1",
        passenger_label_hi: "यात्री 1",
        booking_status: "GNWL 36",
        current_status: "WL 18 (Not Confirmed)",
        status_code: "WL",
        color_tone: "red",
      },
    ],
  },
  {
    pnr: "0000000005",
    train_number: "12302",
    train_name: "Howrah Rajdhani Express",
    train_name_hi: "हावड़ा राजधानी एक्सप्रेस",
    source_code: "NDLS",
    source_name: "New Delhi",
    source_name_hi: "नई दिल्ली",
    destination_code: "HWH",
    destination_name: "Howrah Jn",
    destination_name_hi: "हावड़ा जंक्शन",
    journey_date: "2026-12-10",
    departure_time: "16:50",
    arrival_time: "09:55",
    duration: "17h 05m",
    travel_class: "2A",
    booking_quota: "GN (General)",
    ticket_type: "E-Ticket",
    booking_status: "CNF",
    current_status: "CNF (A2 / 18 Lower)",
    status_code: "CNF",
    color_tone: "green",
    passenger_count: 1,
    chart_status: "prepared",
    coach_summary: "A2",
    berth_summary: "18 (Lower Berth)",
    is_fully_waitlisted_after_chart: false,
    scenario_tag: "Confirmed (CNF)",
    scenario_tag_hi: "कन्फर्म (CNF)",
    passengers: [
      {
        id: "0000000005-p1",
        passenger_index: 1,
        passenger_label: "Passenger 1",
        passenger_label_hi: "यात्री 1",
        booking_status: "CNF",
        current_status: "CNF",
        status_code: "CNF",
        color_tone: "green",
        coach: "A2",
        berth: "18",
        berth_type: "Lower Berth",
      },
    ],
  },
  {
    pnr: "0000000006",
    train_number: "12424",
    train_name: "Dibrugarh Rajdhani Express",
    train_name_hi: "डिब्रूगढ़ राजधानी एक्सप्रेस",
    source_code: "NDLS",
    source_name: "New Delhi",
    source_name_hi: "नई दिल्ली",
    destination_code: "GHY",
    destination_name: "Guwahati",
    destination_name_hi: "गुवाहाटी",
    journey_date: "2026-12-16",
    departure_time: "16:20",
    arrival_time: "18:55",
    duration: "26h 35m",
    travel_class: "3A",
    booking_quota: "GN (General)",
    ticket_type: "E-Ticket",
    booking_status: "CNF / WL 5 / WL 6",
    current_status: "Mixed (1 CNF, 1 RAC 2, 1 WL 3)",
    status_code: "MIXED",
    color_tone: "amber",
    passenger_count: 3,
    chart_status: "not_prepared",
    coach_summary: "B4 (Passenger 1)",
    berth_summary: "24 Side Upper (Passenger 1)",
    is_fully_waitlisted_after_chart: false,
    scenario_tag: "Mixed Passenger Statuses",
    scenario_tag_hi: "मिश्रित यात्री स्थिति",
    passengers: [
      {
        id: "0000000006-p1",
        passenger_index: 1,
        passenger_label: "Passenger 1",
        passenger_label_hi: "यात्री 1",
        booking_status: "CNF",
        current_status: "CNF (B4 / 24)",
        status_code: "CNF",
        color_tone: "green",
        coach: "B4",
        berth: "24",
        berth_type: "Side Upper",
      },
      {
        id: "0000000006-p2",
        passenger_index: 2,
        passenger_label: "Passenger 2",
        passenger_label_hi: "यात्री 2",
        booking_status: "WL 5",
        current_status: "RAC 2",
        status_code: "RAC",
        color_tone: "blue",
      },
      {
        id: "0000000006-p3",
        passenger_index: 3,
        passenger_label: "Passenger 3",
        passenger_label_hi: "यात्री 3",
        booking_status: "WL 6",
        current_status: "WL 3",
        status_code: "WL",
        color_tone: "amber",
      },
    ],
  },
  {
    pnr: "0000000008",
    train_number: "12138",
    train_name: "Punjab Mail",
    train_name_hi: "पंजाब मेल",
    source_code: "BPL",
    source_name: "Bhopal Jn",
    source_name_hi: "भोपाल जंक्शन",
    destination_code: "CSMT",
    destination_name: "Mumbai CSMT",
    destination_name_hi: "मुंबई सीएसएमटी",
    journey_date: "2026-12-20",
    departure_time: "16:40",
    arrival_time: "07:35",
    duration: "14h 55m",
    travel_class: "3A",
    booking_quota: "GN (Remote Location)",
    ticket_type: "E-Ticket",
    booking_status: "RLWL 15",
    current_status: "RLWL 8",
    status_code: "RLWL",
    color_tone: "amber",
    passenger_count: 1,
    chart_status: "not_prepared",
    is_fully_waitlisted_after_chart: false,
    scenario_tag: "RLWL 8",
    scenario_tag_hi: "RLWL 8",
    passengers: [
      {
        id: "0000000008-p1",
        passenger_index: 1,
        passenger_label: "Passenger 1",
        passenger_label_hi: "यात्री 1",
        booking_status: "RLWL 15",
        current_status: "RLWL 8",
        status_code: "RLWL",
        color_tone: "amber",
      },
    ],
  },
  {
    pnr: "0000000009",
    train_number: "12724",
    train_name: "Telangana Express",
    train_name_hi: "तेलंगाना एक्सप्रेस",
    source_code: "AGC",
    source_name: "Agra Cantt",
    source_name_hi: "आगरा कैंट",
    destination_code: "KZJ",
    destination_name: "Kazipet Jn",
    destination_name_hi: "काज़ीपेट जंक्शन",
    journey_date: "2026-12-21",
    departure_time: "19:15",
    arrival_time: "14:20",
    duration: "19h 05m",
    travel_class: "SL",
    booking_quota: "PQ (Pooled Quota)",
    ticket_type: "E-Ticket",
    booking_status: "PQWL 14",
    current_status: "PQWL 6",
    status_code: "PQWL",
    color_tone: "amber",
    passenger_count: 1,
    chart_status: "not_prepared",
    is_fully_waitlisted_after_chart: false,
    scenario_tag: "PQWL 6",
    scenario_tag_hi: "PQWL 6",
    passengers: [
      {
        id: "0000000009-p1",
        passenger_index: 1,
        passenger_label: "Passenger 1",
        passenger_label_hi: "यात्री 1",
        booking_status: "PQWL 14",
        current_status: "PQWL 6",
        status_code: "PQWL",
        color_tone: "amber",
      },
    ],
  },
  {
    pnr: "0000000010",
    train_number: "12904",
    train_name: "Golden Temple Mail",
    train_name_hi: "गोल्डन टेम्पल मेल",
    source_code: "ASR",
    source_name: "Amritsar Jn",
    source_name_hi: "अमृतसर जंक्शन",
    destination_code: "MMCT",
    destination_name: "Mumbai Central",
    destination_name_hi: "मुंबई सेंट्रल",
    journey_date: "2026-12-09",
    departure_time: "18:55",
    arrival_time: "23:35",
    duration: "28h 40m",
    travel_class: "3A",
    booking_quota: "TQ (Tatkal)",
    ticket_type: "E-Ticket",
    booking_status: "TQWL 17",
    current_status: "TQWL 10",
    status_code: "TQWL",
    color_tone: "amber",
    passenger_count: 1,
    chart_status: "not_prepared",
    is_fully_waitlisted_after_chart: false,
    scenario_tag: "TQWL 10",
    scenario_tag_hi: "TQWL 10",
    passengers: [
      {
        id: "0000000010-p1",
        passenger_index: 1,
        passenger_label: "Passenger 1",
        passenger_label_hi: "यात्री 1",
        booking_status: "TQWL 17",
        current_status: "TQWL 10",
        status_code: "TQWL",
        color_tone: "amber",
      },
    ],
  },
  {
    pnr: "0000000011",
    train_number: "12628",
    train_name: "Karnataka Express",
    train_name_hi: "कर्नाटक एक्सप्रेस",
    source_code: "NDLS",
    source_name: "New Delhi",
    source_name_hi: "नई दिल्ली",
    destination_code: "SBC",
    destination_name: "KSR Bengaluru",
    destination_name_hi: "केएसआर बेंगलुरु",
    journey_date: "2026-12-22",
    departure_time: "20:20",
    arrival_time: "12:00",
    duration: "39h 40m",
    travel_class: "2A",
    booking_quota: "GN (General)",
    ticket_type: "E-Ticket",
    booking_status: "CNF (A1 / 11)",
    current_status: "CAN (Cancelled)",
    status_code: "CAN",
    color_tone: "red",
    passenger_count: 1,
    chart_status: "not_prepared",
    is_fully_waitlisted_after_chart: false,
    scenario_tag: "Cancelled (CAN)",
    scenario_tag_hi: "रद्द टिकट (CAN)",
    passengers: [
      {
        id: "0000000011-p1",
        passenger_index: 1,
        passenger_label: "Passenger 1",
        passenger_label_hi: "यात्री 1",
        booking_status: "CNF (A1 / 11)",
        current_status: "CAN",
        status_code: "CAN",
        color_tone: "red",
      },
    ],
  },
  {
    pnr: "0000000012",
    train_number: "11078",
    train_name: "Jhelum Express",
    train_name_hi: "झेलम एक्सप्रेस",
    source_code: "PUNE",
    source_name: "Pune Jn",
    source_name_hi: "पुणे जंक्शन",
    destination_code: "JAT",
    destination_name: "Jammu Tawi",
    destination_name_hi: "जम्मू तवी",
    journey_date: "2026-12-23",
    departure_time: "17:20",
    arrivalTime: "09:45",
    arrival_time: "09:45",
    duration: "40h 25m",
    travel_class: "SL",
    booking_quota: "GN (Roadside Quota)",
    ticket_type: "Counter Ticket",
    booking_status: "RQWL 9",
    current_status: "RQWL 5",
    status_code: "RQWL",
    color_tone: "amber",
    passenger_count: 1,
    chart_status: "not_prepared",
    is_fully_waitlisted_after_chart: false,
    scenario_tag: "RQWL 5 (Counter Ticket)",
    scenario_tag_hi: "RQWL 5 (काउंटर टिकट)",
    passengers: [
      {
        id: "0000000012-p1",
        passenger_index: 1,
        passenger_label: "Passenger 1",
        passenger_label_hi: "यात्री 1",
        booking_status: "RQWL 9",
        current_status: "RQWL 5",
        status_code: "RQWL",
        color_tone: "amber",
      },
    ],
  },
  {
    pnr: "0000000013",
    train_number: "12951",
    train_name: "Mumbai Tejas Rajdhani Express",
    train_name_hi: "मुंबई तेजस राजधानी एक्सप्रेस",
    source_code: "MMCT",
    source_name: "Mumbai Central",
    source_name_hi: "मुंबई सेंट्रल",
    destination_code: "NDLS",
    destination_name: "New Delhi",
    destination_name_hi: "नई दिल्ली",
    journey_date: "2026-12-09",
    departure_time: "17:00",
    arrival_time: "08:32",
    duration: "15h 32m",
    travel_class: "3A",
    booking_quota: "GN (General)",
    ticket_type: "E-Ticket",
    booking_status: "CNF / CNF / GNWL 8",
    current_status: "Mixed (2 CNF, 1 WL 2) — Chart Prepared",
    status_code: "MIXED",
    color_tone: "amber",
    passenger_count: 3,
    chart_status: "prepared",
    coach_summary: "B2 (Passengers 1 & 2)",
    berth_summary: "34 Lower, 35 Middle",
    is_fully_waitlisted_after_chart: false,
    scenario_tag: "Partially Confirmed (Chart Prepared)",
    scenario_tag_hi: "आंशिक कन्फर्म (चार्ट तैयार)",
    passengers: [
      {
        id: "0000000013-p1",
        passenger_index: 1,
        passenger_label: "Passenger 1",
        passenger_label_hi: "यात्री 1",
        booking_status: "CNF",
        current_status: "CNF (B2 / 34 Lower)",
        status_code: "CNF",
        color_tone: "green",
        coach: "B2",
        berth: "34",
        berth_type: "Lower",
      },
      {
        id: "0000000013-p2",
        passenger_index: 2,
        passenger_label: "Passenger 2",
        passenger_label_hi: "यात्री 2",
        booking_status: "CNF",
        current_status: "CNF (B2 / 35 Middle)",
        status_code: "CNF",
        color_tone: "green",
        coach: "B2",
        berth: "35",
        berth_type: "Middle",
      },
      {
        id: "0000000013-p3",
        passenger_index: 3,
        passenger_label: "Passenger 3",
        passenger_label_hi: "यात्री 3",
        booking_status: "GNWL 8",
        current_status: "WL 2",
        status_code: "WL",
        color_tone: "amber",
      },
    ],
  },
  {
    pnr: "0000000014",
    train_number: "12056",
    train_name: "Dehradun Jan Shatabdi Express",
    train_name_hi: "देहरादून जन शताब्दी एक्सप्रेस",
    source_code: "DDN",
    source_name: "Dehradun",
    source_name_hi: "देहरादून",
    destination_code: "NDLS",
    destination_name: "New Delhi",
    destination_name_hi: "नई दिल्ली",
    journey_date: "2026-12-24",
    departure_time: "05:00",
    arrival_time: "11:10",
    duration: "06h 10m",
    travel_class: "CC",
    booking_quota: "GN (Roadside Station)",
    ticket_type: "E-Ticket",
    booking_status: "RSWL 10",
    current_status: "RSWL 4",
    status_code: "RSWL",
    color_tone: "amber",
    passenger_count: 1,
    chart_status: "not_prepared",
    is_fully_waitlisted_after_chart: false,
    scenario_tag: "RSWL 4",
    scenario_tag_hi: "RSWL 4",
    passengers: [
      {
        id: "0000000014-p1",
        passenger_index: 1,
        passenger_label: "Passenger 1",
        passenger_label_hi: "यात्री 1",
        booking_status: "RSWL 10",
        current_status: "RSWL 4",
        status_code: "RSWL",
        color_tone: "amber",
      },
    ],
  },
  {
    pnr: "0000000015",
    train_number: "12860",
    train_name: "Gitanjali Express",
    train_name_hi: "गीतांजलि एक्सप्रेस",
    source_code: "NGP",
    source_name: "Nagpur Jn",
    source_name_hi: "नागपुर जंक्शन",
    destination_code: "HWH",
    destination_name: "Howrah Jn",
    destination_name_hi: "हावड़ा जंक्शन",
    journey_date: "2026-12-25",
    departure_time: "19:00",
    arrival_time: "12:30",
    duration: "17h 30m",
    travel_class: "3A",
    booking_quota: "GN (Remote General)",
    ticket_type: "E-Ticket",
    booking_status: "RLGN 14",
    current_status: "RLGN 7",
    status_code: "RLGN",
    color_tone: "amber",
    passenger_count: 1,
    chart_status: "not_prepared",
    is_fully_waitlisted_after_chart: false,
    scenario_tag: "RLGN 7",
    scenario_tag_hi: "RLGN 7",
    passengers: [
      {
        id: "0000000015-p1",
        passenger_index: 1,
        passenger_label: "Passenger 1",
        passenger_label_hi: "यात्री 1",
        booking_status: "RLGN 14",
        current_status: "RLGN 7",
        status_code: "RLGN",
        color_tone: "amber",
      },
    ],
  },
  {
    pnr: "0000000016",
    train_number: "12130",
    train_name: "Azad Hind Express",
    train_name_hi: "आज़ाद हिंद एक्सप्रेस",
    source_code: "PUNE",
    source_name: "Pune Jn",
    source_name_hi: "पुणे जंक्शन",
    destination_code: "HWH",
    destination_name: "Howrah Jn",
    destination_name_hi: "हावड़ा जंक्शन",
    journey_date: "2026-12-08",
    departure_time: "18:35",
    arrival_time: "03:50",
    duration: "33h 15m",
    travel_class: "SL",
    booking_quota: "GN (General)",
    ticket_type: "Counter Ticket",
    booking_status: "GNWL 22",
    current_status: "WL 6 (Chart Prepared — Counter Ticket)",
    status_code: "WL",
    color_tone: "red",
    passenger_count: 1,
    chart_status: "prepared",
    is_fully_waitlisted_after_chart: true,
    scenario_tag: "Charted WL Counter Ticket",
    scenario_tag_hi: "चार्ट के बाद WL काउंटर टिकट",
    passengers: [
      {
        id: "0000000016-p1",
        passenger_index: 1,
        passenger_label: "Passenger 1",
        passenger_label_hi: "यात्री 1",
        booking_status: "GNWL 22",
        current_status: "WL 6 (Not Confirmed)",
        status_code: "WL",
        color_tone: "red",
      },
    ],
  },
  {
    pnr: "0000000017",
    train_number: "12702",
    train_name: "Hussain Sagar Express",
    train_name_hi: "हुसैन सागर एक्सप्रेस",
    source_code: "HYB",
    source_name: "Hyderabad",
    source_name_hi: "हैदराबाद",
    destination_code: "CSTM",
    destination_name: "Mumbai CSMT",
    destination_name_hi: "मुंबई सीएसएमटी",
    journey_date: "2026-12-26",
    departure_time: "14:50",
    arrival_time: "04:55",
    duration: "14h 05m",
    travel_class: "SL",
    booking_quota: "GN (General)",
    ticket_type: "Counter Ticket",
    booking_status: "GNWL 19",
    current_status: "WL 9",
    status_code: "WL",
    color_tone: "amber",
    passenger_count: 1,
    chart_status: "not_prepared",
    is_fully_waitlisted_after_chart: false,
    scenario_tag: "Waitlisted Counter Ticket",
    scenario_tag_hi: "वेटलिस्ट काउंटर टिकट",
    passengers: [
      {
        id: "0000000017-p1",
        passenger_index: 1,
        passenger_label: "Passenger 1",
        passenger_label_hi: "यात्री 1",
        booking_status: "GNWL 19",
        current_status: "WL 9",
        status_code: "WL",
        color_tone: "amber",
      },
    ],
  },
];

const INITIAL_RULES_KB = [
  {
    rule_key: "status_cnf",
    status_code: "CNF",
    title_en: "Confirmed Reservation (CNF)",
    title_hi: "कन्फर्म आरक्षण (CNF)",
    summary_en:
      "Your ticket has a confirmed seat or berth. You may board and travel in your assigned coach and berth.",
    summary_hi:
      "आपकी सीट या बर्थ कन्फर्म है। आप आवंटित कोच और बर्थ पर यात्रा कर सकते हैं।",
    applicability_conditions: "Valid for both E-Tickets and Counter Tickets.",
    source_url: "https://www.irctc.co.in",
    last_verified_date: "2026-12-08",
    is_verified: true,
  },
  {
    rule_key: "status_rac",
    status_code: "RAC",
    title_en: "Reservation Against Cancellation (RAC)",
    title_hi: "रद्दीकरण के विरुद्ध आरक्षण (RAC)",
    summary_en:
      "RAC passengers can generally board and travel with shared seating accommodation; a full sleeping berth is allotted only if cancellations occur before or at charting.",
    summary_hi:
      "RAC यात्री साझा बैठने की सीट के साथ यात्रा कर सकते हैं; पूरी बर्थ केवल रद्दीकरण होने पर ही मिलती है।",
    applicability_conditions:
      "Applies before and after chart preparation when status remains RAC.",
    source_url: "https://www.irctc.co.in",
    last_verified_date: "2026-12-08",
    is_verified: true,
  },
  {
    rule_key: "wl_gnwl",
    status_code: "GNWL",
    title_en: "General Waiting List (GNWL)",
    title_hi: "सामान्य प्रतीक्षा सूची (GNWL)",
    summary_en:
      "Issued for passengers boarding from or near the train origin; draws from the primary general quota.",
    summary_hi:
      "ट्रेन के शुरुआती या मुख्य स्टेशनों से बुकिंग पर जारी होता है; मुख्य कोटा से संबंधित है।",
    applicability_conditions: "General quota bookings.",
    source_url: "https://www.irctc.co.in",
    last_verified_date: "2026-12-08",
    is_verified: true,
  },
  {
    rule_key: "wl_rlwl",
    status_code: "RLWL",
    title_en: "Remote Location Waiting List (RLWL)",
    title_hi: "रिमोट लोकेशन प्रतीक्षा सूची (RLWL)",
    summary_en:
      "Issued for major intermediate stations with a separate remote quota; depends on cancellations within that quota.",
    summary_hi:
      "प्रमुख मध्यवर्ती स्टेशनों के लिए अलग कोटा; उसी कोटा के रद्दीकरण पर निर्भर।",
    applicability_conditions: "Intermediate remote-location boarding.",
    source_url: "https://www.irctc.co.in",
    last_verified_date: "2026-12-08",
    is_verified: true,
  },
  {
    rule_key: "wl_pqwl",
    status_code: "PQWL",
    title_en: "Pooled Quota Waiting List (PQWL)",
    title_hi: "पूल्ड कोटा प्रतीक्षा सूची (PQWL)",
    summary_en:
      "Shared pooled quota across multiple intermediate stations; confirmation movement depends on pooled cancellations.",
    summary_hi:
      "कई मध्यवर्ती स्टेशनों का साझा कोटा; सीमित रद्दीकरण पर निर्भर।",
    applicability_conditions: "Short/intermediate pooled route segments.",
    source_url: "https://www.irctc.co.in",
    last_verified_date: "2026-12-08",
    is_verified: true,
  },
  {
    rule_key: "wl_tqwl",
    status_code: "TQWL",
    title_en: "Tatkal Waiting List (TQWL)",
    title_hi: "तत्काल प्रतीक्षा सूची (TQWL)",
    summary_en:
      "Issued for Tatkal quota tickets; moves directly to CNF on Tatkal cancellations without passing through RAC.",
    summary_hi:
      "तत्काल टिकटों की प्रतीक्षा सूची; यह RAC में न जाकर सीधे कन्फर्म होती है।",
    applicability_conditions: "Tatkal quota bookings.",
    source_url: "https://www.irctc.co.in",
    last_verified_date: "2026-12-08",
    is_verified: true,
  },
  {
    rule_key: "wl_charted_eticket",
    status_code: "WL_CHARTED_ETICKET",
    title_en: "Fully Waitlisted E-Ticket After Charting",
    title_hi: "चार्ट के बाद पूरी तरह वेटलिस्ट ई-टिकट",
    summary_en:
      "Fully waitlisted e-tickets are automatically cancelled after chart preparation and cannot be used for travel. Refund is initiated to the original payment source.",
    summary_hi:
      "चार्ट बनने के बाद पूरी तरह वेटलिस्ट ई-टिकट स्वतः रद्द हो जाता है और यात्रा के लिए मान्य नहीं होता।",
    applicability_conditions: "E-Ticket only; all passengers remain WL after chart preparation.",
    source_url: "https://www.irctc.co.in",
    last_verified_date: "2026-12-08",
    is_verified: true,
  },
  {
    rule_key: "mixed_and_counter",
    status_code: "MIXED_COUNTER",
    title_en: "Mixed Statuses & Counter Ticket Eligibility",
    title_hi: "मिश्रित स्थिति और काउंटर टिकट नियम",
    summary_en:
      "Travel eligibility for partly-confirmed bookings and PRS counter tickets depends on official railway/TTE rules. Always verify before boarding.",
    summary_hi:
      "आंशिक रूप से कन्फर्म बुकिंग और काउंटर टिकट की यात्रा पात्रता आधिकारिक रेलवे/TTE नियमों पर निर्भर करती है।",
    applicability_conditions:
      "Multi-passenger mixed bookings or PRS counter tickets; verify official railway guidelines.",
    source_url: null,
    last_verified_date: null,
    is_verified: false,
  },
];

async function seed() {
  console.log("Seeding RailSaathi Supabase database...");

  // 1. Simulation config
  const { error: cfgErr } = await supabase.from("simulation_config").upsert({
    id: "default",
    virtual_now: new Date().toISOString(),
    timezone: "Asia/Kolkata",
    updated_at: new Date().toISOString(),
  });
  if (cfgErr) throw new Error(`simulation_config error: ${cfgErr.message}`);

  // 2. Knowledge base rules
  const { error: kbErr } = await supabase
    .from("railway_rules_kb")
    .upsert(INITIAL_RULES_KB, { onConflict: "rule_key" });
  if (kbErr) throw new Error(`railway_rules_kb error: ${kbErr.message}`);

  // 3. Key stations & corridor trains from data/processed
  const dataDir = path.join(process.cwd(), "data", "processed");
  const allStations = JSON.parse(
    fs.readFileSync(path.join(dataDir, "stations.min.json"), "utf8")
  );
  const allTrains = JSON.parse(
    fs.readFileSync(path.join(dataDir, "trains.min.json"), "utf8")
  );

  const keyStationCodes = new Set([
    "HYB", "SC", "KCG", "BMT", "MAS", "MS", "TBM", "BZA", "SBC", "YPR", "KJM",
    "HWH", "SDAH", "KOAA", "BBS", "PURI", "CTC", "NDLS", "NZM", "ANVT", "DLI",
    "JP", "AGC", "BCT", "MMCT", "CSTM", "CSMT", "BDTS", "LTT", "PUNE", "BPL",
    "KZJ", "ASR", "JAT", "GHY", "KYQ", "DDN", "NGP",
  ]);

  const stationRows = allStations
    .filter((s) => keyStationCodes.has(s.c))
    .map((s) => ({
      code: s.c,
      name: s.n,
      state: s.s || "",
      zone: s.z || "",
      lat: s.lat,
      lon: s.lon,
    }));

  if (stationRows.length > 0) {
    const { error: stErr } = await supabase
      .from("stations")
      .upsert(stationRows, { onConflict: "code" });
    if (stErr) throw new Error(`stations error: ${stErr.message}`);
  }

  const corridorTrains = allTrains
    .filter((t) => keyStationCodes.has(t.fc) && keyStationCodes.has(t.tc))
    .slice(0, 80)
    .map((t) => ({
      train_number: t.no,
      train_name: t.n,
      from_station_code: t.fc,
      to_station_code: t.tc,
      departure_time: t.dep || "",
      arrival_time: t.arr || "",
      duration_minutes: (t.dh || 0) * 60 + (t.dm || 0),
      distance_km: t.dist || 0,
      train_type: t.t || "",
      classes: Array.isArray(t.cl) ? t.cl : [],
    }));

  if (corridorTrains.length > 0) {
    const { error: trErr } = await supabase
      .from("trains")
      .upsert(corridorTrains, { onConflict: "train_number" });
    if (trErr) throw new Error(`trains error: ${trErr.message}`);
  }

  // 4. Mock bookings & passengers
  const bookingRows = DEMO_BOOKINGS.map((b) => ({
    pnr: b.pnr,
    train_number: b.train_number,
    train_name: b.train_name,
    train_name_hi: b.train_name_hi,
    source_code: b.source_code,
    source_name: b.source_name,
    source_name_hi: b.source_name_hi,
    destination_code: b.destination_code,
    destination_name: b.destination_name,
    destination_name_hi: b.destination_name_hi,
    journey_date: b.journey_date,
    departure_time: b.departure_time,
    arrival_time: b.arrival_time,
    duration: b.duration,
    travel_class: b.travel_class,
    booking_quota: b.booking_quota,
    ticket_type: b.ticket_type,
    booking_status: b.booking_status,
    current_status: b.current_status,
    status_code: b.status_code,
    color_tone: b.color_tone,
    passenger_count: b.passenger_count,
    chart_status: b.chart_status,
    coach_summary: b.coach_summary ?? null,
    berth_summary: b.berth_summary ?? null,
    is_fully_waitlisted_after_chart: b.is_fully_waitlisted_after_chart,
    scenario_tag: b.scenario_tag,
    scenario_tag_hi: b.scenario_tag_hi,
    is_simulated: true,
    last_updated_at: new Date().toISOString(),
  }));

  const { error: bkErr } = await supabase
    .from("mock_bookings")
    .upsert(bookingRows, { onConflict: "pnr" });
  if (bkErr) throw new Error(`mock_bookings error: ${bkErr.message}`);

  const passengerRows = DEMO_BOOKINGS.flatMap((b) =>
    b.passengers.map((p) => ({
      id: p.id,
      pnr: b.pnr,
      passenger_index: p.passenger_index,
      passenger_label: p.passenger_label,
      passenger_label_hi: p.passenger_label_hi,
      booking_status: p.booking_status,
      current_status: p.current_status,
      status_code: p.status_code,
      color_tone: p.color_tone,
      coach: p.coach ?? null,
      berth: p.berth ?? null,
      berth_type: p.berth_type ?? null,
    }))
  );

  const { error: pxErr } = await supabase
    .from("booking_passengers")
    .upsert(passengerRows, { onConflict: "id" });
  if (pxErr) throw new Error(`booking_passengers error: ${pxErr.message}`);

  console.log(
    `Seeded successfully: ${stationRows.length} stations, ${corridorTrains.length} corridor trains, ${bookingRows.length} demo PNRs, ${INITIAL_RULES_KB.length} KB rules.`
  );
}

seed().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
