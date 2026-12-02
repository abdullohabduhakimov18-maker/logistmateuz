# Accounts: sign up, sign in, profiles

Accounts use the same Supabase project as the News page (see `TELEGRAM_SETUP.md` for creating it).

## Turn on real accounts
1. In Supabase, open **SQL Editor** → paste all of `supabase/migrations/20261201010000_profiles.sql` → **Run**.
   This creates the `profiles` table, with each user allowed to read and edit only their own row.
   It also adds a trigger that creates a profile for every new account.
2. **Authentication → Providers → Email:** make sure Email is enabled.
3. **Confirm email:**
   - On (the default): new users get a confirmation link and sign in after clicking it. The sign-up form tells them so.
   - Off: they are signed in straight away.
4. **Authentication → URL Configuration:** set the **Site URL** to your website's address, so confirmation links come back to it.
5. Fill in `.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) and rebuild.
   From then on, accounts work on every device.

## Before that: demo mode
Without `.env`, accounts are kept in each visitor's browser so everything can be tried out.
Passwords are stored only as salted SHA-256 hashes, and the pages say it's a demo.
Accounts created in demo mode are not moved to Supabase later.

## What a profile stores
- **Details:** name, username, role (student, dispatcher, driver, fleet manager, broker, other), city, country, bio, learning goal, avatar colour.
- **Stats** (`stats`, JSON):
  - Typing Test: best and average speed, tests, minutes practised.
  - State Match: rounds, best %, perfect rounds.
  - Long Haul: level, XP, deliveries, bank balance.

The games save results on the device. When the user opens their profile, the account keeps the higher of its saved numbers and the device's numbers, so progress follows them between devices.
