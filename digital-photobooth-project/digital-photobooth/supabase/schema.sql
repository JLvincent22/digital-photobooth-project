-- Run in the Supabase SQL editor.
create table if not exists public.booth_sessions (
  id uuid primary key,
  pair_code text not null unique,
  gallery_token text not null unique,
  template text not null check (template in ('booth-day','year-end')),
  photo_count int not null default 3,
  status text not null default 'active' check (status in ('active','complete')),
  photo_paths text[] not null default '{}',
  video_paths text[] not null default '{}',
  static_path text,
  live_path text,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  expires_at timestamptz
);
create index if not exists booth_sessions_expiry_idx on public.booth_sessions(expires_at) where expires_at is not null;
alter table public.booth_sessions enable row level security;
-- No anon policies: all database reads/writes happen through server routes using the service role.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('booth-private','booth-private',false,104857600,array['image/jpeg','image/png','video/webm'])
on conflict (id) do nothing;
-- Keep storage private. Server routes use the service-role key for upload/download/signing.
