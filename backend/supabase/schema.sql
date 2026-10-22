-- Run once in the Supabase SQL editor.
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) <= 200),
  message text not null check (char_length(message) between 10 and 2000),
  created_at timestamptz not null default now()
);

-- Only the server (service role key) writes and reads this table. No public access.
alter table public.contact_messages enable row level security;
-- Intentionally no policies: with RLS on and no policy, anon and authenticated roles cannot touch the table.
