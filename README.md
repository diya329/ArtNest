# ArtNest — Children Creative Art Showcase & Parent Community Portal

**Tagline:** *Every Little Artist Deserves to Shine.*

ArtNest is a full-stack, child-safe web application where parents and guardians manage private child artist profiles, submit children's artwork through a moderated review queue, explore curated public galleries, and exchange creative parenting ideas in a supportive parent community forum.

---

## Key Features & Child Safety Architecture

- **Parent-Only Accounts**: Children never create independent accounts, log in, or access direct messaging.
- **Privacy by Default**: Child profiles store only a parent-chosen pseudonym, broad age band (`Ages 4-6`, `Ages 7-9`, `Ages 10-12`, `Ages 13-15`), and optional creative interests—never full legal names, birthdates, schools, or addresses.
- **Moderated Artwork Publishing**: All uploaded artworks start as `pending` and remain private to the parent until approved by an administrator.
- **Role-Based Authorization (RBAC)**: Public registration creates `parent` accounts only. Administrator controls require server-side `admin` verification.
- **Full Community Workflows**: Likes (enforced unique per parent + artwork), positive comments, parent forum discussions, safety reporting, and admin moderation actions.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, React Router, Lucide React
- **Backend**: Node.js, Express.js REST APIs with `scrypt` password hashing, HMAC-signed session tokens, CSRF verification, and rate limiting
- **Database & Storage**:
  - **Local Persistence Demo Mode (Default Out-of-the-Box)**: Atomic JSON persistence (`.data/artnest-db.json`) and local upload storage (`.data/uploads/`) seeded with realistic sample families, artworks, forum threads, and moderation reports.
  - **Production Supabase Integration**: Complete PostgreSQL schema, indexes, unique constraints, Row Level Security (RLS) policies, and Storage bucket definitions in `supabase/schema.sql`, paired with `@supabase/supabase-js` in `src/lib/supabase.ts`.

---

## Local Setup & Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment template:
   ```bash
   cp .env.example .env
   ```
3. Start the full-stack Express + Vite server on port `3000`:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   npm start
   ```

---

## Supabase Production Setup

1. **Create a Supabase Project** in [Supabase Dashboard](https://supabase.com).
2. **Run Database Schema & RLS**:
   - Open **SQL Editor** in your Supabase project.
   - Paste and execute the contents of `supabase/schema.sql`.
3. **Storage Bucket Verification**:
   - Confirm the `artworks` bucket was created under **Storage -> Buckets** and allows authenticated parent uploads scoped to their user folder.
4. **Configure Authentication**:
   - In **Authentication -> Providers**, enable Email/Password sign-in and configure your site redirect URL.
5. **Environment Variables**:
   - Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to your hosting environment.

---

## Administrator Account Setup

- **Option A (Environment Variable)**: Set `ADMIN_PASSCODE` in your server environment / Secrets panel before starting the server.
- **Option B (First-Run Claim)**: When `ADMIN_PASSCODE` is unset, navigate to `/auth?tab=admin` and set an administrator password once. The claim form locks immediately after the first admin credential is stored.
- Public registration (`/api/auth/register`) always assigns `role: 'parent'` and cannot create admin accounts.

---

## Deployment Guide

- **Frontend (Vercel)**: Connect your repository, set build command `npm run build`, output directory `dist`, and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- **Full-Stack / Backend (Render or Cloud Run)**: Set build command `npm install && npm run build`, start command `npm start`, and configure `PORT=3000`, `ADMIN_PASSCODE`, and `SESSION_SECRET`.
