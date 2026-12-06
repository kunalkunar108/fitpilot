# FitPilot backend

## Stack
- Next.js 16 App Router on Vercel
- Supabase Auth with cookie-based SSR sessions
- Supabase PostgreSQL 17
- Row Level Security on every public table

## Database
The core schema is in `migrations/20261206081252_fitpilot_core_schema.sql`.
The RLS performance cleanup is in `migrations/20261206101500_fitpilot_rls_policy_performance.sql`. Additional authorization hardening is in `migrations/20261206102000_fitpilot_security_hardening.sql`.

The live project is in Mumbai (`ap-south-1`). Gym records are tenant-scoped by `gym_id`. The private helper functions validate gym roles without relying on user-editable auth metadata. Composite foreign keys prevent records in one gym from referencing another gym's members or plans.

## Vercel environment variables
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Both have been added to the FitPilot Vercel project for production, preview and development.

## Supabase Auth URL configuration
In Supabase Dashboard → Authentication → URL Configuration, set the Site URL to the production FitPilot URL and add the callback URLs to the redirect allow list:
- `https://fitpilot-kunal-s-project.vercel.app/auth/callback`
- `http://localhost:3000/auth/callback`

The email confirmation callback is implemented at `/auth/callback`.

## Current scope
Authentication, first-gym onboarding, tenant database foundation, memberships, attendance, payments, billing records and notification templates/logs are scaffolded. Real WhatsApp delivery, payment gateway integration, staff invitations and full dashboard data wiring are later implementation steps.
