-- Run this short script in Supabase SQL Editor to grant table/sequence access to service_role and read-only reference access to anon/authenticated.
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
