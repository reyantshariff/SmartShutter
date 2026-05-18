create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  first_name text,
  last_name text,
  email text unique not null,
  created_at timestamptz default now()
);

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  storage_url text not null,
  capture_mode text check (capture_mode in ('smart', 'manual')),
  taken_at timestamptz default now()
);

create table public.albums (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  created_at timestamptz default now()
);

create table public.album_photos (
  album_id uuid not null references public.albums(id) on delete cascade,
  photo_id uuid not null references public.photos(id) on delete cascade,
  primary key (album_id, photo_id)
);

create table public.album_members (
  album_id uuid not null references public.albums(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  role text not null check (role in ('owner', 'member')),
  primary key (album_id, user_id)
);
