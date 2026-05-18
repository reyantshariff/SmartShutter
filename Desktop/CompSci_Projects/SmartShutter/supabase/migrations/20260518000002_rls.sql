-- Enable RLS on all tables
alter table public.users enable row level security;
alter table public.photos enable row level security;
alter table public.albums enable row level security;
alter table public.album_photos enable row level security;
alter table public.album_members enable row level security;

-- ============================================================
-- users
-- ============================================================
create policy "users: select own row"
  on public.users for select
  using (auth.uid() = id);

create policy "users: update own row"
  on public.users for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ============================================================
-- photos
-- ============================================================
create policy "photos: select own"
  on public.photos for select
  using (auth.uid() = user_id);

create policy "photos: insert own"
  on public.photos for insert
  with check (auth.uid() = user_id);

create policy "photos: update own"
  on public.photos for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "photos: delete own"
  on public.photos for delete
  using (auth.uid() = user_id);

-- ============================================================
-- albums
-- ============================================================
create policy "albums: all for owner"
  on public.albums for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "albums: select for members"
  on public.albums for select
  using (
    exists (
      select 1
      from public.album_members am
      where am.album_id = id
        and am.user_id = auth.uid()
    )
  );

-- ============================================================
-- album_photos
-- ============================================================
create policy "album_photos: select for owner or member"
  on public.album_photos for select
  using (
    exists (
      select 1
      from public.albums a
      where a.id = album_id
        and a.owner_id = auth.uid()
    )
    or
    exists (
      select 1
      from public.album_members am
      where am.album_id = album_photos.album_id
        and am.user_id = auth.uid()
    )
  );

create policy "album_photos: insert for owner"
  on public.album_photos for insert
  with check (
    exists (
      select 1
      from public.albums a
      where a.id = album_id
        and a.owner_id = auth.uid()
    )
  );

create policy "album_photos: delete for owner"
  on public.album_photos for delete
  using (
    exists (
      select 1
      from public.albums a
      where a.id = album_id
        and a.owner_id = auth.uid()
    )
  );

-- ============================================================
-- album_members
-- ============================================================
create policy "album_members: select for owner or member"
  on public.album_members for select
  using (
    exists (
      select 1
      from public.albums a
      where a.id = album_id
        and a.owner_id = auth.uid()
    )
    or
    user_id = auth.uid()
  );

create policy "album_members: insert for owner"
  on public.album_members for insert
  with check (
    exists (
      select 1
      from public.albums a
      where a.id = album_id
        and a.owner_id = auth.uid()
    )
  );

create policy "album_members: delete for owner"
  on public.album_members for delete
  using (
    exists (
      select 1
      from public.albums a
      where a.id = album_id
        and a.owner_id = auth.uid()
    )
  );
