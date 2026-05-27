
ALTER TABLE public.vehicles
  ADD COLUMN IF NOT EXISTS features text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS dimensions jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS fuel_economy jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS price_min numeric,
  ADD COLUMN IF NOT EXISTS price_max numeric,
  ADD COLUMN IF NOT EXISTS horsepower integer,
  ADD COLUMN IF NOT EXISTS torque text,
  ADD COLUMN IF NOT EXISTS top_speed text,
  ADD COLUMN IF NOT EXISTS acceleration text,
  ADD COLUMN IF NOT EXISTS description text;
