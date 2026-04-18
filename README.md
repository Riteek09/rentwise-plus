# RentWise+

RentWise+ is a rental marketplace web app built with React, TypeScript, Vite, Tailwind CSS, and Supabase.

## Features
- Email/password authentication
- Google sign-in with Supabase Auth
- User profile auto-creation
- Marketplace, listings, dashboard, inbox, and owner panel UI
- Supabase schema and migrations included

## Local setup
```bash
npm install
npm run dev
```

## Environment variables
Create a `.env` file using `.env.example`.

```env
VITE_SUPABASE_URL="https://your-project-id.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="your-supabase-anon-key"
```

## Enable Google sign-in
1. Open your Supabase project.
2. Go to Authentication -> Providers -> Google.
3. Enable Google provider.
4. Add your Google OAuth client ID and client secret.
5. In Authentication -> URL Configuration, add these redirect URLs:
   - `http://localhost:8080/auth/callback`
   - `https://your-vercel-domain.vercel.app/auth/callback`
6. In Google Cloud Console, add the same authorized redirect URL shown by Supabase.

## Deploy on Vercel
- Import the project from GitHub
- Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in Vercel Environment Variables
- Redeploy

## Notes
Some sections still use demo marketplace content for UI presentation. Authentication and profile creation are connected to Supabase.


## What is live now

This version is wired to Supabase for:
- Email/password auth
- Google OAuth sign-in
- Auto-created user profiles
- Marketplace listings from the database
- Owner-side create/edit/hide listing flow
- Booking requests and booking status updates
- Conversations and messages
- Profile editing

## Deploy checklist

1. Create a Supabase project.
2. Run the SQL migration inside `supabase/migrations/`.
3. Enable Google provider in Supabase Auth.
4. Add these Vercel environment variables:

```env
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
```

5. Set redirect URLs in Supabase Auth:
- `http://localhost:8080/auth/callback`
- `https://your-domain.vercel.app/auth/callback`

6. Deploy to Vercel.
