-- RailSaathi Stage 1 — Initial Supabase PostgreSQL Schema & Row Level Security
-- Run this script once in your Supabase Dashboard -> SQL Editor.
-- Safe to re-run (uses IF NOT EXISTS / idempotent policies).

-- 1. Simulation Clock & Config
CREATE TABLE IF NOT EXISTS public.simulation_config (
  id text PRIMARY KEY DEFAULT 'default',
  virtual_now timestamptz NOT NULL DEFAULT now(),
  timezone text NOT NULL DEFAULT 'Asia/Kolkata',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Railway Reference Data
CREATE TABLE IF NOT EXISTS public.stations (
  code text PRIMARY KEY,
  name text NOT NULL,
  state text DEFAULT '',
  zone text DEFAULT '',
  lat double precision,
  lon double precision,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.nearby_station_mappings (
  station_code text NOT NULL REFERENCES public.stations(code) ON DELETE CASCADE,
  nearby_code text NOT NULL REFERENCES public.stations(code) ON DELETE CASCADE,
  distance_km numeric(6,2) NOT NULL DEFAULT 0,
  transfer_minutes_est integer NOT NULL DEFAULT 30,
  PRIMARY KEY (station_code, nearby_code)
);

CREATE TABLE IF NOT EXISTS public.trains (
  train_number text PRIMARY KEY,
  train_name text NOT NULL,
  from_station_code text NOT NULL,
  to_station_code text NOT NULL,
  departure_time text NOT NULL DEFAULT '',
  arrival_time text NOT NULL DEFAULT '',
  duration_minutes integer NOT NULL DEFAULT 0,
  distance_km integer NOT NULL DEFAULT 0,
  train_type text DEFAULT '',
  classes text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.train_stops (
  id bigserial PRIMARY KEY,
  train_number text NOT NULL REFERENCES public.trains(train_number) ON DELETE CASCADE,
  stop_sequence integer NOT NULL,
  station_code text NOT NULL,
  arrival_time text NOT NULL DEFAULT '',
  departure_time text NOT NULL DEFAULT '',
  journey_day integer NOT NULL DEFAULT 1,
  UNIQUE (train_number, stop_sequence)
);

CREATE INDEX IF NOT EXISTS idx_train_stops_station ON public.train_stops(station_code);
CREATE INDEX IF NOT EXISTS idx_train_stops_train ON public.train_stops(train_number);

CREATE TABLE IF NOT EXISTS public.train_services (
  id text PRIMARY KEY,
  train_number text NOT NULL REFERENCES public.trains(train_number) ON DELETE CASCADE,
  service_date date NOT NULL,
  travel_class text NOT NULL,
  availability_type text NOT NULL CHECK (availability_type IN ('AVAILABLE', 'RAC', 'WL', 'REGRET')),
  availability_count integer NOT NULL DEFAULT 0,
  fare_inr integer NOT NULL DEFAULT 0,
  is_simulated boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (train_number, service_date, travel_class)
);

-- 3. Simulated Bookings & Status History (PNR stored as text to preserve leading zeros)
CREATE TABLE IF NOT EXISTS public.mock_bookings (
  pnr text PRIMARY KEY CHECK (pnr ~ '^[0-9]{10}$'),
  train_number text NOT NULL,
  train_name text NOT NULL,
  train_name_hi text NOT NULL,
  source_code text NOT NULL,
  source_name text NOT NULL,
  source_name_hi text NOT NULL,
  destination_code text NOT NULL,
  destination_name text NOT NULL,
  destination_name_hi text NOT NULL,
  journey_date date NOT NULL,
  departure_time text NOT NULL,
  arrival_time text NOT NULL,
  duration text NOT NULL,
  travel_class text NOT NULL,
  booking_quota text NOT NULL,
  ticket_type text NOT NULL CHECK (ticket_type IN ('E-Ticket', 'Counter Ticket')),
  booking_status text NOT NULL,
  current_status text NOT NULL,
  status_code text NOT NULL,
  color_tone text NOT NULL CHECK (color_tone IN ('green', 'blue', 'amber', 'red')),
  passenger_count integer NOT NULL DEFAULT 1,
  chart_status text NOT NULL CHECK (chart_status IN ('prepared', 'not_prepared')),
  coach_summary text,
  berth_summary text,
  is_fully_waitlisted_after_chart boolean NOT NULL DEFAULT false,
  scenario_tag text NOT NULL,
  scenario_tag_hi text NOT NULL,
  is_simulated boolean NOT NULL DEFAULT true,
  last_updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.booking_passengers (
  id text PRIMARY KEY,
  pnr text NOT NULL REFERENCES public.mock_bookings(pnr) ON DELETE CASCADE,
  passenger_index integer NOT NULL,
  passenger_label text NOT NULL,
  passenger_label_hi text NOT NULL,
  booking_status text NOT NULL,
  current_status text NOT NULL,
  status_code text NOT NULL,
  color_tone text NOT NULL CHECK (color_tone IN ('green', 'blue', 'amber', 'red')),
  coach text,
  berth text,
  berth_type text,
  UNIQUE (pnr, passenger_index)
);

CREATE TABLE IF NOT EXISTS public.booking_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pnr text NOT NULL REFERENCES public.mock_bookings(pnr) ON DELETE CASCADE,
  previous_status text,
  new_status text NOT NULL,
  event_type text NOT NULL,
  event_note text DEFAULT '',
  recorded_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_status_history_pnr ON public.booking_status_history(pnr, recorded_at DESC);

CREATE TABLE IF NOT EXISTS public.chart_preparation_events (
  pnr text PRIMARY KEY REFERENCES public.mock_bookings(pnr) ON DELETE CASCADE,
  train_number text NOT NULL,
  chart_status text NOT NULL CHECK (chart_status IN ('prepared', 'not_prepared')),
  prepared_at_label text,
  prepared_at_label_hi text,
  boarding_station text NOT NULL,
  destination_station text NOT NULL,
  coaches_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  vacant_berths_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. User Sessions, Tracked Bookings, Notifications & Privacy-Safe Analytics
CREATE TABLE IF NOT EXISTS public.user_sessions (
  session_id text PRIMARY KEY,
  language text CHECK (language IN ('en', 'hi')),
  active_pnr text,
  chat_step text NOT NULL DEFAULT 'awaiting_language',
  alternative_prefs jsonb NOT NULL DEFAULT '{}'::jsonb,
  reminder_minutes integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.tracked_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL REFERENCES public.user_sessions(session_id) ON DELETE CASCADE,
  pnr text NOT NULL REFERENCES public.mock_bookings(pnr) ON DELETE CASCADE,
  is_active boolean NOT NULL DEFAULT true,
  reminder_72h boolean NOT NULL DEFAULT true,
  reminder_24h boolean NOT NULL DEFAULT true,
  last_seen_status text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (session_id, pnr)
);

CREATE INDEX IF NOT EXISTS idx_tracked_session ON public.tracked_bookings(session_id, is_active);

CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL REFERENCES public.user_sessions(session_id) ON DELETE CASCADE,
  pnr text NOT NULL,
  event_key text NOT NULL,
  title_en text NOT NULL,
  title_hi text NOT NULL,
  body_en text NOT NULL,
  body_hi text NOT NULL,
  previous_status text,
  new_status text,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (session_id, event_key)
);

CREATE INDEX IF NOT EXISTS idx_notifications_session ON public.notifications(session_id, is_read, created_at DESC);

CREATE TABLE IF NOT EXISTS public.analytics_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text,
  event_name text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Source-Backed Railway Knowledge Base
CREATE TABLE IF NOT EXISTS public.railway_rules_kb (
  rule_key text PRIMARY KEY,
  status_code text NOT NULL,
  title_en text NOT NULL,
  title_hi text NOT NULL,
  summary_en text NOT NULL,
  summary_hi text NOT NULL,
  applicability_conditions text NOT NULL DEFAULT '',
  source_url text,
  last_verified_date date,
  is_verified boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 6. Future Historical Observations Structure (P1)
CREATE TABLE IF NOT EXISTS public.historical_confirmation_observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  train_number text NOT NULL,
  route_segment text NOT NULL,
  journey_date date NOT NULL,
  travel_class text NOT NULL,
  booking_quota text NOT NULL,
  wl_category text NOT NULL,
  initial_wl_position integer NOT NULL,
  days_before_departure integer NOT NULL,
  status_movements jsonb NOT NULL DEFAULT '[]'::jsonb,
  final_outcome text NOT NULL,
  seasonal_demand text DEFAULT 'normal',
  data_source text NOT NULL,
  dataset_quality text DEFAULT 'pending_validation',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 7. Row Level Security (RLS)
ALTER TABLE public.simulation_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nearby_station_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trains ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.train_stops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.train_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_passengers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chart_preparation_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tracked_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.railway_rules_kb ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.historical_confirmation_observations ENABLE ROW LEVEL SECURITY;

-- Public read-only access for non-sensitive reference & demo tables
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'simulation_config',
    'stations',
    'nearby_station_mappings',
    'trains',
    'train_stops',
    'train_services',
    'mock_bookings',
    'booking_passengers',
    'booking_status_history',
    'chart_preparation_events',
    'railway_rules_kb'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Public read %I" ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE POLICY "Public read %I" ON public.%I FOR SELECT USING (true);', tbl, tbl);
  END LOOP;
END $$;

-- User sessions, tracked bookings, notifications, analytics, and historical data
-- have no public anon policies (deny-by-default). All access is mediated server-side
-- using signed session ownership validation and the server-only service role key.

-- 8. Schema & Table Grants
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT SELECT ON
  public.simulation_config,
  public.stations,
  public.nearby_station_mappings,
  public.trains,
  public.train_stops,
  public.train_services,
  public.mock_bookings,
  public.booking_passengers,
  public.booking_status_history,
  public.chart_preparation_events,
  public.railway_rules_kb
TO anon, authenticated;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;
