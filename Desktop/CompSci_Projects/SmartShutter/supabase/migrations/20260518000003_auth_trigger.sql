-- This file creates a Postgres "trigger" — a function that runs automatically
-- every time someone signs up via Supabase Auth.
--
-- The problem it solves:
--   When a user signs up, Supabase creates a row in its own private "auth.users"
--   table. But our app also needs a row in "public.users" (with username, etc.).
--   We can't manually insert it in the app because the user doesn't have a session
--   yet at that moment. A trigger handles this automatically, server-side.
--
-- How it works:
--   1. User calls supabase.auth.signUp({ email, password, options: { data: { username } } })
--   2. Supabase inserts a row into auth.users
--   3. This trigger fires immediately after that insert
--   4. The trigger reads the new auth.users row and inserts a matching row into public.users
--   5. The username comes from "raw_user_meta_data" — the extra data the app passed in step 1

-- Step 1: Define the function that the trigger will call.
-- "security definer" means the function runs with the privileges of its creator (the database
-- owner), not the calling user. This is necessary because the new user doesn't have a session
-- yet and wouldn't normally have permission to insert into public.users.
-- "set search_path = public" is a security best practice that prevents the function from
-- accidentally using a different schema's tables.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  -- "new" is a special variable inside triggers that holds the row that was just inserted
  -- into auth.users. We use its fields directly — no string interpolation, no user input.
  insert into public.users (id, email, username)
  values (
    new.id,       -- same UUID as the auth user, so they stay linked
    new.email,
    -- raw_user_meta_data is a JSON column; ->>'username' extracts the username string
    -- the app passed during signUp. If no username was passed, fall back to the part
    -- of the email before the @ sign.
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

-- Step 2: Attach the function to the auth.users table so it fires automatically.
-- "after insert" = runs after the new auth user row is fully saved (not before).
-- "for each row" = runs once per inserted row (not once per statement).
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
