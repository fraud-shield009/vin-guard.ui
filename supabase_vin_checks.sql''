-- Run this in Supabase SQL editor (or psql)
create table if not exists public.vin_checks (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  vin          text not null,
  make         text,
  model        text,
  year         text,
  body_class   text,
  source       text,
  result_json  jsonb
);

-- helpful index
create index if not exists vin_checks_vin_created_idx on public.vin_checks (vin, created_at desc);
